import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Alert } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { extractSignalsFromVideo } from '../../utils/ai/signalExtractor';
import { mapSignalsToCommunicationMatrix, generateObservations, calculateFinalRisk } from '../../utils/ai/communicationMatrixMapper';
import { saveAssessmentReport, calculateNextReassessmentDate, updateChildReassessmentDate } from '../../services/firebase/assessmentService';

// Mock baseline score to pass in for demo purposes. In a real app, we'd pull this from Firestore
const MOCK_BASELINE_SCORE = 45; 

export const AnalysisScreen = ({ route, navigation }: any) => {
  const { childId = 'mock_child', activities = ['response_to_name'] } = route.params || {};
  
  const [status, setStatus] = useState('Extracting frames...');
  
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
      let combinedObservations: string[] = [];
      let totalConfidence = 0;
      let finalMatrixLevel = null;

      // 1. Process each video
      for (const activityId of activities) {
        setStatus(`Analyzing ${activityId.replace('_', ' ')}...`);
        
        // Simulate extracting signals
        const signals = await extractSignalsFromVideo("mock_uri", activityId, MOCK_BASELINE_SCORE);
        
        // Accumulate confidence
        totalConfidence += signals.confidenceScore;
        
        // Map signals to matrix level
        finalMatrixLevel = mapSignalsToCommunicationMatrix(signals);
        
        // Generate observations
        const observations = generateObservations(signals);
        combinedObservations = [...combinedObservations, ...observations];
      }

      setStatus('Finalizing report...');
      
      // Calculate final averages
      const avgConfidence = Math.round(totalConfidence / activities.length);
      const riskCategory = calculateFinalRisk(MOCK_BASELINE_SCORE, finalMatrixLevel as any);

      const reportData = {
        childId,
        assessmentId: `session-${Date.now()}`,
        timestamp: new Date().toISOString(),
        overallRiskCategory: riskCategory,
        aiConfidenceScore: avgConfidence,
        communicationMatrixLevel: finalMatrixLevel,
        observations: combinedObservations
      };

      // 2. Save report
      await saveAssessmentReport(childId, reportData.assessmentId, reportData);

      // 2b. Compute and save next reassessment date
      const nextReassessmentDate = calculateNextReassessmentDate(riskCategory as any);
      await updateChildReassessmentDate(childId, nextReassessmentDate.toISOString());

      // 3. Navigate to parent report
      navigation.replace('ParentReport', { reportData, childAgeMonths: 12 });
      
    } catch (error) {
      console.error(error);
      Alert.alert('Analysis Failed', 'There was an error analyzing the videos.', [
        { text: 'Back to Home', onPress: () => navigation.navigate('Main') }
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }] }]} />
      
      <Text style={styles.title}>AI Analysis in Progress</Text>
      <Text style={styles.statusText}>{status}</Text>
      
      <Text style={styles.message}>
        We are securely processing the recordings using on-device models. This usually takes around 15 seconds.
      </Text>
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
  },
  message: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
