import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { VoiceInstruction } from '../components/VoiceInstruction';

export const AssessScreen = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <VoiceInstruction text="Assessment Area" />
      <Text style={styles.text}>{t('tabs.assess', 'Assess')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  text: {
    fontSize: typography.sizes.xl,
    color: colors.textPrimary,
    marginTop: spacing.lg,
  }
});
