import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

interface RankingRowProps {
  rank: number;
  name: string;
  email: string;
  score: number;
  onPress: () => void;
}

export function RankingRow({ rank, name, email, score, onPress }: RankingRowProps) {
  const { colors, radius, typography, shadows } = useTheme();

  const rankColor =
    rank === 1 ? '#F59E0B' : rank === 2 ? '#94A3B8' : rank === 3 ? '#D97706' : colors.border;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderColor: rank === 1 ? '#F59E0B' : colors.border,
          borderWidth: rank === 1 ? 2 : 1,
          ...shadows.sm,
        },
      ]}
    >
      <View style={[styles.rankBadge, { backgroundColor: rankColor, borderRadius: radius.full }]}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text, ...typography.h3 }]}>{name}</Text>
        <Text style={[styles.email, { color: colors.textSecondary, ...typography.caption }]}>
          {email}
        </Text>
      </View>
      <View style={styles.scoreBox}>
        <Text style={[styles.scoreLabel, { color: colors.textMuted, ...typography.caption }]}>
          종합
        </Text>
        <Text style={[styles.score, { color: colors.primary, ...typography.h3 }]}>{score}점</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  rankBadge: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rankText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    marginBottom: 2,
  },
  email: {},
  scoreBox: {
    alignItems: 'flex-end',
  },
  scoreLabel: {},
  score: {},
});
