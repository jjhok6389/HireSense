import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Card, CustomButton, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { interviewApi, InterviewScore, InterviewSession } from '@/services/api';
import { handleApiError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';

interface InterviewAnswer {
  id: number;
  questionText: string;
  answerText: string;
  score?: number;
  feedback?: string;
}

export default function InterviewDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [answers, setAnswers] = useState<InterviewAnswer[]>([]);
  const [score, setScore] = useState<InterviewScore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) loadInterviewData();
  }, [sessionId]);

  const loadInterviewData = async () => {
    try {
      setLoading(true);
      const [sessionData, answersData] = await Promise.all([
        interviewApi.getSession(sessionId!),
        interviewApi.getAnswers(sessionId!).catch(() => []),
      ]);
      setSession(sessionData);
      setAnswers(answersData);
      if (sessionData.status === 'SCORED') {
        try {
          const scoreData = await interviewApi.getScore(sessionId!);
          setScore(scoreData);
        } catch {
          logger.log('점수 조회 실패 (아직 채점 중일 수 있음)');
        }
      }
    } catch (error: unknown) {
      logger.error('면접 데이터 로드 실패:', error);
      handleApiError(error, '면접 데이터 로드');
    } finally {
      setLoading(false);
    }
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

  if (loading) return <LoadingOverlay message="면접 정보를 불러오는 중..." />;

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
        <ScreenHeader title="면접 상세" onBack={() => router.back()} />
        <View style={styles.center}>
          <Text style={{ color: colors.danger, marginBottom: 16 }}>면접 정보를 찾을 수 없습니다.</Text>
          <CustomButton title="돌아가기" onPress={() => router.back()} fullWidth={false} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="면접 상세" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Card shadow>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>면접 정보</Text>
          <View style={styles.row}>
            <Text style={{ color: colors.textSecondary, ...typography.bodySm }}>진행률</Text>
            <Text style={{ color: colors.text, ...typography.bodySm }}>
              {session.currentIndex} / {session.totalQuestions || '?'}
            </Text>
          </View>
          <View style={[styles.row, { marginTop: 8 }]}>
            <Text style={{ color: colors.textSecondary, ...typography.bodySm }}>상태</Text>
            <Badge label={getStatusText(session.status)} variant={getStatusVariant(session.status)} />
          </View>
        </Card>

        {score ? (
          <Card shadow>
            <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>채점 결과</Text>
            <View style={[styles.scoreHero, { backgroundColor: colors.primaryMuted, borderRadius: 12 }]}>
              <Text style={{ color: colors.textSecondary, ...typography.caption }}>종합 점수</Text>
              <Text style={{ color: colors.primary, fontSize: 36, fontWeight: '700' }}>
                {typeof score.overallScore === 'number'
                  ? Math.round(score.overallScore)
                  : Math.round(parseFloat(String(score.overallScore || 0)))}{' '}
                / 100
              </Text>
            </View>
            <ScoreField label="종합 코멘트" value={score.overallComment} colors={colors} typography={typography} />
            <ScoreField label="인재상 적합도" value={`${score.idealCandidateFit} / 5`} colors={colors} typography={typography} />
            <ScoreField label="직무 적합도" value={`${score.jobDescriptionFit} / 5`} colors={colors} typography={typography} />
            <ScoreField label="주요 강점" value={score.strengths} colors={colors} typography={typography} />
            <ScoreField label="보완할 점" value={score.weaknesses} colors={colors} typography={typography} />
          </Card>
        ) : null}

        <Card shadow>
          <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>
            면접 답변 ({answers.length}개)
          </Text>
          {answers.length === 0 ? (
            <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: 20 }}>답변이 없습니다.</Text>
          ) : (
            answers.map((answer, index) => (
              <View
                key={answer.id || `answer-${index}`}
                style={[styles.answerCard, { backgroundColor: colors.background, borderRadius: 12 }]}
              >
                <View style={styles.answerHeader}>
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>Q{index + 1}</Text>
                  {answer.score !== undefined ? (
                    <Text style={{ color: colors.success, ...typography.caption }}>{answer.score}점</Text>
                  ) : null}
                </View>
                <Text style={{ color: colors.text, ...typography.bodySm, marginBottom: 8 }}>{answer.questionText}</Text>
                <Text style={{ color: colors.textSecondary, ...typography.bodySm, lineHeight: 20 }}>{answer.answerText}</Text>
                {answer.feedback ? (
                  <View style={[styles.feedback, { borderTopColor: colors.border }]}>
                    <Text style={{ color: colors.purple, ...typography.caption }}>{answer.feedback}</Text>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

function ScoreField({
  label,
  value,
  colors,
  typography,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  typography: ReturnType<typeof useTheme>['typography'];
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ color: colors.textSecondary, ...typography.caption, marginBottom: 4 }}>{label}</Text>
      <Text style={{ color: colors.text, ...typography.bodySm, lineHeight: 20 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  sectionTitle: { marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreHero: { alignItems: 'center', padding: 20, marginBottom: 16 },
  answerCard: { padding: 12, marginBottom: 12 },
  answerHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  feedback: { marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
});
