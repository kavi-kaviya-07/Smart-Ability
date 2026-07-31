import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export const ResultsScreen = ({ route, navigation }: any) => {
  const { reportData } = route.params;

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'Low': return colors.primary;
      case 'Moderate': return colors.accent;
      case 'High': return colors.error;
      default: return colors.textPrimary;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>Assessment Results</Text>
      
      <Card style={styles.summaryCard}>
        <Text style={styles.label}>Overall Indication</Text>
        <Text style={[styles.riskValue, { color: getRiskColor(reportData.overallRiskCategory) }]}>
          {reportData.overallRiskCategory} Risk
        </Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.label}>Communication Level</Text>
        <Text style={styles.matrixValue}>{reportData.communicationMatrixLevel}</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.label}>AI Confidence</Text>
        <Text style={styles.confidenceValue}>{reportData.aiConfidenceScore}%</Text>
      </Card>

      <Text style={styles.sectionTitle}>Key Observations</Text>
      
      {reportData.observations.map((obs: string, index: number) => (
        <View key={index} style={styles.observationItem}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.observationText}>{obs}</Text>
        </View>
      ))}

      <AccessibleButton 
        title="Return to Home" 
        onPress={() => navigation.navigate('Main')}
        style={styles.button}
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
    padding: spacing.lg,
  },
  headerTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  summaryCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  riskValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  matrixValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  confidenceValue: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  observationItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    paddingRight: spacing.lg,
  },
  bullet: {
    fontSize: typography.sizes.lg,
    color: colors.primary,
    marginRight: spacing.sm,
    lineHeight: 24,
  },
  observationText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  button: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
  }
});
