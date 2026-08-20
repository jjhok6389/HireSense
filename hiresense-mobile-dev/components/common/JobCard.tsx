import { Building2, MapPin } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getCategoryFromJobTitle } from '@/constants/theme';
import type { JobPosting } from '@/services/api';
import { useTheme } from '@/hooks/use-theme';
import { Badge } from './Card';
import { CustomButton } from './CustomButton';

interface JobCardProps {
  job: JobPosting;
  onDetail: () => void;
  onInterview?: () => void;
  showInterviewButton?: boolean;
}

export function JobCard({ job, onDetail, onInterview, showInterviewButton }: JobCardProps) {
  const { colors, radius, spacing, typography, shadows } = useTheme();
  const category = getCategoryFromJobTitle(job.jobTitle);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderColor: colors.border,
          ...shadows.md,
        },
      ]}
    >
      <View style={styles.top}>
        <View style={[styles.logoBox, { backgroundColor: colors.primaryMuted, borderRadius: radius.md }]}>
          <Building2 size={28} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.company, { color: colors.textSecondary, ...typography.caption }]}>
            {job.companyName}
          </Text>
          <Text style={[styles.title, { color: colors.text, ...typography.h3 }]} numberOfLines={2}>
            {job.jobTitle}
          </Text>
          <View style={styles.meta}>
            <Badge label={category} variant="primary" />
            <View style={styles.locationRow}>
              <MapPin size={12} color={colors.textMuted} />
              <Text style={[styles.location, { color: colors.textMuted, ...typography.caption }]}>
                {job.workLocation}
              </Text>
            </View>
          </View>
        </View>
      </View>
      <View style={[styles.actions, { gap: spacing.sm }]}>
        <View style={styles.actionHalf}>
          <CustomButton title="상세보기" variant="outline" size="sm" onPress={onDetail} />
        </View>
        {showInterviewButton && onInterview ? (
          <View style={styles.actionHalf}>
            <CustomButton title="면접 시작" variant="success" size="sm" onPress={onInterview} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  top: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  logoBox: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  company: {
    marginBottom: 4,
  },
  title: {
    marginBottom: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {},
  actions: {
    flexDirection: 'row',
  },
  actionHalf: {
    flex: 1,
  },
});
