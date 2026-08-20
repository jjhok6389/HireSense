import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { MessageSquare, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Card, EmptyState, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { interviewApi, InterviewSession, jobPostingApi } from '@/services/api';
import { handleApiError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

export default function InterviewsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [jobPostingsMap, setJobPostingsMap] = useState<Map<number, { jobTitle?: string; companyName?: string }>>(new Map());

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      let email = await AsyncStorage.getItem('userEmail');
      if (!email) email = await AsyncStorage.getItem('resumeEmail');
      if (!email) {
        logger.error('이메일을 찾을 수 없습니다.');
        setSessions([]);
        return;
      }
      const data = await interviewApi.getSessionsByApplicant(email);
      setSessions(data);

      const uniqueJobPostingIds = [...new Set(data.map((s) => s.jobPostingId))];
      const jobPostings = await Promise.all(
        uniqueJobPostingIds.map((id) => jobPostingApi.getById(id).catch(() => null))
      );
      const map = new Map<number, { jobTitle?: string; companyName?: string }>();
      jobPostings.forEach((job, index) => {
        if (job) map.set(uniqueJobPostingIds[index], job);
      });
      setJobPostingsMap(map);
    } catch (error: unknown) {
      logger.error('면접 목록 조회 실패:', error);
      handleApiError(error, '면접 목록 조회');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSessions();
  };

  const getStatusVariant = (status: string): 'primary' | 'success' | 'purple' | 'danger' | 'neutral' => {
    switch (status) {
      case 'IN_PROGRESS': return 'primary';
      case 'COMPLETED': return 'success';
      case 'SCORED': return 'purple';
      case 'ERROR': return 'danger';
      default: return 'neutral';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS': return '진행 중';
      case 'COMPLETED': return '완료';
      case 'SCORED': return '채점 완료';
      case 'ERROR': return '오류';
      default: return status;
    }
  };

  const handleDelete = async (sessionId: string, event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    Alert.alert('면접 삭제', '이 면접을 삭제하시겠습니까? 삭제된 면접은 복구할 수 없습니다.', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await interviewApi.deleteSession(sessionId);
            loadSessions();
          } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : '면접 삭제 중 오류가 발생했습니다.';
            Alert.alert('삭제 실패', msg);
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingOverlay message="면접 목록을 불러오는 중..." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="내 면접" />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {sessions.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={48} color={colors.textMuted} />}
            title="면접 기록이 없습니다"
            subtitle="채용공고에서 면접을 시작해보세요"
            actionTitle="공고 둘러보기"
            onAction={() => router.push('/')}
          />
        ) : (
          sessions.map((session) => {
            const sessionId = session.sessionId || session.id;
            const jobPosting = jobPostingsMap.get(session.jobPostingId);
            if (!sessionId) return null;

            return (
              <View key={sessionId} style={styles.row}>
                <TouchableOpacity
                  style={{ flex: 1 }}
                  activeOpacity={0.7}
                  onPress={() =>
                    router.push({ pathname: '/interview-detail', params: { sessionId } })
                  }
                >
                  <Card shadow padding={spacing.md}>
                    <View style={styles.cardHeader}>
                      <Text style={[styles.title, { color: colors.text, ...typography.h3 }]} numberOfLines={1}>
                        {jobPosting?.jobTitle || session.jobPosting?.jobTitle || `채용공고 #${session.jobPostingId}`}
                      </Text>
                      <Badge label={getStatusText(session.status)} variant={getStatusVariant(session.status)} />
                    </View>
                    <Text style={[styles.company, { color: colors.textSecondary, ...typography.bodySm }]}>
                      {jobPosting?.companyName || session.jobPosting?.companyName || '회사명'}
                    </Text>
                    <Text style={[styles.progress, { color: colors.textMuted, ...typography.caption }]}>
                      진행률 {session.currentIndex} / {session.totalQuestions || '?'}
                    </Text>
                  </Card>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteBtn, { backgroundColor: colors.dangerMuted }]}
                  onPress={(e) => handleDelete(sessionId, e)}
                >
                  <Trash2 size={18} color={colors.danger} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 },
  title: { flex: 1 },
  company: { marginBottom: 4 },
  progress: {},
  deleteBtn: {
    marginLeft: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
