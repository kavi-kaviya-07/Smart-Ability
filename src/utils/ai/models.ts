export interface ExtractedSignals {
  /** Percentage of sampled frames (0-1) where gaze/face orientation is toward camera */
  eyeContactRatio: number;
  
  /** Estimated time between audio cue and first head-turn (seconds). Null if never happened. */
  responseLatencySeconds: number | null;
  
  /** Number of distinct pointing/reaching gestures detected */
  gestureDetectedCount: number;
  
  /** True if vocal sound was present in response windows */
  vocalizationPresent: boolean;
  
  /** 0-100 score indicating how confident the AI is in these signals (based on video quality) */
  confidenceScore: number;
}

export enum CommunicationMatrixLevel {
  LEVEL_1_PRE_INTENTIONAL = 'Pre-intentional Behavior',
  LEVEL_2_INTENTIONAL = 'Intentional Behavior',
  LEVEL_3_UNCONVENTIONAL = 'Unconventional Communication',
  LEVEL_4_CONVENTIONAL = 'Conventional Communication',
  LEVEL_5_CONCRETE_SYMBOLS = 'Concrete Symbols',
  LEVEL_6_ABSTRACT_SYMBOLS = 'Abstract Symbols',
  LEVEL_7_LANGUAGE = 'Language',
  UNKNOWN = 'Unknown'
}

export interface AssessmentReport {
  childId: string;
  assessmentId: string;
  timestamp: any;
  overallRiskCategory: 'Low' | 'Moderate' | 'High';
  aiConfidenceScore: number;
  communicationMatrixLevel: CommunicationMatrixLevel;
  observations: string[];
}
