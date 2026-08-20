import { Stack } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';

function RootStack() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '600', color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="resume" options={{ headerShown: false }} />
      <Stack.Screen name="job-posting" options={{ headerShown: false }} />
      <Stack.Screen
        name="chat"
        options={({ route }) => ({
          title: 'AI 면접',
          headerBackVisible: false,
          headerRight: () => (
            <Text style={{ marginRight: 16, fontSize: 14, color: colors.textSecondary }}>
              {(route.params as { name?: string })?.name ?? ''}님
            </Text>
          ),
        })}
      />
      <Stack.Screen name="job-list" options={{ headerShown: false }} />
      <Stack.Screen name="interview-detail" options={{ headerShown: false }} />
      <Stack.Screen name="select-job" options={{ headerShown: false }} />
      <Stack.Screen name="job-detail" options={{ headerShown: false }} />
      <Stack.Screen name="ranking" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <RootStack />
    </SafeAreaProvider>
  );
}
