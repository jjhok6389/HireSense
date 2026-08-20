import React from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

interface CustomInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  required?: boolean;
}

export function CustomInput({
  label,
  error,
  leftIcon,
  required,
  style,
  editable = true,
  ...rest
}: CustomInputProps) {
  const { colors, radius, typography } = useTheme();
  const hasError = Boolean(error);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={[styles.label, { color: colors.text, ...typography.label }]}>
          {label}
          {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
        </Text>
      ) : null}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: editable ? colors.surface : colors.borderLight,
            borderColor: hasError ? colors.danger : colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        {leftIcon ? <View style={styles.iconWrap}>{leftIcon}</View> : null}
        <TextInput
          style={[
            styles.input,
            { color: colors.text, ...typography.body },
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          editable={editable}
          {...rest}
        />
      </View>
      {hasError ? (
        <Text style={[styles.error, { color: colors.danger, ...typography.caption }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  iconWrap: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  error: {
    marginTop: 6,
  },
});
