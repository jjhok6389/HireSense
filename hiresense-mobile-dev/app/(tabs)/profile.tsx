import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  Building2,
  ChevronRight,
  FileText,
  LogIn,
  LogOut,
  MessageSquare,
  PenLine,
  UserPlus,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, CustomButton, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { authApi } from '@/services/api';
import { logger } from '@/utils/logger';

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography, radius } = useTheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    const token = await AsyncStorage.getItem('authToken');
    const name = await AsyncStorage.getItem('userName');
    const email = await AsyncStorage.getItem('userEmail');
    const role = await AsyncStorage.getItem('userRole');
    setIsLoggedIn(Boolean(token));
    setUserName(name || '');
    setUserEmail(email || '');
    setUserRole(role);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      logger.error('로그아웃 API 호출 실패:', error);
    } finally {
      await AsyncStorage.multiRemove([
        'authToken', 'refreshToken', 'userId', 'userEmail', 'userName', 'userRole',
      ]);
      loadProfile();
    }
  };

  const roleLabel = userRole === 'APPLICANT' ? '지원자' : userRole === 'COMPANY' ? '기업' : '';

  const applicantMenus: MenuItem[] = [
    { icon: <MessageSquare size={20} color={colors.primary} />, label: '내 면접', onPress: () => router.push('/interviews') },
    { icon: <FileText size={20} color={colors.primary} />, label: '내 이력서', onPress: () => router.push('/my-resume') },
    { icon: <PenLine size={20} color={colors.primary} />, label: '이력서 작성', onPress: () => router.push('/resume') },
  ];

  const companyMenus: MenuItem[] = [
    { icon: <Building2 size={20} color={colors.primary} />, label: '내 공고', onPress: () => router.push('/my-job-postings') },
    { icon: <PenLine size={20} color={colors.primary} />, label: '공고 작성', onPress: () => router.push('/job-posting') },
  ];

  const menus = userRole === 'APPLICANT' ? applicantMenus : userRole === 'COMPANY' ? companyMenus : [];

  const MenuRow = ({ item }: { item: MenuItem }) => (
    <TouchableOpacity
      style={[styles.menuRow, { borderBottomColor: colors.borderLight }]}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuLeft}>
        {item.icon}
        <Text style={[styles.menuLabel, { color: item.danger ? colors.danger : colors.text, ...typography.body }]}>
          {item.label}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader title="마이페이지" />

      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Card shadow>
          {isLoggedIn ? (
            <>
              <View style={[styles.avatar, { backgroundColor: colors.primaryMuted, borderRadius: radius.full }]}>
                <Text style={[styles.avatarText, { color: colors.primary }]}>
                  {userName.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <Text style={[styles.name, { color: colors.text, ...typography.h2 }]}>{userName}</Text>
              <Text style={[styles.email, { color: colors.textSecondary, ...typography.bodySm }]}>{userEmail}</Text>
              {roleLabel ? (
                <View style={[styles.roleBadge, { backgroundColor: colors.primaryMuted, borderRadius: radius.sm }]}>
                  <Text style={[styles.roleText, { color: colors.primary, ...typography.caption }]}>{roleLabel}</Text>
                </View>
              ) : null}
            </>
          ) : (
            <>
              <Text style={[styles.guestTitle, { color: colors.text, ...typography.h3 }]}>로그인이 필요합니다</Text>
              <Text style={[styles.guestSub, { color: colors.textSecondary, ...typography.bodySm }]}>
                로그인하고 AI 면접과 채용 기능을 이용하세요
              </Text>
              <View style={styles.authButtons}>
                <CustomButton
                  title="로그인"
                  icon={<LogIn size={18} color="#FFFFFF" />}
                  onPress={() => router.push('/login')}
                />
                <CustomButton
                  title="회원가입"
                  variant="outline"
                  icon={<UserPlus size={18} color={colors.text} />}
                  onPress={() => router.push('/signup')}
                />
              </View>
            </>
          )}
        </Card>

        {isLoggedIn && menus.length > 0 ? (
          <Card shadow padding={0}>
            {menus.map((item) => (
              <MenuRow key={item.label} item={item} />
            ))}
          </Card>
        ) : null}

        {isLoggedIn ? (
          <CustomButton
            title="로그아웃"
            variant="outline"
            icon={<LogOut size={18} color={colors.danger} />}
            onPress={handleLogout}
            style={{ borderColor: colors.danger }}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatar: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 24, fontWeight: '700' },
  name: { textAlign: 'center', marginBottom: 4 },
  email: { textAlign: 'center', marginBottom: 8 },
  roleBadge: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4 },
  roleText: { fontWeight: '600' },
  guestTitle: { textAlign: 'center', marginBottom: 8 },
  guestSub: { textAlign: 'center', marginBottom: 20 },
  authButtons: { gap: 12 },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: {},
});
