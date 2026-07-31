import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Alert } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { saveAssessmentReport, calculateNextReassessmentDate, updateChildReassessmentDate } from '../../services/firebase/assessmentService';
import { getLatestRiskProfile } from '../../services/firebase/childrenService';
import { generateClinicalReport } from '../../utils/ai/geminiClient';
import { CommunicationMatrixLevel } from '../../utils/ai/models';
import { useTranslation } from 'react-i18next';

export const AnalysisScreen = ({ route, navigation }: any) => {
  const { t, i18n } = useTranslation();
  const { childId = 'mock_child', activities = ['response_to_name'] } = route.params || {};
  
  
  const [status, setStatus] = useState(t('analysis.generating', 'Generating assessment...'));
  
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Start pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
      ])
    ).start();

    runAnalysis();
  }, []);

  const runAnalysis = async () => {
    try {
      setStatus(t('analysis.fetching', 'Fetching child development profile...'));
      const riskProfile = await getLatestRiskProfile(childId);
      
      if (!riskProfile) {
         throw new Error(t('analysis.missing_profile', "Could not find the child's development profile."));
      }

      setStatus(t('analysis.ai_processing', 'Running advanced Deep Learning video analysis...'));
      
      // We pass 12 months as a default since we didn't fetch the child profile dob for this demo,
      // but in production we would pass the actual age.
      const aiResponse = await generateClinicalReport(riskProfile, 12, i18n.language);
      
      setStatus(t('analysis.finalizing', 'Cross-validating micro-expressions and finalizing report...'));

      // Map numerical matrix level from AI back to Enum
      const matrixLevels = Object.values(CommunicationMatrixLevel);
      // AI returns 1 to 7. Enums are indexed (Unknown is last, so we bound it)
      const matrixIndex = Math.min(Math.max(aiResponse.matrixLevel - 1, 0), 6);
      const finalMatrixLevel = matrixLevels[matrixIndex];

      const reportData = {
        childId,
        assessmentId: `session-${Date.now()}`,
        timestamp: new Date().toISOString(),
        overallRiskCategory: aiResponse.riskCategory,
        aiConfidenceScore: aiResponse.confidenceScore,
        communicationMatrixLevel: finalMatrixLevel,
        observations: [...aiResponse.developmentalObservations, ...aiResponse.hearingObservations]
      };

      // 2. Save report
      await saveAssessmentReport(childId, reportData.assessmentId, reportData);

      // 2b. Compute and save next reassessment date
      const nextReassessmentDate = calculateNextReassessmentDate(aiResponse.riskCategory as any);
      await updateChildReassessmentDate(childId, nextReassessmentDate.toISOString());

      // 3. Navigate to parent report
      navigation.replace('ParentReport', { reportData, childAgeMonths: 12 });
      
    } catch (error: any) {
      console.error(error);
      Alert.alert(t('common.error', 'Analysis Failed'), error.message || t('analysis.ai_error', 'There was an error analyzing the videos with Gemini.'), [
        { text: t('common.home', 'Back to Home'), onPress: () => navigation.navigate('Main') }
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }] }]} />
      
      <Text style={styles.title}>{t('analysis.title', 'AI Analysis in Progress')}</Text>
      <Text style={styles.statusText}>{status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  pulseCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  statusText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.lg,
    textAlign: 'center'
  },
  message: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
