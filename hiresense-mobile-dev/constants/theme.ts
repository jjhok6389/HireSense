import { Platform, TextStyle, ViewStyle } from 'react-native';

export type ColorScheme = 'light' | 'dark';

const palette = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryMuted: '#DBEAFE',
  success: '#10B981',
  successMuted: '#D1FAE5',
  danger: '#EF4444',
  dangerMuted: '#FEE2E2',
  warning: '#F59E0B',
  warningMuted: '#FEF3C7',
  purple: '#8B5CF6',
  gold: '#F59E0B',
  silver: '#94A3B8',
  bronze: '#D97706',
};

export const Colors = {
  light: {
    primary: palette.primary,
    primaryDark: palette.primaryDark,
    primaryMuted: palette.primaryMuted,
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    success: palette.success,
    successMuted: palette.successMuted,
    danger: palette.danger,
    dangerMuted: palette.dangerMuted,
    warning: palette.warning,
    warningMuted: palette.warningMuted,
    purple: palette.purple,
    chatUserBubble: palette.primary,
    chatUserText: '#FFFFFF',
    chatAiBubble: '#F1F5F9',
    chatAiText: '#0F172A',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    tabActive: palette.primary,
    tabInactive: '#94A3B8',
    tint: palette.primary,
    icon: '#64748B',
    tabIconDefault: '#94A3B8',
    tabIconSelected: palette.primary,
    overlay: 'rgba(15, 23, 42, 0.5)',
  },
  dark: {
    primary: '#3B82F6',
    primaryDark: '#2563EB',
    primaryMuted: '#1E3A5F',
    background: '#0F172A',
    surface: '#1E293B',
    surfaceElevated: '#334155',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    border: '#334155',
    borderLight: '#1E293B',
    success: palette.success,
    successMuted: '#064E3B',
    danger: palette.danger,
    dangerMuted: '#7F1D1D',
    warning: palette.warning,
    warningMuted: '#78350F',
    purple: palette.purple,
    chatUserBubble: '#3B82F6',
    chatUserText: '#FFFFFF',
    chatAiBubble: '#334155',
    chatAiText: '#F8FAFC',
    tabBar: '#1E293B',
    tabBarBorder: '#334155',
    tabActive: '#3B82F6',
    tabInactive: '#64748B',
    tint: '#3B82F6',
    icon: '#94A3B8',
    tabIconDefault: '#64748B',
    tabIconSelected: '#3B82F6',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
};

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySm: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  label: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const Shadows = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: { elevation: 2 },
    default: {},
  }),
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: { elevation: 4 },
    default: {},
  }),
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export type ThemeColors = typeof Colors.light;

export function getCategoryFromJobTitle(jobTitle: string): string {
  const title = jobTitle.toLowerCase();
  if (title.includes('개발') || title.includes('developer') || title.includes('엔지니어')) return '개발';
  if (title.includes('기획') || title.includes('planner') || title.includes('pm')) return '기획';
  if (title.includes('디자인') || title.includes('designer') || title.includes('ui') || title.includes('ux')) return '디자인';
  if (title.includes('데이터') || title.includes('data') || title.includes('사이언티스트')) return '데이터';
  return '기타';
}

export type TextVariant = keyof typeof Typography;

export function textStyle(variant: TextVariant): TextStyle {
  return Typography[variant];
}
