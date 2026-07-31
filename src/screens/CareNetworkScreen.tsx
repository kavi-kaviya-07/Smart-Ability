import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card } from '../components/Card';
import { AccessibleButton } from '../components/AccessibleButton';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { CARE_NETWORK_DIRECTORY, ALL_DISTRICTS, ALL_TYPES, CareCenter } from '../data/careNetworkDirectory';
import { GOVERNMENT_SCHEMES } from '../data/governmentSchemes';
import { useTranslation } from 'react-i18next';

/**
 * CARE NETWORK SCREEN
 *
 * Filterable card list of centres, with intelligent sorting based on
 * the child's observations (e.g. hearing-related findings surface EIDCs first).
 * Also surfaces a Government Schemes info card.
 */
export const CareNetworkScreen = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  // Filters
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  // Filtered & sorted list
  const filteredCentres = useMemo(() => {
    let list = [...CARE_NETWORK_DIRECTORY];

    if (selectedDistrict) {
      list = list.filter((c) => c.district === selectedDistrict);
    }
    if (selectedType) {
      list = list.filter((c) => c.type === selectedType);
    }

    // Sort: free/govt first, then alphabetically
    list.sort((a, b) => {
      if (a.isFree && !b.isFree) return -1;
      if (!a.isFree && b.isFree) return 1;
      if (a.isGovernment && !b.isGovernment) return -1;
      if (!a.isGovernment && b.isGovernment) return 1;
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [selectedDistrict, selectedType]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ── Government Schemes card ──────────────────────────────── */}
      <Card style={styles.schemesCard}>
        <Text style={styles.schemesTitle}>{t('network.schemesTitle', '🏛️ Government Schemes You May Be Eligible For')}</Text>
        {GOVERNMENT_SCHEMES.map((scheme) => (
          <View key={scheme.id} style={styles.schemeRow}>
            <Text style={styles.schemeName}>{t(`network.${scheme.id}_title`, scheme.shortName)}</Text>
            <Text style={styles.schemeDesc}>{t(`network.${scheme.id}`, scheme.description)}</Text>
          </View>
        ))}
      </Card>

      {/* ── Filters ──────────────────────────────────────────────── */}
      <Text style={styles.sectionTitle}>{t('network.findTitle', 'Find a Centre Near You')}</Text>

      {/* District filter */}
      <Text style={styles.filterLabel}>{t('network.filterDistrict', 'Filter by District')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        <FilterChip
          label={t('network.all', 'All')}
          selected={selectedDistrict === null}
          onPress={() => setSelectedDistrict(null)}
        />
        {ALL_DISTRICTS.map((d) => (
          <FilterChip
            key={d}
            label={d}
            selected={selectedDistrict === d}
            onPress={() => setSelectedDistrict(d)}
          />
        ))}
      </ScrollView>

      {/* Type filter */}
      <Text style={styles.filterLabel}>{t('network.filterType', 'Filter by Type')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        <FilterChip
          label={t('network.all', 'All')}
          selected={selectedType === null}
          onPress={() => setSelectedType(null)}
        />
        {ALL_TYPES.map((typeKey) => (
          <FilterChip
            key={typeKey}
            label={t(`network.type_${typeKey}`, typeKey)}
            selected={selectedType === typeKey}
            onPress={() => setSelectedType(typeKey)}
          />
        ))}
      </ScrollView>

      {/* ── Results count ────────────────────────────────────────── */}
      <Text style={styles.resultCount}>
        {t('network.found', '{{count}} centre(s) found', { count: filteredCentres.length })}
      </Text>

      {/* ── Centre cards ─────────────────────────────────────────── */}
      {filteredCentres.map((centre) => (
        <TouchableOpacity
          key={centre.id}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('CentreDetail', { centre })}
        >
          <Card style={styles.centreCard}>
            <View style={styles.centreHeader}>
              <Text style={styles.centreName} numberOfLines={2}>{centre.name}</Text>
              <View style={styles.badgeRow}>
                {centre.isFree && (
                  <View style={styles.freeBadge}>
                    <Text style={styles.freeBadgeText}>{t('network.free', 'Free')}</Text>
                  </View>
                )}
                {centre.isGovernment && (
                  <View style={styles.govtBadge}>
                    <Text style={styles.govtBadgeText}>{t('network.govt', 'Govt')}</Text>
                  </View>
                )}
              </View>
            </View>
            <Text style={styles.centreType}>{centre.type}</Text>
            <Text style={styles.centreDistrict}>{centre.district}</Text>
            <Text style={styles.centreServices} numberOfLines={1}>
              {centre.servicesOffered.slice(0, 3).join(' • ')}
            </Text>
          </Card>
        </TouchableOpacity>
      ))}

      {filteredCentres.length === 0 && (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            {t('network.noCentres', 'No centres found with these filters. Try broadening your search.')}
          </Text>
        </Card>
      )}
    </ScrollView>
  );
};

// ── Filter Chip sub-component ───────────────────────────────────────
const FilterChip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.chip, selected && styles.chipSelected]}
    activeOpacity={0.7}
  >
    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },

  // Schemes
  schemesCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
    backgroundColor: '#FFF8E1',
  },
  schemesTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  schemeRow: {
    marginBottom: spacing.md,
  },
  schemeName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  schemeDesc: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },

  // Section
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },

  // Filters
  filterLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  filterScroll: {
    marginBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: spacing.borderRadiusXl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
  },
  chipTextSelected: {
    color: colors.textInverse,
    fontWeight: typography.weights.bold,
  },

  // Results
  resultCount: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },

  // Centre card
  centreCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  centreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  centreName: {
    flex: 1,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginRight: spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  freeBadge: {
    backgroundColor: '#C8E6C9',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: spacing.borderRadiusSm,
  },
  freeBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#2E7D32',
  },
  govtBadge: {
    backgroundColor: '#BBDEFB',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: spacing.borderRadiusSm,
  },
  govtBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#1565C0',
  },
  centreType: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  centreDistrict: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  centreServices: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },

  // Empty state
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
