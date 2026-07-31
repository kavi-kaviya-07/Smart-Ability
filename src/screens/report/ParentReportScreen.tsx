import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { useTranslation } from 'react-i18next';

// ── Calm, non-alarming risk badge colours ──────────────────────────
// Deliberately avoids red — it frightens parents.
const RISK_BADGE_COLORS: Record<string, { bg: string; text: string }> = {
  Low:      { bg: '#C8E6C9', text: '#2E7D32' },   // Soft green
  Moderate: { bg: '#FFF9C4', text: '#F57F17' },   // Soft yellow
  High:     { bg: '#FFE0B2', text: '#E65100' },   // Warm orange (NOT red)
};

const RISK_EXPLANATIONS: Record<string, string> = {
  Low:      'Your child is developing well. Keep up the great work!',
  Moderate: 'Some areas could benefit from extra practice at home. We have activities to help!',
  High:     'We recommend connecting with a specialist for a closer look. Early support makes a big difference!',
};

export const ParentReportScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { reportData, childAgeMonths = 12 } = route.params;
  const risk = reportData.overallRiskCategory as string;
  const badgeColor = RISK_BADGE_COLORS[risk] || RISK_BADGE_COLORS.Moderate;

  const isLowRisk = risk === 'Low';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ── Friendly summary ─────────────────────────────────────── */}
      <Text style={styles.friendlyTitle}>{t('report.friendlyTitle', "Your child's screening is complete 🎉")}</Text>
      <Text style={styles.subtitle}>
        {t('report.subtitle', 'Thank you for taking the time to do this. Here is what we found.')}
      </Text>

      {/* ── Risk badge ───────────────────────────────────────────── */}
      <View style={[styles.riskBadge, { backgroundColor: badgeColor.bg }]}>
        <Text style={[styles.riskBadgeText, { color: badgeColor.text }]}>
          {t('report.indication', '{{risk}} Indication', { risk: t(`analysis.${risk.toLowerCase()}`, risk) })}
        </Text>
      </View>
      <Text style={styles.riskExplanation}>{t(`risk_exp.${risk}`, RISK_EXPLANATIONS[risk])}</Text>

      {/* ── Observations ─────────────────────────────────────────── */}
      <Card style={styles.observationsCard}>
        <Text style={styles.sectionTitle}>{t('report.whatWeNoticed', 'What We Noticed')}</Text>
        {reportData.observations.map((obs: string, idx: number) => (
          <View key={idx} style={styles.observationRow}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.observationText}>{obs}</Text>
          </View>
        ))}
      </Card>

      {/* ── What happens next ────────────────────────────────────── */}
      <Card style={styles.nextStepsCard}>
        <Text style={styles.sectionTitle}>{t('report.whatHappensNext', 'What Happens Next')}</Text>

        <Text style={styles.nextStepText}>
          {t('report.plan_text', '📋 We have prepared a personalised weekly activity plan to practise at home.')}
        </Text>

        {isLowRisk ? (
          <Text style={styles.nextStepText}>
            {t('report.lowRiskText', '📅 We will check in again in 6 months. See you then!')}
          </Text>
        ) : (
          <Text style={styles.nextStepText}>
            {t('report.highRiskText', '🤝 We recommend connecting with a specialist from our Care Network for a detailed evaluation.')}
          </Text>
        )}
      </Card>

      {/* ── Action buttons ───────────────────────────────────────── */}
      <AccessibleButton
        title={t('report.viewPlan', 'View Home Activity Plan')}
        onPress={() => navigation.navigate('HomeActivityPlan', {
          reportData,
          childAgeMonths,
        })}
        style={styles.primaryButton}
      />

      {!isLowRisk && (
        <AccessibleButton
          title={t('report.connectCare', 'Connect to Care Network')}
          variant="accent"
          onPress={() => navigation.navigate('Main', { screen: 'Network' })}
          style={styles.careButton}
        />
      )}

      {/* ── Clinician mode access (for demo) ─────────────────────── */}
      <AccessibleButton
        title={t('report.viewClinician', 'View Clinician Report')}
        variant="accent"
        onPress={() => navigation.navigate('ClinicianReport', { reportData })}
        style={styles.clinicianButton}
      />

      {/* ── Return to Home ───────────────────────────────────────── */}
      <AccessibleButton
        title={t('report.returnHome', 'Return to Home')}
        variant="secondary"
        onPress={() => navigation.navigate('Main')}
        style={styles.homeButton}
      />

      {/* ── Disclaimer ───────────────────────────────────────────── */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          {t('report.disclaimer', '⚕️ This is a screening tool, not a medical diagnosis. Please consult a qualified professional for confirmation.')}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  friendlyTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  riskBadge: {
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: spacing.borderRadiusXl,
    marginBottom: spacing.md,
  },
  riskBadgeText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  riskExplanation: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  observationsCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  observationRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    paddingRight: spacing.md,
  },
  bullet: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    marginRight: spacing.sm,
    lineHeight: 22,
  },
  observationText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  nextStepsCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  nextStepText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  primaryButton: {
    marginBottom: spacing.md,
  },
  careButton: {
    marginBottom: spacing.md,
  },
  clinicianButton: {
    marginBottom: spacing.md,
    opacity: 0.8,
  },
  homeButton: {
    marginBottom: spacing.md,
  },
  disclaimerBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  disclaimerText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
