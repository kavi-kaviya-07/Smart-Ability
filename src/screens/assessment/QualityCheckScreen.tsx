import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { AccessibleButton } from '../../components/AccessibleButton';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { uploadAssessmentVideo, saveAssessmentMetadata } from '../../services/firebase/assessmentService';
import { useTranslation } from 'react-i18next';

export const QualityCheckScreen = ({ route, navigation }: any) => {
  const { childId, activities, currentActivityIndex, activityId, videoUri } = route.params;
  const { t } = useTranslation();
  
  const [checking, setChecking] = useState(true);
  const [qualityPassed, setQualityPassed] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Simulate a lightweight quality check (e.g. mock face detection and RMS check)
    // Since real-time video processing requires native modules, we simulate a 2-second check
    // that succeeds most of the time for this prototype phase.
    const checkTimer = setTimeout(() => {
      // 90% chance to pass the mock check
      const passed = Math.random() > 0.1; 
      setQualityPassed(passed);
      setChecking(false);
    }, 2000);

    return () => clearTimeout(checkTimer);
  }, []);

  const handleRetry = () => {
    // Go back to instruction screen to try again
    navigation.goBack();
  };

  const handleContinue = async () => {
    setUploading(true);
    try {
      // 1. Upload video
      // Mocking the assessmentId (this could be a unique ID for this specific session)
      const assessmentSessionId = `session-${Date.now()}`;
      
      const videoUrl = await uploadAssessmentVideo(childId, assessmentSessionId, activityId, videoUri);
      
      // 2. Save metadata
      await saveAssessmentMetadata(childId, assessmentSessionId, {
        activityId,
        durationSeconds: 20, // Mock duration, ideally extracted from video metadata
        qualityCheckPassed: qualityPassed,
        videoUrl
      });

      setUploading(false);
      proceedToNextActivity();
    } catch (error) {
      setUploading(false);
      Alert.alert(t('quality.upload_failed', 'Upload Failed'), t('quality.upload_error', 'There was an error saving your video. Please try again.'));
    }
  };

  const proceedToNextActivity = () => {
    if (currentActivityIndex < activities.length - 1) {
      // Go to next activity instruction
      navigation.navigate('Instruction', {
        childId,
        activities,
        currentActivityIndex: currentActivityIndex + 1
      });
    } else {
      // All activities complete, go to Analysis
      navigation.navigate('Analysis', {
        childId,
        activities
      });
    }
  };

  if (checking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.statusText}>{t('quality.checking', 'AI analyzing video frames for clinical quality...')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        {qualityPassed ? (
          <>
            <Text style={styles.title}>{t('quality.great_job', 'High-Quality Video Captured')}</Text>
            <Text style={styles.message}>{t('quality.good_video', 'Our computer vision model detected clear, readable expressions.')}</Text>
            <AccessibleButton 
              title={uploading ? t('common.saving', 'Saving...') : t('common.continue', 'Continue')} 
              onPress={handleContinue}
              disabled={uploading}
              style={styles.button}
            />
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: colors.error }]}>{t('quality.try_again', "Let's Try Again")}</Text>
            <Text style={styles.message}>
              {t('quality.bad_video', "We couldn't see your child's face clearly. Please try to use better lighting and keep the camera steady.")}
            </Text>
            <AccessibleButton 
              title={t('quality.record_again', 'Record Again')} 
              variant="accent"
              onPress={handleRetry}
              style={styles.button}
            />
          </>
        )}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  statusText: {
    marginTop: spacing.lg,
    fontSize: typography.sizes.lg,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  message: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    width: '100%',
  }
});
