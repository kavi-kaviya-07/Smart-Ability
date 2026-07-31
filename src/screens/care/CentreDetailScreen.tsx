import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Card } from '../../components/Card';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { CareCenter } from '../../data/careNetworkDirectory';
import { useTranslation } from 'react-i18next';

/**
 * CENTRE DETAIL SCREEN
 *
 * Full information about a single care centre.
 * Includes a "Request Appointment" CTA.
 */
export const CentreDetailScreen = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { centre } = route.params as { centre: CareCenter };

  const handleCall = () => {
    const url = `tel:${centre.contactNumber}`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) Linking.openURL(url);
        else Alert.alert(t('care.cannotCallTitle', 'Cannot make call'), t('care.cannotCallMsg', 'Phone calls are not supported on this device.'));
      });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ── Header ───────────────────────────────────────────────── */}
      <Text style={styles.name}>{centre.name}</Text>

      <View style={styles.badgeRow}>
        {centre.isFree && (
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>{t('care.freeServices', 'Free Services')}</Text>
          </View>
        )}
        {centre.isGovernment && (
          <View style={styles.govtBadge}>
            <Text style={styles.govtBadgeText}>{t('care.government', 'Government')}</Text>
          </View>
        )}
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>{t(`network.type_${centre.type}`, centre.type)}</Text>
        </View>
      </View>

      {/* ── Address ──────────────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('care.address', '📍 Address')}</Text>
        <Text style={styles.cardValue}>{centre.address}</Text>
        <Text style={styles.cardValue}>{t('care.district', 'District: {{district}}', { district: centre.district })}</Text>
      </Card>

      {/* ── Contact ──────────────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('care.contact', '📞 Contact')}</Text>
        <Text style={styles.cardValue}>{centre.contactNumber}</Text>
        <AccessibleButton
          title={t('care.callNow', 'Call Now')}
          onPress={handleCall}
          style={styles.callButton}
        />
      </Card>

      {/* ── Services ─────────────────────────────────────────────── */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>{t('care.servicesOffered', '🩺 Services Offered')}</Text>
        {centre.servicesOffered.map((service, idx) => (
          <View key={idx} style={styles.serviceRow}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.serviceText}>{service}</Text>
          </View>
        ))}
      </Card>

      {/* ── Request Appointment ──────────────────────────────────── */}
      <AccessibleButton
        title={t('care.requestAppt', 'Request Appointment')}
        onPress={() => navigation.navigate('AppointmentRequest', { centre })}
        style={styles.appointmentButton}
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
    paddingBottom: spacing.xxl,
  },
  name: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  freeBadge: {
    backgroundColor: '#C8E6C9',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusMd,
  },
  freeBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#2E7D32',
  },
  govtBadge: {
    backgroundColor: '#BBDEFB',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusMd,
  },
  govtBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#1565C0',
  },
  typeBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusMd,
  },
  typeBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  cardValue: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  callButton: {
    marginTop: spacing.sm,
  },
  serviceRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  bullet: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    marginRight: spacing.sm,
  },
  serviceText: {
    fontSize: typography.sizes.md,
    color: colors.textPrimary,
  },
  appointmentButton: {
    marginTop: spacing.lg,
  },
});
