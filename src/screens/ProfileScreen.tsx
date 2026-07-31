import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { AccessibleButton } from '../components/AccessibleButton';
import { Card } from '../components/Card';

export const ProfileScreen = ({ navigation }: any) => {
  const { t, i18n } = useTranslation();
  const [clinicianMode, setClinicianMode] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('tabs.profile', 'Profile')}</Text>

      {/* ── Language toggle ───────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('profile.languageTitle', 'Language')}</Text>
        <AccessibleButton 
          title={`${t('profile.switchLang', 'Switch Language')} (${i18n.language.toUpperCase()})`} 
          onPress={toggleLanguage}
        />
      </Card>

      {/* ── Clinician Mode toggle ────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('profile.clinicianTitle', 'Clinician Mode')}</Text>
        <Text style={styles.cardDescription}>
          {t('profile.clinicianDesc', 'Enable this to access the detailed clinical report view with raw data, signal values, and a notes field.')}
        </Text>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            {clinicianMode ? t('profile.enabled', 'Enabled') : t('profile.disabled', 'Disabled')}
          </Text>
          <Switch
            value={clinicianMode}
            onValueChange={setClinicianMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
          />
        </View>
      </Card>

      {clinicianMode && (
        <Card style={styles.card}>
          <Text style={styles.cardDescription}>
            {t('profile.clinicianNote', 'To view a clinician report, complete an assessment first. The clinician view will be accessible from the Parent Report screen.')}
          </Text>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.xl,
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  cardDescription: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
  },
});
