import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Lock, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomButton, CustomInput, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { authApi } from '@/services/api';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('오류', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.login(email, password);

      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('refreshToken', data.refreshToken);
      await AsyncStorage.setItem('userId', data.userId.toString());
      await AsyncStorage.setItem('userEmail', data.email);
      await AsyncStorage.setItem('userName', data.name);
      await AsyncStorage.setItem('userRole', data.role);

      Alert.alert('성공', '로그인되었습니다.', [
        { text: 'OK', onPress: () => router.replace({ pathname: '/' }) },
      ]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '로그인 중 오류가 발생했습니다.';
      Alert.alert('로그인 실패', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScreenHeader title="로그인" onBack={() => router.back()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { padding: spacing.lg }]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.brand, { color: colors.primary, ...typography.h1 }]}>Hiresense</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, ...typography.body }]}>
            AI 채용 플랫폼에 오신 것을 환영합니다
          </Text>

          <CustomInput
            label="이메일"
            value={email}
            onChangeText={setEmail}
            placeholder="이메일을 입력하세요"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon={<Mail size={18} color={colors.textMuted} />}
          />
          <CustomInput
            label="비밀번호"
            value={password}
            onChangeText={setPassword}
            placeholder="비밀번호를 입력하세요"
            secureTextEntry
            autoCapitalize="none"
            leftIcon={<Lock size={18} color={colors.textMuted} />}
          />

          <CustomButton
            title={loading ? '로그인 중...' : '로그인'}
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
          />

          <TouchableOpacity style={styles.link} onPress={() => router.push({ pathname: '/signup' })}>
            <Text style={[styles.linkText, { color: colors.textSecondary, ...typography.bodySm }]}>
              계정이 없으신가요?{' '}
              <Text style={{ color: colors.primary, fontWeight: '600' }}>회원가입</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  brand: { textAlign: 'center', marginBottom: 8 },
  subtitle: { textAlign: 'center', marginBottom: 32 },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: {},
});
