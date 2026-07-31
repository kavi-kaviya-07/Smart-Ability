import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export const SplashScreen = ({ navigation }: any) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Navigate to Main after 2.5 seconds
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation, fadeAnim]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
        {/* Placeholder for actual logo image */}
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>SS</Text>
        </View>
        <Text style={styles.title}>Sanchar Setu</Text>
        <Text style={styles.tagline}>Every child deserves to be heard</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  logoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.textInverse,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: colors.primary,
  },
  title: {
    fontSize: 32,
    fontWeight: typography.weights.bold,
    color: colors.textInverse,
    marginBottom: spacing.md,
  },
  tagline: {
    fontSize: typography.sizes.lg,
    color: colors.textInverse,
    opacity: 0.9,
    fontStyle: 'italic',
  }
});
