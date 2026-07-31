import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface CountdownTimerProps {
  maxSeconds: number;
  onFinish: () => void;
  isActive: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ 
  maxSeconds, 
  onFinish, 
  isActive 
}) => {
  const [secondsLeft, setSecondsLeft] = useState(maxSeconds);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && secondsLeft === 0) {
      onFinish();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, onFinish]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {secondsLeft}s
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: spacing.borderRadiusLg,
  },
  text: {
    color: colors.textInverse,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
});
