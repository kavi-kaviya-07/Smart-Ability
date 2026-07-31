import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { saveClinicianNotes } from '../../services/firebase/assessmentService';
import { useTranslation } from 'react-i18next';

/**
 * CLINICIAN REPORT VIEW
 *
 * Shows the same assessment data in a clinical format:
 * - Communication Matrix level
 * - All raw signal values
 * - AI confidence score
 * - Baseline risk score
 * - Questionnaire answers (mocked for demo)
 * - A text field for clinician notes saved to Firestore
 */
export const ClinicianReportScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { reportData } = route.params;
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await saveClinicianNotes(
        reportData.childId,
        reportData.assessmentId,
        notes
      );
      Alert.alert(t('report.saved', 'Saved'), t('report.savedMsg', 'Clinician notes have been saved successfully.'));
    } catch (error) {
      Alert.alert(t('common.error', 'Error'), t('report.saveError', 'Failed to save notes. Please try again.'));
    }
    setSaving(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{t('report.clinicianTitle', 'Clinician Assessment Report')}</Text>

      {/* ── Communication Matrix ─────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t('report.commMatrix', 'Communication Matrix Level')}</Text>
        <Text style={styles.levelValue}>{reportData.communicationMatrixLevel}</Text>
      </Card>

      {/* ── Risk & Confidence ────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t('report.riskAssess', 'Risk Assessment')}</Text>
        <DataRow label={t('report.overallRisk', 'Overall Risk Category')} value={t(`analysis.${reportData.overallRiskCategory.toLowerCase()}`, reportData.overallRiskCategory)} />
        <DataRow label={t('report.aiConf', 'AI Confidence Score')} value={`${reportData.aiConfidenceScore}%`} />
        <DataRow label={t('report.baselineRisk', 'Baseline Risk Score (Phase 1)')} value="45 / 100 (mock)" />
      </Card>

      {/* ── Raw Signal Values ────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t('report.extSignals', 'Extracted Signal Values')}</Text>
        <Text style={styles.signalNote}>
          {t('report.signalNote1', '(Simulated — replace with real MediaPipe outputs in production)')}
        </Text>
        {reportData.observations.map((obs: string, i: number) => (
          <Text key={i} style={styles.signalRow}>• {obs}</Text>
        ))}
      </Card>

      {/* ── Questionnaire Answers (mock summary) ─────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t('report.qSummary', 'Phase 1 Questionnaire Summary')}</Text>
        <DataRow label={t('report.q1', 'Premature Birth')} value={t('questionnaire.opt_no')} />
        <DataRow label={t('report.q2', 'Family History')} value={t('questionnaire.opt_no')} />
        <DataRow label={t('report.q3', 'NICU Admission')} value={t('questionnaire.opt_no')} />
        <DataRow label={t('report.q4', 'Response to Loud Sounds')} value={t('questionnaire.opt_yes')} />
        <DataRow label={t('report.q5', 'Age Started Babbling')} value={t('questionnaire.opt_6_12mo')} />
        <DataRow label={t('report.q6', 'Current Spoken Words')} value={t('questionnaire.opt_few')} />
        <DataRow label={t('report.q7', 'Eye Contact')} value={t('questionnaire.opt_sometimes')} />
        <DataRow label={t('report.q8', 'Parent Concern Level')} value={t('questionnaire.opt_medium')} />
        <Text style={styles.signalNote}>{t('report.signalNote2', '(Mock values for demo — pull from Firestore in production)')}</Text>
      </Card>

      {/* ── Clinician Notes ──────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>{t('report.clinicianNotes', 'Clinician Notes')}</Text>
        <TextInput
          style={styles.notesInput}
          multiline
          numberOfLines={6}
          placeholder={t('report.notesPlaceholder', 'Enter your clinical observations, recommendations, or follow-up plan here...')}
          placeholderTextColor={colors.textSecondary}
          value={notes}
          onChangeText={setNotes}
          textAlignVertical="top"
        />
        <AccessibleButton
          title={saving ? t('common.saving', 'Saving...') : t('report.saveNotes', 'Save Notes')}
          onPress={handleSaveNotes}
          disabled={saving || notes.trim().length === 0}
        />
      </Card>

      <AccessibleButton
        title={t('common.back', 'Back')}
        variant="accent"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      />
    </ScrollView>
  );
};

// ── Helper sub-component ────────────────────────────────────────────
const DataRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.dataRow}>
    <Text style={styles.dataLabel}>{label}</Text>
    <Text style={styles.dataValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  levelValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dataLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    flex: 1,
  },
  dataValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  signalNote: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  signalRow: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    minHeight: 120,
    marginBottom: spacing.md,
  },
  backButton: {
    marginTop: spacing.md,
    marginBottom: spacing.xxl,
  },
});
