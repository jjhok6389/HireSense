import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Briefcase,
  FileText,
  GraduationCap,
  MapPin,
  User,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, EmptyState, LoadingOverlay, ScreenHeader } from '@/components/common';
import { useTheme } from '@/hooks/use-theme';
import { Resume, resumeApi } from '@/services/api';

export default function MyResumeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, spacing, typography } = useTheme();
  const { applicantEmail } = useLocalSearchParams<{ applicantEmail?: string }>();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isExternalView = Boolean(applicantEmail);

  useEffect(() => {
    loadResume();
  }, [applicantEmail]);

  const loadResume = async () => {
    try {
      setLoading(true);
      setError(null);
      let email: string | null = applicantEmail || null;
      if (!email) email = await AsyncStorage.getItem('userEmail');
      if (!email) email = await AsyncStorage.getItem('resumeEmail');
      if (!email) {
        setError('이메일 정보를 찾을 수 없습니다.');
        return;
      }
      const data = await resumeApi.getByEmail(email);
      setResume(data);
    } catch {
      setError('이력서를 찾을 수 없습니다. 먼저 이력서를 작성해주세요.');
    } finally {
      setLoading(false);
    }
  };

  const getGenderText = (gender: string) =>
    gender === 'MALE' ? '남성' : gender === 'FEMALE' ? '여성' : gender;

  const getAcademicStatusText = (status: string) => {
    switch (status) {
      case 'ATTENDING': return '재학중';
      case 'GRADUATED': return '졸업';
      case 'COMPLETED': return '수료';
      case 'DROPOUT': return '중퇴';
      default: return status;
    }
  };

  const getExperienceLevelText = (level: string) => {
    switch (level) {
      case 'NEWCOMER': return '신입';
      case 'JUNIOR': return '주니어 (1~5년)';
      case 'MIDDLE': return '미들 (3~7년)';
      case 'SENIOR': return '시니어 (5년 이상)';
      default: return level;
    }
  };

  const getEmploymentTypeText = (type: string) => {
    switch (type) {
      case 'FULL_TIME': return '정규직';
      case 'PART_TIME': return '파트타임';
      case 'INTERN': return '인턴십';
      default: return type;
    }
  };

  const InfoRow = ({ label, value }: { label: string; value?: string | number | null }) =>
    value ? (
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: colors.textSecondary, ...typography.bodySm }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text, ...typography.bodySm }]}>{value}</Text>
      </View>
    ) : null;

  const Section = ({
    icon,
    title,
    children,
  }: {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
  }) => (
    <Card shadow>
      <View style={styles.sectionHeader}>
        {icon}
        <Text style={[styles.sectionTitle, { color: colors.text, ...typography.h3 }]}>{title}</Text>
      </View>
      {children}
    </Card>
  );

  if (loading) return <LoadingOverlay message="이력서를 불러오는 중..." />;

  if (error || !resume) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
        <ScreenHeader
          title="내 이력서"
          onBack={isExternalView ? () => router.back() : undefined}
        />
        <EmptyState
          icon={<FileText size={48} color={colors.textMuted} />}
          title={error || '이력서를 찾을 수 없습니다.'}
          subtitle="이력서를 작성하면 AI 면접을 시작할 수 있습니다"
          actionTitle="이력서 작성하기"
          onAction={() => router.push({ pathname: '/resume' })}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingBottom: insets.bottom }]}>
      <ScreenHeader
        title="내 이력서"
        onBack={isExternalView ? () => router.back() : undefined}
        rightAction={
          !isExternalView ? (
            <TouchableOpacity onPress={() => router.push({ pathname: '/resume', params: { edit: 'true' } })}>
              <Text style={{ color: colors.primary, ...typography.bodySm, fontWeight: '600' }}>수정</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Section icon={<User size={20} color={colors.primary} />} title="개인정보">
          <InfoRow label="이름" value={resume.name} />
          <InfoRow label="이메일" value={resume.email} />
          <InfoRow label="전화번호" value={resume.phone} />
          <InfoRow label="출생년도" value={resume.birthYear} />
          <InfoRow label="성별" value={resume.gender ? getGenderText(resume.gender) : null} />
          <InfoRow label="주소" value={resume.address} />
        </Section>

        {resume.academicRecord ? (
          <Section icon={<GraduationCap size={20} color={colors.primary} />} title="학력">
            <InfoRow label="학교명" value={resume.academicRecord.schoolName} />
            <InfoRow label="전공" value={resume.academicRecord.major} />
            <InfoRow label="재학기간" value={resume.academicRecord.period} />
            <InfoRow
              label="재학상태"
              value={resume.academicRecord.status ? getAcademicStatusText(resume.academicRecord.status) : null}
            />
            <InfoRow label="학점" value={resume.academicRecord.gpa} />
          </Section>
        ) : null}

        {resume.jobPreference ? (
          <Section icon={<Briefcase size={20} color={colors.primary} />} title="희망직종">
            <InfoRow label="희망직종" value={resume.jobPreference.desiredJob} />
            <InfoRow
              label="경력수준"
              value={
                resume.jobPreference.experienceLevel
                  ? getExperienceLevelText(resume.jobPreference.experienceLevel)
                  : null
              }
            />
            <InfoRow label="희망직무내용" value={resume.jobPreference.description} />
          </Section>
        ) : null}

        <Section icon={<MapPin size={20} color={colors.primary} />} title="근무조건">
          <InfoRow label="희망 근무 지역" value={resume.desiredRegion} />
          <InfoRow
            label="희망임금"
            value={resume.desiredSalary ? `${resume.desiredSalary.toLocaleString()}원` : null}
          />
          <InfoRow
            label="고용형태"
            value={
              resume.workCondition?.employmentType
                ? getEmploymentTypeText(resume.workCondition.employmentType)
                : null
            }
          />
          <InfoRow label="희망근무시간" value={resume.workCondition?.desiredHours} />
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: {},
  infoRow: { flexDirection: 'row', marginBottom: 8, alignItems: 'flex-start' },
  infoLabel: { width: 110, fontWeight: '500' },
  infoValue: { flex: 1 },
});
