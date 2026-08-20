import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type TouchableOpacityProps,
  View,
} from 'react-native';
import { useTheme } from '@/hooks/use-theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface CustomButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function CustomButton({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = true,
  disabled,
  style,
  ...rest
}: CustomButtonProps) {
  const { colors, radius, typography } = useTheme();
  const isDisabled = disabled || loading;

  const variantStyles = {
    primary: { bg: colors.primary, text: '#FFFFFF', border: colors.primary },
    secondary: { bg: colors.primaryMuted, text: colors.primary, border: colors.primaryMuted },
    outline: { bg: 'transparent', text: colors.text, border: colors.border },
    ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, text: '#FFFFFF', border: colors.danger },
    success: { bg: colors.success, text: '#FFFFFF', border: colors.success },
  }[variant];

  const sizeStyles = {
    sm: { py: 8, px: 12, fontSize: typography.bodySm.fontSize },
    md: { py: 12, px: 16, fontSize: typography.body.fontSize },
    lg: { py: 16, px: 20, fontSize: typography.body.fontSize },
  }[size];

  return (
    <TouchableOpacity
      style={[
        styles.base,
        {
          backgroundColor: isDisabled ? colors.borderLight : variantStyles.bg,
          borderColor: variantStyles.border,
          borderRadius: radius.md,
          paddingVertical: sizeStyles.py,
          paddingHorizontal: sizeStyles.px,
          opacity: isDisabled ? 0.6 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        variant === 'outline' && styles.outline,
        style,
      ]}
      disabled={isDisabled}
      activeOpacity={0.75}
      {...rest}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={variantStyles.text} size="small" />
        ) : (
          <>
            {icon}
            <Text
              style={[
                styles.text,
                {
                  color: isDisabled ? colors.textMuted : variantStyles.text,
                  fontSize: sizeStyles.fontSize,
                },
              ]}
            >
              {title}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: {
    borderWidth: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontWeight: '600',
  },
});
