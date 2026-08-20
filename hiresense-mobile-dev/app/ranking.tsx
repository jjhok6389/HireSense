import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trophy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, LoadingOverlay, RankingRow, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { JobPosting, jobPostingApi, rankingApi, RankingItem, resumeApi } from '@/services/api';
import { handleApiError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

export default function RankingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const [jobPosting, setJobPosting] = useState<JobPosting | null>(null);
  const [rankings, setRankings] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (jobId) loadData();
  }, [jobId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobData, rankingData] = await Promise.all([
        jobPostingApi.getById(parseInt(jobId!)),
        rankingApi.getByJobId(parseInt(jobId!)),
      ]);
      setJobPosting(jobData);
      setRankings(rankingData);
    } catch (error: unknown) {
      logger.error('랭킹 데이터 로드 실패:', error);
      handleApiError(error, '랭킹 데이터 로드');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRankingItemPress = async (applicantEmail: string) => {
    try {
      await resumeApi.getByEmail(applicantEmail);
      router.push({ pathname: '/my-resume', params: { applicantEmail } });
    } catch (error) {
      logger.error('이력서 조회 실패:', error);
      handleApiError(error, '이력서 조회');
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) return <LoadingOverlay message="랭킹을 불러오는 중..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="지원자 랭킹" onBack={() => router.back()} />
      {jobPosting ? (
        <View style={[styles.jobBanner, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Text style={[styles.jobTitle, { color: colors.text, ...typography.h3 }]}>{jobPosting.jobTitle}</Text>
          <Text style={[styles.company, { color: colors.textSecondary, ...typography.bodySm }]}>
            {jobPosting.companyName}
          </Text>
        </View>
      ) : null}
      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {rankings.length === 0 ? (
          <EmptyState
            icon={<Trophy size={48} color={colors.textMuted} />}
            title="아직 면접 결과가 없습니다"
            subtitle="면접이 완료되면 랭킹이 표시됩니다"
          />
        ) : (
          rankings.map((item) => (
            <RankingRow
              key={item.applicantEmail}
              rank={item.rank || 0}
              name={item.applicantName}
              email={item.applicantEmail}
              score={
                typeof item.overallScore === 'number'
                  ? Math.round(item.overallScore)
                  : Math.round(parseFloat(String(item.overallScore || 0)))
              }
              onPress={() => handleRankingItemPress(item.applicantEmail)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  jobBanner: { padding: 16, borderBottomWidth: 1 },
  jobTitle: { marginBottom: 4 },
  company: {},
});
