import {
  Briefcase,
  Building2,
  Check,
  FileText,
  GraduationCap,
  MapPin,
  User,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

const STEP_ICONS: Record<string, LucideIcon> = {
  personal: User,
  education: GraduationCap,
  career: Briefcase,
  conditions: MapPin,
  company: FileText,
  details: FileText,
  basic: Building2,
  requirements: FileText,
  description: Briefcase,
};

export interface WizardStep {
  id: string;
  label: string;
  requiredFields?: string[];
}

interface StepIndicatorProps {
  steps: WizardStep[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  const { colors, radius, typography } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.row}>
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const Icon = STEP_ICONS[step.id] ?? FileText;

          return (
            <View key={step.id} style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isCompleted
                        ? colors.success
                        : colors.borderLight,
                    borderRadius: radius.full,
                  },
                ]}
              >
                {isCompleted ? (
                  <Check size={16} color="#FFFFFF" />
                ) : (
                  <Icon
                    size={16}
                    color={isActive ? '#FFFFFF' : colors.textMuted}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: isActive ? colors.primary : colors.textSecondary,
                    ...typography.caption,
                  },
                  isActive && styles.labelActive,
                ]}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={[styles.progressTrack, { backgroundColor: colors.borderLight, borderRadius: radius.full }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.full,
              width: `${((currentStep + 1) / steps.length) * 100}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
  },
  circle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  label: {
    textAlign: 'center',
  },
  labelActive: {
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});
