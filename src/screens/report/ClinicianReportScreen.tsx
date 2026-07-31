import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { saveClinicianNotes } from '../../services/firebase/assessmentService';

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
      Alert.alert('Saved', 'Clinician notes have been saved successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to save notes. Please try again.');
    }
    setSaving(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Clinician Assessment Report</Text>

      {/* ── Communication Matrix ─────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Communication Matrix Level</Text>
        <Text style={styles.levelValue}>{reportData.communicationMatrixLevel}</Text>
      </Card>

      {/* ── Risk & Confidence ────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Risk Assessment</Text>
        <DataRow label="Overall Risk Category" value={reportData.overallRiskCategory} />
        <DataRow label="AI Confidence Score" value={`${reportData.aiConfidenceScore}%`} />
        <DataRow label="Baseline Risk Score (Phase 1)" value="45 / 100 (mock)" />
      </Card>

      {/* ── Raw Signal Values ────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Extracted Signal Values</Text>
        <Text style={styles.signalNote}>
          (Simulated — replace with real MediaPipe outputs in production)
        </Text>
        {reportData.observations.map((obs: string, i: number) => (
          <Text key={i} style={styles.signalRow}>• {obs}</Text>
        ))}
      </Card>

      {/* ── Questionnaire Answers (mock summary) ─────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Phase 1 Questionnaire Summary</Text>
        <DataRow label="Premature Birth" value="No" />
        <DataRow label="Family History" value="No" />
        <DataRow label="NICU Admission" value="No" />
        <DataRow label="Response to Loud Sounds" value="Yes" />
        <DataRow label="Age Started Babbling" value="6-12 months" />
        <DataRow label="Current Spoken Words" value="Few" />
        <DataRow label="Eye Contact" value="Sometimes" />
        <DataRow label="Parent Concern Level" value="Medium" />
        <Text style={styles.signalNote}>(Mock values for demo — pull from Firestore in production)</Text>
      </Card>

      {/* ── Clinician Notes ──────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Clinician Notes</Text>
        <TextInput
          style={styles.notesInput}
          multiline
          numberOfLines={6}
          placeholder="Enter your clinical observations, recommendations, or follow-up plan here..."
          placeholderTextColor={colors.textSecondary}
          value={notes}
          onChangeText={setNotes}
          textAlignVertical="top"
        />
        <AccessibleButton
          title={saving ? 'Saving...' : 'Save Notes'}
          onPress={handleSaveNotes}
          disabled={saving || notes.trim().length === 0}
        />
      </Card>

      <AccessibleButton
        title="Back"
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
