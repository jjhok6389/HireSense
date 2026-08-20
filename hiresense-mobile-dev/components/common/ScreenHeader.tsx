import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  showLogo?: boolean;
}

export function ScreenHeader({ title, subtitle, onBack, rightAction, showLogo }: ScreenHeaderProps) {
  const { colors, spacing, typography, shadows } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + spacing.sm,
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
          ...shadows.sm,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.left}>
          {onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={8}>
              <ChevronLeft size={24} color={colors.primary} />
            </TouchableOpacity>
          ) : showLogo ? (
            <Text style={[styles.logo, { color: colors.text }]}>HIRESENSE</Text>
          ) : (
            <View style={styles.placeholder} />
          )}
        </View>
        {!showLogo ? (
          <View style={styles.center}>
            <Text style={[styles.title, { color: colors.text, ...typography.h3 }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.textSecondary, ...typography.caption }]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.center} />
        )}
        <View style={styles.right}>{rightAction ?? <View style={styles.placeholder} />}</View>
      </View>
      {showLogo ? (
        <Text style={[styles.pageTitle, { color: colors.text, ...typography.h2 }]}>{title}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  left: {
    width: 100,
    alignItems: 'flex-start',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    width: 100,
    alignItems: 'flex-end',
  },
  backBtn: {
    padding: 4,
  },
  placeholder: {
    width: 32,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 2,
    textAlign: 'center',
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  pageTitle: {
    marginTop: 8,
  },
});
