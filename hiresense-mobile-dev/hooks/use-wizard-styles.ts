import { StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

export function useWizardStyles() {
  const { colors, radius, spacing, typography, shadows } = useTheme();

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerIcon: {
      fontSize: 24,
      color: colors.text,
    },
    headerIconDisabled: {
      color: colors.textMuted,
    },
    headerCenter: {
      alignItems: 'center',
    },
    headerTitle: {
      ...typography.h3,
      color: colors.text,
    },
    headerSubtitle: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: 2,
    },
    content: {
      flex: 1,
      padding: spacing.md,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.md,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    cardIcon: {
      marginRight: 8,
    },
    cardTitle: {
      ...typography.h3,
      color: colors.text,
    },
    cardContent: {
      gap: spacing.md,
    },
    inputContainer: {
      marginBottom: spacing.md,
    },
    label: {
      ...typography.label,
      color: colors.text,
      marginBottom: 8,
    },
    required: {
      color: colors.danger,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      fontSize: typography.body.fontSize,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    textArea: {
      height: 120,
      textAlignVertical: 'top',
    },
    inputDisabled: {
      backgroundColor: colors.borderLight,
      color: colors.textSecondary,
    },
    disabledHint: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: 4,
    },
    inputError: {
      borderColor: colors.danger,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 4,
      gap: 4,
    },
    errorIcon: {
      fontSize: 12,
    },
    errorText: {
      ...typography.caption,
      color: colors.danger,
    },
    radioGroup: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
    },
    radioOption: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    radio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    radioSelected: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    radioLabel: {
      ...typography.body,
      color: colors.text,
    },
    picker: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
    },
    pickerText: {
      ...typography.body,
      color: colors.text,
    },
    placeholderText: {
      color: colors.textMuted,
    },
    pickerIcon: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
    },
    pickerModal: {
      width: '100%',
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      maxHeight: '50%',
      position: 'absolute',
      bottom: 0,
    },
    pickerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    pickerTitle: {
      ...typography.h3,
      color: colors.text,
    },
    closeIcon: {
      fontSize: 20,
      color: colors.textSecondary,
    },
    pickerOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    pickerOptionText: {
      ...typography.body,
      color: colors.text,
    },
    checkIcon: {
      fontSize: 18,
      color: colors.primary,
    },
    bottomButtons: {
      flexDirection: 'row',
      gap: 12,
      padding: spacing.md,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    button: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
    },
    buttonPrimaryText: {
      ...typography.body,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    buttonIcon: {
      fontSize: 18,
    },
    buttonOutline: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonOutlineText: {
      ...typography.body,
      fontWeight: '600',
      color: colors.text,
    },
    buttonDisabled: {
      backgroundColor: colors.borderLight,
    },
    previewModal: {
      width: '90%',
      maxHeight: '85%',
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      overflow: 'hidden',
      ...shadows.md,
    },
    previewHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
      backgroundColor: colors.background,
    },
    previewTitle: {
      ...typography.h3,
      color: colors.text,
    },
    previewContent: {
      paddingHorizontal: 20,
      paddingVertical: 10,
    },
    previewRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingVertical: 14,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.borderLight,
    },
    previewLabel: {
      ...typography.bodySm,
      fontWeight: '600',
      color: colors.textSecondary,
      flex: 1,
      marginRight: 10,
    },
    previewValue: {
      ...typography.bodySm,
      color: colors.text,
      flex: 2,
      textAlign: 'right',
      lineHeight: 22,
    },
    modalBottomButtons: {
      flexDirection: 'row',
      padding: 10,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      gap: 8,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    editButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    editButtonText: {
      color: colors.text,
      ...typography.body,
      fontWeight: '600',
    },
    saveButton: {
      backgroundColor: colors.primary,
    },
    saveButtonText: {
      color: '#FFFFFF',
      ...typography.body,
      fontWeight: '600',
    },
  });
}
