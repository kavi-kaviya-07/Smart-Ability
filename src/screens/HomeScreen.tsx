import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { VoiceInstruction } from '../components/VoiceInstruction';
import { AccessibleButton } from '../components/AccessibleButton';
import { Card } from '../components/Card';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase/config';
import { useIsFocused } from '@react-navigation/native';

export const HomeScreen = ({ navigation }: any) => {
  const { t } = useTranslation();
  const [nextReassessmentDate, setNextReassessmentDate] = useState<string | null>(null);
  const isFocused = useIsFocused(); // Re-fetch when returning to the screen

  useEffect(() => {
    const fetchChildData = async () => {
      try {
        const childRef = doc(db, `children/mock_child`); // Using mock_child for demo
        const childSnap = await getDoc(childRef);
        if (childSnap.exists()) {
          const data = childSnap.data();
          if (data.nextReassessmentDate) {
            setNextReassessmentDate(data.nextReassessmentDate);
          }
        }
      } catch (error) {
        console.error("Error fetching child data: ", error);
      }
    };

    if (isFocused) {
      fetchChildData();
    }
  }, [isFocused]);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.headerCard}>
        <VoiceInstruction 
          text={t('home.welcome', 'Welcome to Sanchar Setu')} 
          autoPlay={false} 
        />
      </Card>

      {/* ── Reassessment Reminder Card ───────────────────────────── */}
      {nextReassessmentDate && (
        <Card style={styles.reminderCard}>
          <Text style={styles.reminderTitle}>{t('home.next_checkin', '📅 Next Check-in')}</Text>
          <Text style={styles.reminderDate}>{formatDate(nextReassessmentDate)}</Text>
          <Text style={styles.reminderText}>
            {t('home.remind_text', "We will remind you when it's time for the next assessment.")}
          </Text>
        </Card>
      )}

      <Card style={styles.actionCard}>
        <VoiceInstruction 
          text={t('home.instruction', 'Tap the button below to start your assessment.')} 
        />
        <View style={styles.buttonContainer}>
          <AccessibleButton 
            title={t('home.start_assessment', 'Start Assessment')} 
            onPress={() => navigation.navigate('ChildProfile')}
          />
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
  },
  headerCard: {
    marginBottom: spacing.lg,
  },
  reminderCard: {
    marginBottom: spacing.lg,
    backgroundColor: colors.primaryLight,
    padding: spacing.lg,
  },
  reminderTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  reminderDate: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  reminderText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  actionCard: {
    marginTop: spacing.sm,
  },
  buttonContainer: {
    marginTop: spacing.lg,
  }
});
