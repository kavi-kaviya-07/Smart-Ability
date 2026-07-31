import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/Card';
import { AccessibleButton } from '../components/AccessibleButton';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase/config';
import { useIsFocused } from '@react-navigation/native';
import { AssessmentReport, CommunicationMatrixLevel } from '../utils/ai/models';
import { saveAssessmentReport } from '../services/firebase/assessmentService';
import { seedDemoChild } from '../utils/seedData';

export const ProgressScreen = ({ navigation }: any) => {
  const { t, i18n } = useTranslation();
  const isFocused = useIsFocused();
  const [assessments, setAssessments] = useState<AssessmentReport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      // Mock child ID for demo
      const childId = 'mock_child';
      const assessmentsRef = collection(db, `children/${childId}/assessmentReports`);
      const q = query(assessmentsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const loaded: AssessmentReport[] = [];
      querySnapshot.forEach((doc) => {
        loaded.push(doc.data() as AssessmentReport);
      });
      
      setAssessments(loaded);
    } catch (error) {
      console.error("Error fetching progress: ", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      fetchAssessments();
    }
  }, [isFocused]);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'Low': return '#2E7D32'; // Soft green text
      case 'Moderate': return '#F57F17'; // Yellow/Orange
      case 'High': return '#E65100'; // Warm orange
      default: return colors.textPrimary;
    }
  };

  const getRiskBgColor = (risk: string) => {
    switch(risk) {
      case 'Low': return '#C8E6C9';
      case 'Moderate': return '#FFF9C4';
      case 'High': return '#FFE0B2';
      default: return colors.surface;
    }
  };

  // Trend line logic based on the two most recent assessments
  const getTrend = () => {
    if (assessments.length < 2) return null;
    
    // assessments are ordered desc (index 0 is newest, index 1 is older)
    const newest = assessments[0];
    const older = assessments[1];
    
    // Define an order for Risk Categories to easily compare
    const riskScore = { 'Low': 1, 'Moderate': 2, 'High': 3 };
    const scoreNew = riskScore[newest.overallRiskCategory] || 2;
    const scoreOld = riskScore[older.overallRiskCategory] || 2;
    
    if (scoreNew < scoreOld) {
      return { trend: t('progress.improved', 'Improved 📈'), color: '#2E7D32', text: t('progress.improved_desc', 'Risk category has decreased since the last assessment!') };
    } else if (scoreNew > scoreOld) {
      return { trend: t('progress.needs_attention', 'Needs attention ⚠️'), color: '#E65100', text: t('progress.needs_attention_desc', 'Risk category has increased. We recommend following up with a specialist.') };
    } else {
      return { trend: t('progress.stable', 'Stable ➡️'), color: colors.primary, text: t('progress.stable_desc', 'Your child\'s development pace is steady.') };
    }
  };

  const trendData = getTrend();

  // ── Debug: Simulate Reassessment ────────────────────────────
  const handleSimulateReassessment = async () => {
    const mockId = `session-demo-${Date.now()}`;
    const pastDate = new Date();
    pastDate.setMonth(pastDate.getMonth() - 2); // Pretend this new one is from today, and shift the existing one back?
    // Actually, it's easier to just generate a new one dated today with a "better" score to show improvement.
    
    const mockReport: AssessmentReport = {
      childId: 'mock_child',
      assessmentId: mockId,
      timestamp: new Date().toISOString(),
      overallRiskCategory: 'Low', // Force an improved score for the demo
      aiConfidenceScore: 92,
      communicationMatrixLevel: CommunicationMatrixLevel.LEVEL_3_UNCONVENTIONAL,
      observations: i18n.language === 'ta' ? [
        '85% தொடர்பு தருணங்களில் கண் தொடர்பு காணப்பட்டது.',
        'பெயருக்கு உடனடியாக பதிலளிப்பது கண்டறியப்பட்டது (0.5வி).',
        '2 தனித்துவமான சைகைகள் காணப்பட்டன (சுட்டிக்காட்டுதல்/அடைதல்).',
        'நிலையான குரல் ஒலிகள் உள்ளன.'
      ] : [
        'Eye contact observed in 85% of interaction moments.',
        'Immediate response to name detected (0.5s).',
        '2 distinct gestures observed (pointing/reaching).',
        'Consistent vocalization present.'
      ]
    };

    try {
      await saveAssessmentReport('mock_child', mockId, mockReport);
      Alert.alert('Demo Assessment Created', 'A simulated "Low Risk" assessment has been added to show progress tracking.');
      fetchAssessments(); // Reload
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to simulate assessment.');
    }
  };

  const handleSeedData = async () => {
    const success = await seedDemoChild(i18n.language);
    if (success) {
      Alert.alert('Demo Seeded', 'A realistic moderate-risk child profile has been loaded.');
      fetchAssessments(); // Reload
    } else {
      Alert.alert('Error', 'Failed to seed demo data.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.headerTitle}>{t('tabs.progress', 'Progress Journey')}</Text>

      {loading ? (
        <Text style={styles.loadingText}>Loading progress...</Text>
      ) : assessments.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            {t('progress.no_data', 'No assessments found yet. Complete your first assessment to start tracking progress!')}
          </Text>
        </Card>
      ) : (
        <>
          {/* Trend Card */}
          {trendData && (
            <Card style={styles.trendCard}>
              <Text style={styles.trendTitle}>{t('progress.recent_trend', 'Recent Trend')}</Text>
              <Text style={[styles.trendBadge, { color: trendData.color }]}>{trendData.trend}</Text>
              <Text style={styles.trendDesc}>{trendData.text}</Text>
            </Card>
          )}

          {/* Timeline */}
          <Text style={styles.sectionTitle}>{t('progress.timeline', 'Timeline')}</Text>
          <View style={styles.timelineContainer}>
            {assessments.map((assessment, index) => (
              <View key={assessment.assessmentId} style={styles.timelineRow}>
                
                {/* Timeline visual (line + dot) */}
                <View style={styles.timelineVisual}>
                  <View style={[styles.dot, index === 0 && styles.dotNewest]} />
                  {index !== assessments.length - 1 && <View style={styles.line} />}
                </View>
                
                {/* Timeline Content */}
                <Card style={styles.timelineCard}>
                  <View style={styles.timelineCardHeader}>
                    <Text style={styles.dateText}>{formatDate(assessment.timestamp)}</Text>
                    <View style={[styles.riskBadge, { backgroundColor: getRiskBgColor(assessment.overallRiskCategory) }]}>
                      <Text style={[styles.riskBadgeText, { color: getRiskColor(assessment.overallRiskCategory) }]}>
                        {t(`analysis.${assessment.overallRiskCategory.toLowerCase()}`, assessment.overallRiskCategory)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.levelText}>{assessment.communicationMatrixLevel}</Text>
                  
                  <AccessibleButton 
                    title={t('common.continue', 'View Report')} 
                    onPress={() => navigation.navigate('ParentReport', { reportData: assessment })}
                    style={styles.viewReportBtn}
                  />
                </Card>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Debug Button */}
      <View style={styles.debugContainer}>
        <AccessibleButton
          title="[Debug] Seed Complete Demo Profile"
          variant="secondary"
          onPress={handleSeedData}
          style={{ marginBottom: spacing.md }}
        />
        <AccessibleButton
          title="[Debug] Simulate Reassessment (Improved)"
          variant="accent"
          onPress={handleSimulateReassessment}
        />
        <Text style={styles.debugNote}>*Use these buttons during demo to instantly show progress trend comparison and realistic data.</Text>
      </View>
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
    paddingBottom: spacing.xxl,
  },
  headerTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
  },
  loadingText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  
  // Trend
  trendCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
  },
  trendTitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  trendBadge: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  trendDesc: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  // Timeline
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  timelineContainer: {
    marginTop: spacing.sm,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  timelineVisual: {
    width: 30,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.border,
    marginTop: 6,
    zIndex: 2,
  },
  dotNewest: {
    backgroundColor: colors.primary,
    width: 20,
    height: 20,
    borderRadius: 10,
    marginTop: 4,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: -4,
    marginBottom: -10, // overlap with next row slightly
    zIndex: 1,
  },
  timelineCard: {
    flex: 1,
    padding: spacing.md,
  },
  timelineCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dateText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
  },
  riskBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: spacing.borderRadiusSm,
  },
  riskBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  levelText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  viewReportBtn: {
    marginTop: spacing.xs,
  },

  // Debug
  debugContainer: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  debugNote: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  }
});
