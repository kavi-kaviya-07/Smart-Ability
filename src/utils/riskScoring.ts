export type QuestionnaireAnswers = {
  birthHistory: 'yes' | 'no';
  familyHistory: 'yes' | 'no';
  nicuAdmission: 'yes' | 'no';
  responseToSounds: 'yes' | 'no' | 'unsure';
  babblingAge: 'before_6mo' | '6_12mo' | 'after_12mo' | 'not_yet';
  spokenWords: 'none' | 'few' | 'many';
  eyeContact: 'always' | 'sometimes' | 'rarely';
  parentConcern: 'low' | 'medium' | 'high';
};

/**
 * Calculates a baseline risk score (0-100) based on parent's answers.
 * Higher score indicates higher risk/need for intervention.
 *
 * Scoring Weights:
 * - Birth history (complications/premature): +10
 * - Family history of hearing/speech delay: +15
 * - NICU admission: +15
 * - Poor response to loud sounds ('no'): +15, ('unsure'): +5
 * - Late babbling ('after_12mo'): +10, ('not_yet'): +15
 * - Few/no spoken words ('none'): +15, ('few'): +5
 * - Poor eye contact ('rarely'): +10, ('sometimes'): +5
 * - Parent concern ('high'): +5, ('medium'): +2
 */
export const calculateBaselineRiskScore = (answers: QuestionnaireAnswers): number => {
  let score = 0;

  if (answers.birthHistory === 'yes') score += 10;
  if (answers.familyHistory === 'yes') score += 15;
  if (answers.nicuAdmission === 'yes') score += 15;
  
  if (answers.responseToSounds === 'no') score += 15;
  if (answers.responseToSounds === 'unsure') score += 5;

  if (answers.babblingAge === 'after_12mo') score += 10;
  if (answers.babblingAge === 'not_yet') score += 15;

  if (answers.spokenWords === 'none') score += 15;
  if (answers.spokenWords === 'few') score += 5;

  if (answers.eyeContact === 'rarely') score += 10;
  if (answers.eyeContact === 'sometimes') score += 5;

  if (answers.parentConcern === 'high') score += 5;
  if (answers.parentConcern === 'medium') score += 2;

  // Cap at 100
  return Math.min(score, 100);
};

export const getRecommendedActivities = (
  ageInMonths: number, 
  riskScore: number
): string[] => {
  // Activity pool: 'response_to_name', 'joint_attention', 'gesture_response', 'object_identification'
  const activities = [];

  // Very young infants or high risk for hearing/attention issues
  if (ageInMonths < 12 || riskScore > 50) {
    activities.push('response_to_name');
    activities.push('joint_attention');
  } else {
    // Older infants/toddlers
    activities.push('gesture_response');
    activities.push('object_identification');
  }

  // Ensure we always return exactly 2 activities
  return activities.slice(0, 2);
};

export const calculateAgeInMonths = (dobStr: string): number => {
  const dob = new Date(dobStr);
  const now = new Date();
  
  const yearsDiff = now.getFullYear() - dob.getFullYear();
  const monthsDiff = now.getMonth() - dob.getMonth();
  
  let totalMonths = yearsDiff * 12 + monthsDiff;
  
  // Adjust if day of month hasn't occurred yet this month
  if (now.getDate() < dob.getDate()) {
    totalMonths--;
  }
  
  return Math.max(0, totalMonths);
};
