import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { VoiceInstruction } from '../../components/VoiceInstruction';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

const ACTIVITY_INSTRUCTIONS: Record<string, { title: string; instruction: string }> = {
  response_to_name: {
    title: 'Response to Name',
    instruction: 'Sit facing your child. Call their name once from behind them. Record for 20 seconds.'
  },
  joint_attention: {
    title: 'Joint Attention',
    instruction: 'Point to an object across the room and say "Look!". See if the child follows your point. Record for 20 seconds.'
  },
  gesture_response: {
    title: 'Gesture Response',
    instruction: 'Wave bye-bye to your child or hold your arms out to be picked up. Record their response for 20 seconds.'
  },
  object_identification: {
    title: 'Object Identification',
    instruction: 'Place a cup and a ball in front of the child. Ask them to "Show me the cup". Record for 20 seconds.'
  }
};

export const InstructionScreen = ({ route, navigation }: any) => {
  const { childId, activities, currentActivityIndex = 0 } = route.params;
  
  const currentActivityId = activities[currentActivityIndex];
  const activityDetails = ACTIVITY_INSTRUCTIONS[currentActivityId] || {
    title: 'Assessment Activity',
    instruction: 'Please follow the instructions and record for 20 seconds.'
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
    <View style={styles.container}>
      <Text style={styles.title}>{activityDetails.title}</Text>
      
      <Animated.View style={[styles.illustrationPlaceholder, { opacity: fadeAnim }]}>
        <Text style={styles.illustrationText}>Animated Illustration Here</Text>
      </Animated.View>

      <View style={styles.instructionContainer}>
        <VoiceInstruction text={activityDetails.instruction} autoPlay={true} />
      </View>

      <AccessibleButton 
        title="Start Recording" 
        onPress={handleStartRecording} 
        style={styles.startButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
