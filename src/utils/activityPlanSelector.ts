/**
 * ACTIVITY PLAN SELECTOR
 *
 * Selects 3-4 age-appropriate activities from the static library,
 * prioritising the skill areas identified as weak by the Phase 3 observations.
 *
 * Selection algorithm:
 *   1. Filter activities to the child's age band.
 *   2. Identify weak skill areas from the observations text.
 *   3. Pick activities that target weak areas first, then fill remaining
 *      slots with other age-appropriate activities for variety.
 *   4. Return exactly 4 activities (or fewer if the library doesn't have enough).
 */

import { HOME_ACTIVITIES, HomeActivity } from '../data/homeActivities';

const TARGET_PLAN_SIZE = 4;

/**
 * Parse the plain-language observations from Phase 3 to determine which
 * skill areas appear weak. Returns a prioritised list of skill keys.
 */
export const identifyWeakAreas = (observations: string[]): HomeActivity['targetSkill'][] => {
  const weakAreas: HomeActivity['targetSkill'][] = [];
  const joined = observations.join(' ').toLowerCase();

  // Eye contact weakness signals
  if (joined.includes('below') && joined.includes('eye contact')) {
    weakAreas.push('eyeContact');
  }

  // Response to name weakness signals
  if (joined.includes('delayed') || joined.includes('no clear head-turn')) {
    weakAreas.push('responseToName');
  }

  // Gesture weakness signals
  if (joined.includes('no pointing') || joined.includes('no reaching') || joined.includes('0 distinct')) {
    weakAreas.push('gestures');
  }

  // Vocalization weakness signals
  if (joined.includes('no distinct vocalization') || joined.includes('no vocal')) {
    weakAreas.push('vocalization');
  }

  // If nothing was flagged as weak, default to listening (a universal strengthener)
  if (weakAreas.length === 0) {
    weakAreas.push('listening');
  }

  return weakAreas;
};

/**
 * Select a weekly activity plan for a child.
 * @param childAgeMonths  Age of the child in months
 * @param observations    Plain-language observations from the AI analysis
 */
export const selectWeeklyPlan = (
  childAgeMonths: number,
  observations: string[]
): HomeActivity[] => {
  // 1. Filter to age-appropriate activities
  const ageFiltered = HOME_ACTIVITIES.filter(
    (a) => childAgeMonths >= a.ageMinMonths && childAgeMonths <= a.ageMaxMonths
  );

  // Fallback: if no exact match (e.g. child is 5mo and library starts at 0),
  // widen to the nearest available band
  const pool = ageFiltered.length > 0 ? ageFiltered : HOME_ACTIVITIES.slice(0, 8);

  // 2. Identify weak areas
  const weakAreas = identifyWeakAreas(observations);

  // 3. Prioritise weak-area activities
  const weakPool = pool.filter((a) => weakAreas.includes(a.targetSkill));
  const otherPool = pool.filter((a) => !weakAreas.includes(a.targetSkill));

  const selected: HomeActivity[] = [];

  // Pick from weak pool first
  for (const activity of weakPool) {
    if (selected.length >= TARGET_PLAN_SIZE) break;
    selected.push(activity);
  }

  // Fill remaining slots from other pool for variety
  for (const activity of otherPool) {
    if (selected.length >= TARGET_PLAN_SIZE) break;
    selected.push(activity);
  }

  return selected;
};
