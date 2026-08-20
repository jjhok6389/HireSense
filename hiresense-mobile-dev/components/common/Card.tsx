import React from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  shadow?: boolean;
  padding?: number;
}

export function Card({ children, shadow = true, padding, style, ...rest }: CardProps) {
  const { colors, radius, spacing, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: padding ?? spacing.md,
          borderColor: colors.border,
          ...(shadow ? shadows.sm : {}),
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'neutral' | 'warning' | 'danger' | 'purple';
}

export function Badge({ label, variant = 'primary' }: BadgeProps) {
  const { colors, radius, typography } = useTheme();

  const variantMap = {
    primary: { bg: colors.primaryMuted, text: colors.primary },
    success: { bg: colors.successMuted, text: colors.success },
    neutral: { bg: colors.borderLight, text: colors.textSecondary },
    warning: { bg: colors.warningMuted, text: colors.warning },
    danger: { bg: colors.dangerMuted, text: colors.danger },
    purple: { bg: '#EDE9FE', text: colors.purple },
  }[variant];

  return (
    <View style={[styles.badge, { backgroundColor: variantMap.bg, borderRadius: radius.sm }]}>
      <Text style={[styles.badgeText, { color: variantMap.text, ...typography.caption }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontWeight: '600',
  },
});
