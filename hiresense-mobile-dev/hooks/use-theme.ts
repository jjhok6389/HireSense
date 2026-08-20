import { Colors, Radius, Shadows, Spacing, Typography, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme = useColorScheme() ?? 'light';
  const colors: ThemeColors = Colors[scheme];

  return {
    scheme,
    colors,
    typography: Typography,
    spacing: Spacing,
    radius: Radius,
    shadows: Shadows,
    isDark: scheme === 'dark',
  };
}
