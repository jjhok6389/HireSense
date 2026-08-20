import AsyncStorage from '@react-native-async-storage/async-storage';
import { Briefcase } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, JobCard, LoadingOverlay, ScreenHeader, SearchBar } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { JobPosting, jobPostingApi, resumeApi } from '@/services/api';
import { handleApiError, handleNetworkError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

export default function MainScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    checkAuth();
    loadJobPostings();
  }, []);

  const filteredJobPostings = useMemo(() => {
    if (searchQuery.trim() === '') return jobPostings;
    const query = searchQuery.toLowerCase();
    return jobPostings.filter(
      (job) =>
        job.jobTitle.toLowerCase().includes(query) ||
        job.companyName.toLowerCase().includes(query) ||
        job.workLocation.toLowerCase().includes(query) ||
        (job.jobDescription && job.jobDescription.toLowerCase().includes(query))
    );
  }, [searchQuery, jobPostings]);

  const checkAuth = async () => {
    const token = await AsyncStorage.getItem('authToken');
    const role = await AsyncStorage.getItem('userRole');
    if (token) {
      setIsLoggedIn(true);
      setUserRole(role);
    } else {
      setIsLoggedIn(false);
      setUserRole(null);
    }
  };

  const loadJobPostings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await jobPostingApi.getAll();
      setJobPostings(data);
    } catch (error) {
      logger.error('채용공고 목록 조회 실패:', error);
      setJobPostings([]);
      handleNetworkError(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    checkAuth();
    loadJobPostings();
  };

  const handleStartInterview = async (jobId: number) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('로그인 필요', '면접을 시작하려면 먼저 로그인해주세요.', [
          { text: '취소', style: 'cancel' },
          { text: '로그인하기', onPress: () => router.push({ pathname: '/login' }) },
        ]);
        return;
      }

      let applicantEmail = await AsyncStorage.getItem('userEmail');
      if (!applicantEmail) applicantEmail = await AsyncStorage.getItem('resumeEmail');

      if (!applicantEmail) {
        Alert.alert('이력서 필요', '면접을 시작하려면 먼저 이력서를 작성해주세요.', [
          { text: '취소', style: 'cancel' },
          { text: '이력서 작성하기', onPress: () => router.push({ pathname: '/resume' } as any) },
        ]);
        return;
      }

      try {
        await resumeApi.getByEmail(applicantEmail);
      } catch {
        Alert.alert('이력서 없음', '이력서를 찾을 수 없습니다. 먼저 이력서를 작성해주세요.', [
          { text: '취소', style: 'cancel' },
          { text: '이력서 작성하기', onPress: () => router.push({ pathname: '/resume' } as any) },
        ]);
        return;
      }

      const userName = (await AsyncStorage.getItem('userName')) || '지원자';
      router.push({
        pathname: '/chat',
        params: { name: userName, jobId: jobId.toString(), email: applicantEmail },
      });
    } catch (error) {
      logger.error('면접 시작 오류:', error);
      handleApiError(error, '면접 시작');
    }
  };

  if (loading) {
    return <LoadingOverlay message="채용공고를 불러오는 중..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="채용공고" showLogo />
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} onClear={() => setSearchQuery('')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ padding: spacing.md, paddingTop: 0 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h2 }]}>
          현재 채용 중인 공고
        </Text>
        <Text style={[styles.sectionSub, { color: colors.textSecondary, ...typography.bodySm }]}>
          {filteredJobPostings.length}개의 공고
        </Text>

        {filteredJobPostings.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={48} color={colors.textMuted} />}
            title={searchQuery ? '검색 결과가 없습니다' : '채용공고가 없습니다'}
            subtitle={searchQuery ? '다른 검색어를 시도해보세요' : '새로운 채용공고가 등록되면 표시됩니다'}
          />
        ) : (
          filteredJobPostings.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onDetail={() =>
                router.push({ pathname: '/job-detail', params: { jobId: job.id.toString() } })
              }
              onInterview={() => handleStartInterview(job.id)}
              showInterviewButton={isLoggedIn && userRole === 'APPLICANT'}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  sectionTitle: { marginBottom: 4 },
  sectionSub: { marginBottom: 16 },
});
