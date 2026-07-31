import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { selectWeeklyPlan } from '../../utils/activityPlanSelector';
import { HomeActivity } from '../../data/homeActivities';
import { saveHomeActivityCompletion } from '../../services/firebase/assessmentService';
import { useTranslation } from 'react-i18next';

export const HomeActivityPlanScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { reportData, childAgeMonths = 12 } = route.params;

  // Select the personalised plan once
  const weeklyPlan = useMemo(
    () => selectWeeklyPlan(childAgeMonths, reportData.observations),
    [childAgeMonths, reportData.observations]
  );

  // Track completion state locally
  const [completions, setCompletions] = useState<Record<string, boolean>>(
    Object.fromEntries(weeklyPlan.map((a) => [a.id, false]))
  );

  const toggleCompletion = (id: string) => {
    setCompletions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(completions).filter(Boolean).length;

  const handleSaveProgress = async () => {
    try {
      const weekId = `week-${new Date().toISOString().slice(0, 10)}`;
      await saveHomeActivityCompletion(reportData.childId, weekId, completions);
      Alert.alert('Progress Saved!', 'Your activity checklist has been saved.');
    } catch (error) {
      Alert.alert(t('activities.progressError', 'Error'), t('activities.progressErrorDesc', 'Could not save progress. Please try again.'));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{t('report.planTitle', 'Your Weekly Activity Plan')}</Text>
      <Text style={styles.subtitle}>
        {t('report.planSubtitle', 'Here are activities picked just for your child. Try to do one each day — every little bit counts!')}
      </Text>

      {/* ── Progress indicator ───────────────────────────────────── */}
      <View style={styles.progressRow}>
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${(completedCount / weeklyPlan.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {completedCount} / {weeklyPlan.length} {t('activities.done', 'done')}
        </Text>
      </View>

      {/* ── Activity checklist ───────────────────────────────────── */}
      {weeklyPlan.map((activity: HomeActivity) => (
        <TouchableOpacity
          key={activity.id}
          activeOpacity={0.7}
          onPress={() => toggleCompletion(activity.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: completions[activity.id] }}
        >
          <Card
            style={[
              styles.activityCard,
              completions[activity.id] && styles.activityCardDone,
            ]}
          >
            <View style={styles.checkRow}>
              <View
                style={[
                  styles.checkbox,
                  completions[activity.id] && styles.checkboxChecked,
                ]}
              >
                {completions[activity.id] && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </View>
              <View style={styles.activityContent}>
                <Text
                  style={[
                    styles.activityTitle,
                    completions[activity.id] && styles.activityTitleDone,
                  ]}
                >
                  {t(`activities.${activity.id}_title`, activity.title)}
                </Text>
                <Text style={styles.activityDesc}>{t(`activities.${activity.id}_desc`, activity.description)}</Text>
                <Text style={styles.activityMeta}>
                  ⏱ {activity.durationMinutes} {t('activities.min', 'min')}  •  {t('activities.target', 'Target')}: {t(`activities.skill_${activity.targetSkill}`, activity.targetSkill)}
                </Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>
      ))}

      {/* ── Save progress ────────────────────────────────────────── */}
      <AccessibleButton
        title={t('common.save', 'Save My Progress')}
        onPress={handleSaveProgress}
        style={styles.saveButton}
      />

      {/* ── Reassessment note ────────────────────────────────────── */}
      <View style={styles.reassessmentBox}>
        <Text style={styles.reassessmentText}>
          {reportData.overallRiskCategory === 'Low'
            ? t('activities.reassessmentLow', '📅 Great progress! We\'ll check in again in 6 months.')
            : t('activities.reassessmentHigh', '📅 We recommend following up with a specialist and reassessing in 3 months.')}
        </Text>
      </View>

      <AccessibleButton
        title={t('common.back', 'Back to Report')}
        variant="accent"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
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
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  progressBarBg: {
    flex: 1,
    height: 10,
    backgroundColor: colors.border,
    borderRadius: 5,
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  progressText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  activityCard: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  activityCardDone: {
    opacity: 0.7,
    backgroundColor: colors.primaryLight,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  activityTitleDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  activityDesc: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  activityMeta: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  saveButton: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  reassessmentBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: spacing.borderRadiusMd,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  reassessmentText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
    textAlign: 'center',
  },
  backButton: {
    marginBottom: spacing.xxl,
  },
});
