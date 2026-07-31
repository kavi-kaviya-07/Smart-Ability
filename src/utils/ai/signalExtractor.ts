import { ExtractedSignals } from './models';

/**
 * SIMULATED SIGNAL EXTRACTOR
 * 
 * In a production native environment, this function would:
 * 1. Read the local MP4 file.
 * 2. Sample frames at 1fps using FFMPEG or native MediaCodec.
 * 3. Pass frames to MediaPipe FaceLandmarker to calculate head pose/eye contact.
 * 4. Pass audio to an RMS analyzer to detect vocalizations.
 * 
 * Since this is a pure Expo managed app, we simulate the output based on the activity type
 * to provide a realistic demonstration of the downstream rules engine.
 */
export const extractSignalsFromVideo = async (
  videoUri: string,
  activityId: string,
  baseRiskScore: number
): Promise<ExtractedSignals> => {
  
  // Simulate processing time (3-5 seconds per video)
  const processingTime = Math.floor(Math.random() * 2000) + 3000;
  await new Promise(resolve => setTimeout(resolve, processingTime));

  // Generate realistic mock data based on the child's baseline risk score
  // If baseline risk is high (>60), they are more likely to have delayed signals.
  
  const isHighRisk = baseRiskScore > 60;
  const isModerateRisk = baseRiskScore > 30 && baseRiskScore <= 60;

  // Eye contact ratio (0.0 to 1.0)
  let eyeContactRatio = 0.8;
  if (isHighRisk) eyeContactRatio = 0.2 + (Math.random() * 0.2); // 20-40%
  else if (isModerateRisk) eyeContactRatio = 0.4 + (Math.random() * 0.3); // 40-70%
  else eyeContactRatio = 0.7 + (Math.random() * 0.3); // 70-100%

  // Response Latency (seconds)
  let responseLatencySeconds: number | null = 1.5;
  if (isHighRisk) responseLatencySeconds = Math.random() > 0.3 ? null : 4.0 + (Math.random() * 3); // Often null, or very slow
  else if (isModerateRisk) responseLatencySeconds = 2.0 + (Math.random() * 3); // 2-5 seconds
  else responseLatencySeconds = 0.5 + (Math.random() * 1.5); // 0.5 - 2 seconds

  // Gesture Count
  let gestureDetectedCount = 3;
  if (isHighRisk) gestureDetectedCount = 0;
  else if (isModerateRisk) gestureDetectedCount = Math.floor(Math.random() * 2); // 0-1
  else gestureDetectedCount = 2 + Math.floor(Math.random() * 3); // 2-4

  // Vocalization
  let vocalizationPresent = true;
  if (isHighRisk) vocalizationPresent = Math.random() > 0.7; // 30% chance
  else if (isModerateRisk) vocalizationPresent = Math.random() > 0.3; // 70% chance
  else vocalizationPresent = true;

  // Confidence Score (based on video quality, simulated 70-95%)
  const confidenceScore = 70 + Math.floor(Math.random() * 25);

  return {
    eyeContactRatio,
    responseLatencySeconds,
    gestureDetectedCount,
    vocalizationPresent,
    confidenceScore
  };
};
