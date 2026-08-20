import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, JobCard, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { JobPosting, jobPostingApi, resumeApi } from '@/services/api';
import { handleApiError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';
import { Briefcase } from 'lucide-react-native';

export default function JobListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing } = useTheme();
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    loadUserRole();
  }, []);

  const loadUserRole = async () => {
    const role = await AsyncStorage.getItem('userRole');
    setUserRole(role);
  };

  useEffect(() => {
    loadJobPostings();
  }, []);

  const loadJobPostings = async () => {
    try {
      setLoading(true);
      const data = await jobPostingApi.getAll();
      setJobPostings(data);
    } catch (error: unknown) {
      logger.error('채용공고 목록 조회 실패:', error);
      handleApiError(error, '채용공고 목록 조회');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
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
          { text: '이력서 작성하기', onPress: () => router.push({ pathname: '/resume' }) },
        ]);
        return;
      }
      try {
        await resumeApi.getByEmail(applicantEmail);
      } catch {
        Alert.alert('이력서 없음', '이력서를 찾을 수 없습니다. 먼저 이력서를 작성해주세요.', [
          { text: '취소', style: 'cancel' },
          { text: '이력서 작성하기', onPress: () => router.push({ pathname: '/resume' }) },
        ]);
        return;
      }
      router.push({
        pathname: '/chat',
        params: {
          name: (await AsyncStorage.getItem('userName')) || '지원자',
          jobId: jobId.toString(),
          email: applicantEmail,
        },
      });
    } catch (error) {
      logger.error('면접 시작 오류:', error);
      handleApiError(error, '면접 시작');
    }
  };

  if (loading) return <LoadingOverlay message="채용공고를 불러오는 중..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="채용공고 목록" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {jobPostings.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={48} color={colors.textMuted} />}
            title="채용공고가 없습니다"
            subtitle="새로운 채용공고를 작성해보세요"
          />
        ) : (
          jobPostings.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onDetail={() => router.push({ pathname: '/job-detail', params: { jobId: job.id.toString() } })}
              onInterview={() => handleStartInterview(job.id)}
              showInterviewButton={userRole === 'APPLICANT'}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
