import { Briefcase, Building2, Calendar, MapPin } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomButton, EmptyState, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { jobPostingApi, JobPosting } from '@/services/api';
import { handleApiError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

export default function SelectJobScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography, radius, shadows } = useTheme();
  const { name, email } = useLocalSearchParams<{ name: string; email: string }>();
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const handleSelectJob = (jobId: number) => {
    router.push({
      pathname: '/chat',
      params: { name: name || '지원자', jobId: jobId.toString(), email: email || '' },
    });
  };

  if (loading) return <LoadingOverlay message="채용공고를 불러오는 중..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="면접 공고 선택" onBack={() => router.back()} />
      <View style={[styles.banner, { backgroundColor: colors.primaryMuted }]}>
        <Text style={{ color: colors.primaryDark, ...typography.body, textAlign: 'center' }}>
          {name ? `${name}님, ` : ''}면접을 시작할 채용공고를 선택해주세요.
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {jobPostings.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={48} color={colors.textMuted} />}
            title="채용공고가 없습니다"
            subtitle="먼저 채용공고를 작성해주세요"
            actionTitle="채용공고 작성하기"
            onAction={() => router.push({ pathname: '/job-posting' })}
          />
        ) : (
          jobPostings.map((job) => (
            <View
              key={job.id}
              style={[
                styles.jobCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  ...shadows.sm,
                },
              ]}
            >
              <View style={styles.jobTop}>
                <View style={[styles.logo, { backgroundColor: colors.primaryMuted, borderRadius: radius.md }]}>
                  <Building2 size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textSecondary, ...typography.caption }}>{job.companyName}</Text>
                  <Text style={{ color: colors.text, ...typography.h3, marginVertical: 4 }}>{job.jobTitle}</Text>
                  <View style={styles.meta}>
                    <MapPin size={12} color={colors.textMuted} />
                    <Text style={{ color: colors.textMuted, ...typography.caption }}>{job.workLocation}</Text>
                  </View>
                  <View style={styles.meta}>
                    <Calendar size={12} color={colors.textMuted} />
                    <Text style={{ color: colors.textMuted, ...typography.caption }}>{job.recruitmentPeriod}</Text>
                  </View>
                </View>
              </View>
              <CustomButton title="면접 시작하기" variant="success" size="sm" onPress={() => handleSelectJob(job.id)} />
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  banner: { padding: 16 },
  jobCard: { padding: 16, marginBottom: 12, borderWidth: 1 },
  jobTop: { flexDirection: 'row', marginBottom: 12, gap: 12 },
  logo: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
});
