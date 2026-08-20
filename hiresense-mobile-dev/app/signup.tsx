import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Lock, Mail, User } from 'lucide-react-native';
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

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography, radius } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'APPLICANT' | 'COMPANY'>('APPLICANT');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!email || !password || !name) {
      Alert.alert('오류', '모든 필드를 입력해주세요.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('오류', '비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.signup(email, password, name, role);

      await AsyncStorage.setItem('authToken', data.token);
      await AsyncStorage.setItem('refreshToken', data.refreshToken);
      await AsyncStorage.setItem('userId', data.userId.toString());
      await AsyncStorage.setItem('userEmail', data.email);
      await AsyncStorage.setItem('userName', data.name);
      await AsyncStorage.setItem('userRole', data.role);

      Alert.alert('성공', '회원가입이 완료되었습니다.', [
        { text: 'OK', onPress: () => router.replace({ pathname: '/' }) },
      ]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '회원가입 중 오류가 발생했습니다.';
      Alert.alert('회원가입 실패', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScreenHeader title="회원가입" onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.text, ...typography.h2 }]}>새 계정 만들기</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary, ...typography.bodySm, marginBottom: 24 }]}>
            지원자 또는 기업으로 가입하세요
          </Text>

          <View style={styles.roleRow}>
            {(['APPLICANT', 'COMPANY'] as const).map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleBtn,
                  {
                    borderColor: role === r ? colors.primary : colors.border,
                    backgroundColor: role === r ? colors.primaryMuted : colors.surface,
                    borderRadius: radius.md,
                  },
                ]}
                onPress={() => setRole(r)}
              >
                <Text
                  style={{
                    color: role === r ? colors.primary : colors.textSecondary,
                    fontWeight: role === r ? '600' : '500',
                  }}
                >
                  {r === 'APPLICANT' ? '지원자' : '기업'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <CustomInput
            label="이름"
            value={name}
            onChangeText={setName}
            placeholder="이름을 입력하세요"
            leftIcon={<User size={18} color={colors.textMuted} />}
          />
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
            placeholder="비밀번호 (최소 6자)"
            secureTextEntry
            autoCapitalize="none"
            leftIcon={<Lock size={18} color={colors.textMuted} />}
          />

          <CustomButton title={loading ? '가입 중...' : '회원가입'} onPress={handleSignUp} loading={loading} />

          <TouchableOpacity style={styles.link} onPress={() => router.back()}>
            <Text style={[styles.linkText, { color: colors.textSecondary, ...typography.bodySm }]}>
              이미 계정이 있으신가요?{' '}
              <Text style={{ color: colors.primary, fontWeight: '600' }}>로그인</Text>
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
  title: { marginBottom: 4 },
  subtitle: {},
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  roleBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: {},
});
