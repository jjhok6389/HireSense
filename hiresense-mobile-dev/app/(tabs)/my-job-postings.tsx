import { useRouter } from 'expo-router';
import { BarChart3, Building2, Calendar, MapPin } from 'lucide-react-native';
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, CustomButton, EmptyState, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { useMyJobPostings } from '@/hooks/useMyJobPostings';

export default function MyJobPostingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const { jobPostings: myJobPostings, loading, refresh } = useMyJobPostings();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading) return <LoadingOverlay message="내 공고를 불러오는 중..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="내 채용공고" />

      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {myJobPostings.length === 0 ? (
          <EmptyState
            icon={<Building2 size={48} color={colors.textMuted} />}
            title="작성한 채용공고가 없습니다"
            subtitle="새로운 채용공고를 작성해보세요"
            actionTitle="채용공고 작성하기"
            onAction={() => router.push({ pathname: '/job-posting' })}
          />
        ) : (
          myJobPostings.map((job) => (
            <Card key={job.id} shadow>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: '/job-detail', params: { jobId: job.id.toString() } })
                }
              >
                <Text style={[styles.jobTitle, { color: colors.text, ...typography.h3 }]}>
                  {job.jobTitle}
                </Text>
                <Text style={[styles.company, { color: colors.primary, ...typography.bodySm }]}>
                  {job.companyName}
                </Text>
                <View style={styles.metaRow}>
                  <MapPin size={14} color={colors.textMuted} />
                  <Text style={[styles.meta, { color: colors.textSecondary, ...typography.caption }]}>
                    {job.workLocation}
                  </Text>
                </View>
                <View style={styles.metaRow}>
                  <Calendar size={14} color={colors.textMuted} />
                  <Text style={[styles.meta, { color: colors.textMuted, ...typography.caption }]}>
                    {job.recruitmentPeriod}
                  </Text>
                </View>
              </TouchableOpacity>
              <View style={styles.actions}>
                <View style={styles.actionHalf}>
                  <CustomButton
                    title="상세보기"
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      router.push({ pathname: '/job-detail', params: { jobId: job.id.toString() } })
                    }
                  />
                </View>
                <View style={styles.actionHalf}>
                  <CustomButton
                    title="면접 랭킹"
                    variant="secondary"
                    size="sm"
                    icon={<BarChart3 size={16} color={colors.primary} />}
                    onPress={() =>
                      router.push({ pathname: '/ranking', params: { jobId: job.id.toString() } })
                    }
                  />
                </View>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  jobTitle: { marginBottom: 4 },
  company: { marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  meta: {},
  actions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  actionHalf: { flex: 1 },
});
