import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { createReferral, updateReferralStatus, ReferralData } from '../../services/firebase/referralService';
import { CareCenter } from '../../data/careNetworkDirectory';
import { useTranslation } from 'react-i18next';

const REFERRAL_STEPS: ReferralData['status'][] = ['Requested', 'Confirmed', 'Completed'];

/**
 * APPOINTMENT REQUEST SCREEN
 *
 * Simple form: preferred date range, note, consent checkbox.
 * On submit creates a referral document in Firestore.
 * Shows a stepper to track referral status after submission.
 */
export const AppointmentRequestScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { centre } = route.params as { centre: CareCenter };

  // Form state
  const [preferredDate, setPreferredDate] = useState('');
  const [note, setNote] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Post-submit state
  const [submitted, setSubmitted] = useState(false);
  const [referralId, setReferralId] = useState('');
  const [currentStatus, setCurrentStatus] = useState<ReferralData['status']>('Requested');

  const handleSubmit = async () => {
    if (!preferredDate.trim()) {
      Alert.alert('Missing Info', 'Please enter a preferred date range.');
      return;
    }

    setSubmitting(true);
    try {
      const id = `ref_${Date.now()}`;
      await createReferral(id, {
        childId: 'mock_child',
        centreId: centre.id,
        centreName: centre.name,
        preferredDateRange: preferredDate,
        noteToCenter: note,
        consentToShareReport: consentChecked,
        assessmentReportData: consentChecked ? { mockReport: true, note: 'Attached with parent consent' } : undefined,
        status: 'Requested',
      });

      setReferralId(id);
      setSubmitted(true);
    } catch (error) {
      Alert.alert(t('common.error', 'Error'), t('common.error', 'Failed to submit appointment request. Please try again.'));
    }
    setSubmitting(false);
  };

  const advanceStatus = async () => {
    const currentIdx = REFERRAL_STEPS.indexOf(currentStatus);
    if (currentIdx < REFERRAL_STEPS.length - 1) {
      const nextStatus = REFERRAL_STEPS[currentIdx + 1];
      try {
        await updateReferralStatus(referralId, nextStatus);
        setCurrentStatus(nextStatus);
      } catch (error) {
        Alert.alert('Error', 'Failed to update status.');
      }
    }
  };

  // ── Post-submit: Referral tracker ──────────────────────────────
  if (submitted) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.header}>{t('care.success', 'Appointment Requested! ✅')}</Text>
        <Text style={styles.subtitle}>
          {t('care.successMsg', 'Your request has been sent successfully. The centre will contact you to confirm the exact time.')}
        </Text>

        {/* ── Status stepper ──────────────────────────────────────── */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Referral Status</Text>
          <View style={styles.stepper}>
            {REFERRAL_STEPS.map((step, idx) => {
              const isActive = REFERRAL_STEPS.indexOf(currentStatus) >= idx;
              const isCurrent = currentStatus === step;
              return (
                <View key={step} style={styles.stepContainer}>
                  <View style={styles.stepRow}>
                    <View style={[styles.stepCircle, isActive && styles.stepCircleActive]}>
                      <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={[styles.stepLabel, isCurrent && styles.stepLabelCurrent]}>
                      {step}
                    </Text>
                  </View>
                  {idx < REFERRAL_STEPS.length - 1 && (
                    <View style={[styles.stepLine, isActive && styles.stepLineActive]} />
                  )}
                </View>
              );
            })}
          </View>
        </Card>

        {/* ── Debug: advance status ───────────────────────────────── */}
        {currentStatus !== 'Completed' && (
          <AccessibleButton
            title={`[Demo] Advance to "${REFERRAL_STEPS[REFERRAL_STEPS.indexOf(currentStatus) + 1]}"`}
            variant="accent"
            onPress={advanceStatus}
            style={styles.debugButton}
          />
        )}

        <AccessibleButton
          title="Back to Care Network"
          onPress={() => navigation.navigate('Main', { screen: 'Network' })}
          style={styles.backButton}
        />
      </ScrollView>
    );
  }

  // ── Pre-submit: Appointment form ───────────────────────────────
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{t('care.bookAppt', 'Request Appointment')}</Text>
      <Text style={styles.subtitle}>{t('care.bookSubtitle', 'Please fill out this form to request a follow-up appointment.')}</Text>

      {/* Preferred date range */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('care.prefDate', 'Preferred Date Range')}</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Aug 5 – Aug 12"
          placeholderTextColor={colors.textSecondary}
          value={preferredDate}
          onChangeText={setPreferredDate}
        />
      </Card>

      {/* Note to centre */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('care.reason', 'Reason for Visit')}</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          placeholder={t('care.reasonPlaceholder', 'Briefly describe your concern or reference your screening results...')}
          placeholderTextColor={colors.textSecondary}
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </Card>

      {/* Consent checkbox */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setConsentChecked(!consentChecked)}
        style={styles.consentRow}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: consentChecked }}
      >
        <View style={[styles.checkbox, consentChecked && styles.checkboxChecked]}>
          {consentChecked && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.consentText}>
          I consent to sharing my child's assessment report with this centre to help them prepare for the appointment.
        </Text>
      </TouchableOpacity>

      {/* Submit */}
      <AccessibleButton
        title={submitting ? t('common.saving', 'Submitting...') : t('care.submitRequest', 'Submit Request')}
        onPress={handleSubmit}
        disabled={submitting}
        style={styles.submitButton}
      />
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
  header: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  multilineInput: {
    minHeight: 100,
  },

  // Consent
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.textInverse,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.md,
  },
  consentText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  submitButton: {
    marginBottom: spacing.lg,
  },

  // Stepper
  stepper: {
    marginTop: spacing.md,
  },
  stepContainer: {
    marginBottom: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepCircleActive: {
    backgroundColor: colors.primary,
  },
  stepNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  stepNumberActive: {
    color: colors.textInverse,
  },
  stepLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  stepLabelCurrent: {
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  stepLine: {
    width: 2,
    height: 20,
    backgroundColor: colors.border,
    marginLeft: 15,
  },
  stepLineActive: {
    backgroundColor: colors.primary,
  },
  debugButton: {
    marginBottom: spacing.md,
    opacity: 0.8,
  },
  backButton: {
    marginBottom: spacing.xxl,
  },
});
