import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Animated
} from 'react-native';
import * as Speech from 'expo-speech';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { useTranslation } from 'react-i18next';

interface VoiceInstructionProps {
  text: string;
  autoPlay?: boolean;
}

export const VoiceInstruction: React.FC<VoiceInstructionProps> = ({ 
  text, 
  autoPlay = false 
}) => {
  const { i18n } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const playVoice = () => {
    // Pulse animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start();

    // Determine language code for speech (e.g., 'en', 'ta-IN')
    // expo-speech relies on device TTS engine capabilities.
    const language = i18n.language === 'ta' ? 'ta-IN' : 'en-US';

    Speech.speak(text, {
      language,
      rate: 0.9, // Slightly slower for better comprehension
    });
  };

  useEffect(() => {
    if (autoPlay) {
      playVoice();
    }
    
    return () => {
      // Stop speaking if component unmounts
      Speech.stop();
    };
  }, [autoPlay, text]);

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={playVoice}
        accessibilityLabel={`Listen to instruction: ${text}`}
        accessibilityRole="button"
      >
        <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleAnim }] }]}>
          {/* A simple placeholder for a speaker icon. We can use Expo vector icons later */}
          <Text style={styles.iconText}>🔊</Text>
        </Animated.View>
      </TouchableOpacity>
      
      <View style={styles.textContainer}>
        <Text style={styles.instructionText}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: spacing.borderRadiusMd,
    marginVertical: spacing.sm,
  },
  button: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
    marginLeft: spacing.md,
  },
  instructionText: {
    fontSize: typography.sizes.lg,
    color: colors.primaryDark,
    fontWeight: typography.weights.medium,
  },
});
