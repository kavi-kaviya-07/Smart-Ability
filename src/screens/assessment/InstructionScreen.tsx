import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ScrollView } from 'react-native';
import { VoiceInstruction } from '../../components/VoiceInstruction';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { useTranslation } from 'react-i18next';

const ACTIVITY_INSTRUCTIONS: Record<string, { title: string; instruction: string }> = {
  response_to_name: {
    title: 'activities.a1_title',
    instruction: 'activities.a1_desc'
  },
  joint_attention: {
    title: 'activities.a2_title',
    instruction: 'activities.a2_desc'
  },
  gesture_response: {
    title: 'activities.a3_title',
    instruction: 'activities.a3_desc'
  },
  object_identification: {
    title: 'activities.a4_title',
    instruction: 'activities.a4_desc'
  }
};

export const InstructionScreen = ({ route, navigation }: any) => {
  const { childId, activities, currentActivityIndex = 0 } = route.params;
  const { t } = useTranslation();
  
  const currentActivityId = activities[currentActivityIndex];
  const activityDetails = ACTIVITY_INSTRUCTIONS[currentActivityId] || {
    title: 'activities.default_title',
    instruction: 'activities.default_desc'
  };

  const fadeAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Simple pulsing animation for the illustration placeholder
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.5,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  const handleStartRecording = () => {
    navigation.navigate('Recording', {
      childId,
      activities,
      currentActivityIndex,
      activityId: currentActivityId
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t(activityDetails.title)}</Text>
      
      <Animated.View style={[styles.illustrationPlaceholder, { opacity: fadeAnim }]}>
        <Text style={styles.illustrationText}>{t('activities.anim_placeholder', 'Animated Illustration Here')}</Text>
      </Animated.View>

      <View style={styles.instructionContainer}>
        <VoiceInstruction text={t(activityDetails.instruction)} autoPlay={true} />
      </View>

      <AccessibleButton 
        title={t('activities.start_recording', 'Start Recording')} 
        onPress={handleStartRecording} 
        style={styles.startButton}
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
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  illustrationPlaceholder: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  illustrationText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  instructionContainer: {
    width: '100%',
    marginBottom: spacing.xl,
  },
  startButton: {
    width: '100%',
  }
});
