import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { ProgressBar } from '../../components/ProgressBar';
import { OptionCard } from '../../components/OptionCard';
import { AccessibleButton } from '../../components/AccessibleButton';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { Info } from 'lucide-react-native';
import { 
  QuestionnaireAnswers, 
  calculateBaselineRiskScore, 
  calculateAgeInMonths,
  getRecommendedActivities
} from '../../utils/riskScoring';
import { saveRiskProfile } from '../../services/firebase/childrenService';
import { useTranslation } from 'react-i18next';

const QUESTIONS = [
  {
    id: 'birthHistory',
    title: 'questionnaire.q1_title',
    tooltip: 'questionnaire.q1_tooltip',
    options: [{ label: 'questionnaire.opt_yes', value: 'yes' }, { label: 'questionnaire.opt_no', value: 'no' }]
  },
  {
    id: 'familyHistory',
    title: 'questionnaire.q2_title',
    tooltip: 'questionnaire.q2_tooltip',
    options: [{ label: 'questionnaire.opt_yes', value: 'yes' }, { label: 'questionnaire.opt_no', value: 'no' }]
  },
  {
    id: 'nicuAdmission',
    title: 'questionnaire.q3_title',
    tooltip: 'questionnaire.q3_tooltip',
    options: [{ label: 'questionnaire.opt_yes', value: 'yes' }, { label: 'questionnaire.opt_no', value: 'no' }]
  },
  {
    id: 'responseToSounds',
    title: 'questionnaire.q4_title',
    tooltip: 'questionnaire.q4_tooltip',
    options: [{ label: 'questionnaire.opt_yes', value: 'yes' }, { label: 'questionnaire.opt_no', value: 'no' }, { label: 'questionnaire.opt_unsure', value: 'unsure' }]
  },
  {
    id: 'babblingAge',
    title: 'questionnaire.q5_title',
    tooltip: 'questionnaire.q5_tooltip',
    options: [
      { label: 'questionnaire.opt_before_6mo', value: 'before_6mo' },
      { label: 'questionnaire.opt_6_12mo', value: '6_12mo' },
      { label: 'questionnaire.opt_after_12mo', value: 'after_12mo' },
      { label: 'questionnaire.opt_not_yet', value: 'not_yet' }
    ]
  },
  {
    id: 'spokenWords',
    title: 'questionnaire.q6_title',
    tooltip: 'questionnaire.q6_tooltip',
    options: [{ label: 'questionnaire.opt_many', value: 'many' }, { label: 'questionnaire.opt_few', value: 'few' }, { label: 'questionnaire.opt_none', value: 'none' }]
  },
  {
    id: 'eyeContact',
    title: 'questionnaire.q7_title',
    tooltip: 'questionnaire.q7_tooltip',
    options: [{ label: 'questionnaire.opt_always', value: 'always' }, { label: 'questionnaire.opt_sometimes', value: 'sometimes' }, { label: 'questionnaire.opt_rarely', value: 'rarely' }]
  },
  {
    id: 'parentConcern',
    title: 'questionnaire.q8_title',
    tooltip: 'questionnaire.q8_tooltip',
    options: [{ label: 'questionnaire.opt_high', value: 'high' }, { label: 'questionnaire.opt_medium', value: 'medium' }, { label: 'questionnaire.opt_low', value: 'low' }]
  }
];

export const QuestionnaireScreen = ({ route, navigation }: any) => {
  const { childId, dob } = route.params;
  const { t } = useTranslation();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuestionnaireAnswers>>({});
  const [showTooltip, setShowTooltip] = useState(false);
  const [loading, setLoading] = useState(false);

  const question = QUESTIONS[currentStep];

  const handleSelect = (value: string) => {
    setAnswers({ ...answers, [question.id]: value });
  };

  const handleNext = async () => {
    if (!answers[question.id as keyof QuestionnaireAnswers]) {
      Alert.alert(t('questionnaire.required_title', 'Required'), t('questionnaire.required_msg', 'Please select an answer to proceed.'));
      return;
    }

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
      setShowTooltip(false);
    } else {
      await finishQuestionnaire();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setShowTooltip(false);
    } else {
      navigation.goBack();
    }
  };

  const finishQuestionnaire = async () => {
    setLoading(true);
    try {
      const fullAnswers = answers as QuestionnaireAnswers;
      const score = calculateBaselineRiskScore(fullAnswers);
      const ageInMonths = calculateAgeInMonths(dob);
      const recommendedActivities = getRecommendedActivities(ageInMonths, score);

      await saveRiskProfile(childId, {
        answers: fullAnswers,
        baselineRiskScore: score,
        recommendedActivities
      });

      setLoading(false);
      Alert.alert(
        t('questionnaire.complete_title', 'Assessment Complete'), 
        t('questionnaire.complete_msg', 'Risk Score: {{score}}\nNext Activities: {{activities}}', { score, activities: recommendedActivities.join(', ') }),
        [{ 
          text: t('questionnaire.start_activities', 'Start Activities'), 
          onPress: () => navigation.navigate('Instruction', {
            childId,
            activities: recommendedActivities,
            currentActivityIndex: 0
          }) 
        }]
      );
    } catch (error) {
      setLoading(false);
      Alert.alert(t('common.error', 'Error'), t('questionnaire.save_error', 'Failed to save assessment. Please try again.'));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ProgressBar currentStep={currentStep + 1} totalSteps={QUESTIONS.length} />
      
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t(question.title)}</Text>
          <AccessibleButton 
            title=""
            variant="secondary"
            style={styles.infoButton}
            onPress={() => setShowTooltip(!showTooltip)}
          >
            <Info color={colors.primary} size={24} />
          </AccessibleButton>
        </View>

        {showTooltip && (
          <View style={styles.tooltipBox}>
            <Text style={styles.tooltipText}>{t(question.tooltip)}</Text>
          </View>
        )}

        <View style={styles.optionsContainer}>
          {question.options.map((opt) => (
            <OptionCard
              key={opt.value}
              label={t(opt.label)}
              selected={answers[question.id as keyof QuestionnaireAnswers] === opt.value}
              onPress={() => handleSelect(opt.value)}
            />
          ))}
        </View>
      </Card>

      <View style={styles.footerRow}>
        <AccessibleButton 
          title={t('common.back', 'Back')} 
          variant="secondary"
          onPress={handleBack}
          style={styles.footerButton}
        />
        <AccessibleButton 
          title={currentStep === QUESTIONS.length - 1 ? (loading ? t('common.saving', 'Saving...') : t('common.finish', 'Finish')) : t('common.next', 'Next')} 
          onPress={handleNext}
          disabled={loading}
          style={styles.footerButton}
        />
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
    padding: spacing.md,
  },
  card: {
    marginTop: spacing.md,
    minHeight: 300,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  title: {
    flex: 1,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginRight: spacing.sm,
  },
  infoButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 48,
    marginVertical: 0,
  },
  tooltipBox: {
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: spacing.borderRadiusSm,
    marginBottom: spacing.lg,
  },
  tooltipText: {
    color: colors.primaryDark,
    fontSize: typography.sizes.md,
  },
  optionsContainer: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
  },
  footerButton: {
    flex: 0.48,
  }
});
