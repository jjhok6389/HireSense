import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, MapPin, Mic } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, CustomButton, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { JobPosting, jobPostingApi, resumeApi } from '@/services/api';
import { handleApiError, handleNetworkError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

export default function JobDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const [jobPosting, setJobPosting] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    loadUserRole();
  }, []);

  const loadUserRole = async () => {
    const role = await AsyncStorage.getItem('userRole');
    setUserRole(role);
  };

  useEffect(() => {
    if (jobId) loadJobPosting();
  }, [jobId]);

  const loadJobPosting = async () => {
    try {
      setLoading(true);
      const data = await jobPostingApi.getById(parseInt(jobId!));
      setJobPosting(data);
    } catch (error) {
      logger.error('채용공고 조회 실패:', error);
      handleNetworkError(error);
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleStartInterview = async () => {
    if (!jobId) return;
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
          jobId,
          email: applicantEmail,
        },
      });
    } catch (error) {
      logger.error('면접 시작 오류:', error);
      handleApiError(error, '면접 시작');
    }
  };

  if (loading) return <LoadingOverlay message="채용공고를 불러오는 중..." />;

  if (!jobPosting) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
        <ScreenHeader title="채용공고 상세" onBack={() => router.back()} />
        <View style={styles.center}>
          <Text style={{ color: colors.danger, ...typography.body }}>채용공고를 찾을 수 없습니다.</Text>
          <CustomButton title="돌아가기" onPress={() => router.back()} fullWidth={false} />
        </View>
      </View>
    );
  }

  const Section = ({ title, content }: { title: string; content: string }) => (
    <Card shadow>
      <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>{title}</Text>
      <Text style={[styles.sectionContent, { color: colors.textSecondary, ...typography.bodySm }]}>{content}</Text>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="채용공고 상세" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Card shadow>
          <Text style={[styles.jobTitle, { color: colors.text, ...typography.h2 }]}>{jobPosting.jobTitle}</Text>
          <Text style={[styles.company, { color: colors.primary, ...typography.body }]}>{jobPosting.companyName}</Text>
          <View style={styles.metaRow}>
            <MapPin size={16} color={colors.textMuted} />
            <Text style={{ color: colors.textSecondary, ...typography.bodySm }}>{jobPosting.workLocation}</Text>
          </View>
          <View style={styles.metaRow}>
            <Calendar size={16} color={colors.textMuted} />
            <Text style={{ color: colors.textSecondary, ...typography.bodySm }}>{jobPosting.recruitmentPeriod}</Text>
          </View>
        </Card>
        <Section title="인재상" content={jobPosting.idealCandidate} />
        <Section title="주요 업무" content={jobPosting.jobDescription} />
        <Section title="자격 요건" content={jobPosting.qualifications} />
        {jobPosting.preferredQualifications ? (
          <Section title="우대사항" content={jobPosting.preferredQualifications} />
        ) : null}
        {userRole === 'APPLICANT' ? (
          <CustomButton
            title="면접 시작하기"
            variant="success"
            icon={<Mic size={18} color="#FFFFFF" />}
            onPress={handleStartInterview}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  jobTitle: { marginBottom: 8 },
  company: { marginBottom: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  sectionTitle: { marginBottom: 12 },
  sectionContent: { lineHeight: 22 },
});
