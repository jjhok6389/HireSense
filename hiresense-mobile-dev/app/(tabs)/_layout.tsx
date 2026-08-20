import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, useRouter } from 'expo-router';
import {
  Building2,
  FileText,
  Home,
  MessageSquare,
  PenLine,
  User,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';

export default function TabLayout() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const loadAuth = useCallback(async () => {
    const token = await AsyncStorage.getItem('authToken');
    const role = await AsyncStorage.getItem('userRole');
    setIsLoggedIn(Boolean(token));
    setUserRole(role);
  }, []);

  useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  const tabIcon = (Icon: React.ComponentType<{ size: number; color: string }>, focused: boolean) => (
    <Icon size={22} color={focused ? colors.tabActive : colors.tabInactive} />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          paddingTop: 4,
          height: 60,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontWeight: '600',
          marginBottom: 6,
        },
      }}
      screenListeners={{
        tabPress: () => {
          loadAuth();
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '홈',
          tabBarIcon: ({ focused }) => tabIcon(Home, focused),
        }}
      />
      <Tabs.Screen
        name="interviews"
        options={{
          title: '면접',
          tabBarIcon: ({ focused }) => tabIcon(MessageSquare, focused),
          href: isLoggedIn && userRole === 'APPLICANT' ? '/interviews' : null,
        }}
      />
      <Tabs.Screen
        name="my-resume"
        options={{
          title: '이력서',
          tabBarIcon: ({ focused }) => tabIcon(FileText, focused),
          href: isLoggedIn && userRole === 'APPLICANT' ? '/my-resume' : null,
        }}
      />
      <Tabs.Screen
        name="my-job-postings"
        options={{
          title: '내 공고',
          tabBarIcon: ({ focused }) => tabIcon(Building2, focused),
          href: isLoggedIn && userRole === 'COMPANY' ? '/my-job-postings' : null,
        }}
      />
      <Tabs.Screen
        name="create-job"
        options={{
          title: '공고 작성',
          tabBarIcon: ({ focused }) => tabIcon(PenLine, focused),
          href: isLoggedIn && userRole === 'COMPANY' ? '/create-job' : null,
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/job-posting');
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '마이',
          tabBarIcon: ({ focused }) => tabIcon(User, focused),
        }}
      />
    </Tabs>
  );
}
