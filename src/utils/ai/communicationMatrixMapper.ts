import { ExtractedSignals, CommunicationMatrixLevel } from './models';

// ==========================================
// RULES ENGINE THRESHOLDS
// These are named, auditable constants used by the engine.
// ==========================================
const MIN_TYPICAL_EYE_CONTACT_RATIO = 0.50; // 50%
const MAX_TYPICAL_RESPONSE_LATENCY_SEC = 2.5; 
const MIN_GESTURE_COUNT_CONVENTIONAL = 1;

export const mapSignalsToCommunicationMatrix = (
  signals: ExtractedSignals
): CommunicationMatrixLevel => {
  const { eyeContactRatio, responseLatencySeconds, gestureDetectedCount, vocalizationPresent } = signals;

  // Level 1: Pre-intentional Behavior
  // Child shows no clear intent, very poor eye contact, no gestures, no clear response to name
  if (eyeContactRatio < 0.2 && gestureDetectedCount === 0 && (responseLatencySeconds === null || responseLatencySeconds > 5)) {
    return CommunicationMatrixLevel.LEVEL_1_PRE_INTENTIONAL;
  }

  // Level 2: Intentional Behavior
  // Child has some intent (maybe looks at you), but no gestures and slow response.
  if (eyeContactRatio >= 0.2 && eyeContactRatio < MIN_TYPICAL_EYE_CONTACT_RATIO && gestureDetectedCount === 0) {
    return CommunicationMatrixLevel.LEVEL_2_INTENTIONAL;
  }

  // Level 3: Unconventional Communication
  // Child uses unconventional means (vocalizations without clear gestures) 
  if (gestureDetectedCount === 0 && vocalizationPresent) {
    return CommunicationMatrixLevel.LEVEL_3_UNCONVENTIONAL;
  }

  // Level 4: Conventional Communication
  // Child uses standard gestures (pointing) and has typical response latency/eye contact
  if (gestureDetectedCount >= MIN_GESTURE_COUNT_CONVENTIONAL && eyeContactRatio >= MIN_TYPICAL_EYE_CONTACT_RATIO) {
    return CommunicationMatrixLevel.LEVEL_4_CONVENTIONAL;
  }

  // If we can't definitively place them, default to Unknown for clinician review
  return CommunicationMatrixLevel.UNKNOWN;
};

export const generateObservations = (signals: ExtractedSignals): string[] => {
  const observations: string[] = [];

  // Eye Contact
  const eyeRatioPercent = Math.round(signals.eyeContactRatio * 100);
  if (signals.eyeContactRatio >= MIN_TYPICAL_EYE_CONTACT_RATIO) {
    observations.push(`Eye contact observed in ${eyeRatioPercent}% of interaction moments (typical range: 50%+).`);
  } else {
    observations.push(`Eye contact observed in only ${eyeRatioPercent}% of interaction moments, which is below the typical 50% threshold.`);
  }

  // Latency
  if (signals.responseLatencySeconds === null) {
    observations.push(`No clear head-turn response detected after audio cue.`);
  } else {
    const latency = signals.responseLatencySeconds.toFixed(1);
    if (signals.responseLatencySeconds <= MAX_TYPICAL_RESPONSE_LATENCY_SEC) {
      observations.push(`Response to name was rapid, taking approximately ${latency} seconds (typical: under 2.5s).`);
    } else {
      observations.push(`Response to name was delayed, taking approximately ${latency} seconds (typical: under 2.5s).`);
    }
  }

  // Gestures
  if (signals.gestureDetectedCount > 0) {
    observations.push(`${signals.gestureDetectedCount} distinct pointing or reaching gestures were detected during joint attention.`);
  } else {
    observations.push(`No pointing or reaching gestures were clearly detected during the activities.`);
  }

  // Vocalization
  if (signals.vocalizationPresent) {
    observations.push(`Vocal sounds were present in the response windows.`);
  } else {
    observations.push(`No distinct vocalizations were detected in response to prompts.`);
  }

  return observations;
};

export const calculateFinalRisk = (
  baselineScore: number, 
  matrixLevel: CommunicationMatrixLevel
): 'Low' | 'Moderate' | 'High' => {
  // Simple heuristic: If matrix level is 1 or 2, automatic high risk.
  // Otherwise, lean on the baseline score.
  if (
    matrixLevel === CommunicationMatrixLevel.LEVEL_1_PRE_INTENTIONAL ||
    matrixLevel === CommunicationMatrixLevel.LEVEL_2_INTENTIONAL
  ) {
    return 'High';
  }
  
  if (baselineScore > 60) return 'High';
  if (baselineScore > 30) return 'Moderate';
  return 'Low';
};
