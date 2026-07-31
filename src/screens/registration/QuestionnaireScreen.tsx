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

const QUESTIONS = [
  {
    id: 'birthHistory',
    title: 'Did the child have a premature birth or birth complications?',
    tooltip: 'Premature birth can sometimes delay early development milestones.',
    options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]
  },
  {
    id: 'familyHistory',
    title: 'Is there a family history of hearing loss or speech delay?',
    tooltip: 'Genetics can play a role in speech and hearing development.',
    options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]
  },
  {
    id: 'nicuAdmission',
    title: 'Was the child admitted to the NICU after birth?',
    tooltip: 'NICU stays can be an indicator for closer developmental monitoring.',
    options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]
  },
  {
    id: 'responseToSounds',
    title: 'Did the child respond to loud sounds as an infant?',
    tooltip: 'Responding to sounds is an early sign of healthy hearing.',
    options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }, { label: 'Unsure', value: 'unsure' }]
  },
  {
    id: 'babblingAge',
    title: 'At what age did the child start babbling (e.g., "ba-ba", "ma-ma")?',
    tooltip: 'Babbling is the first step toward spoken words.',
    options: [
      { label: 'Before 6 months', value: 'before_6mo' },
      { label: '6-12 months', value: '6_12mo' },
      { label: 'After 12 months', value: 'after_12mo' },
      { label: 'Not yet', value: 'not_yet' }
    ]
  },
  {
    id: 'spokenWords',
    title: 'How many spoken words does the child currently use? (For age 12mo+)',
    tooltip: 'A growing vocabulary indicates healthy speech development.',
    options: [{ label: 'Many words', value: 'many' }, { label: 'A few words', value: 'few' }, { label: 'None', value: 'none' }]
  },
  {
    id: 'eyeContact',
    title: 'Does the child make eye contact during interaction?',
    tooltip: 'Eye contact is a key part of social communication and attention.',
    options: [{ label: 'Always', value: 'always' }, { label: 'Sometimes', value: 'sometimes' }, { label: 'Rarely', value: 'rarely' }]
  },
  {
    id: 'parentConcern',
    title: 'What is your overall concern level regarding the child\'s development?',
    tooltip: 'Parents are often the first to notice if something seems off.',
    options: [{ label: 'High', value: 'high' }, { label: 'Medium', value: 'medium' }, { label: 'Low', value: 'low' }]
  }
];

export const QuestionnaireScreen = ({ route, navigation }: any) => {
  const { childId, dob } = route.params;
  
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
      Alert.alert('Required', 'Please select an answer to proceed.');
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
        'Assessment Complete', 
        `Risk Score: ${score}\nNext Activities: ${recommendedActivities.join(', ')}`,
        [{ 
          text: 'Start Activities', 
          onPress: () => navigation.navigate('Instruction', {
            childId,
            activities: recommendedActivities,
            currentActivityIndex: 0
          }) 
        }]
      );
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to save assessment. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ProgressBar currentStep={currentStep + 1} totalSteps={QUESTIONS.length} />
      
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{question.title}</Text>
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
            <Text style={styles.tooltipText}>{question.tooltip}</Text>
          </View>
        )}

        <View style={styles.optionsContainer}>
          {question.options.map((opt) => (
            <OptionCard
              key={opt.value}
              label={opt.label}
              selected={answers[question.id as keyof QuestionnaireAnswers] === opt.value}
              onPress={() => handleSelect(opt.value)}
            />
          ))}
        </View>
      </Card>

      <View style={styles.footerRow}>
        <AccessibleButton 
          title="Back" 
          variant="secondary"
          onPress={handleBack}
          style={styles.footerButton}
        />
        <AccessibleButton 
          title={currentStep === QUESTIONS.length - 1 ? (loading ? 'Saving...' : 'Finish') : 'Next'} 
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
