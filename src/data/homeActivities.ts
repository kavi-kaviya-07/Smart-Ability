/**
 * HOME ACTIVITY LIBRARY
 *
 * 20 evidence-based, age-appropriate listening and communication activities
 * organised by age band and target skill area.
 *
 * Age bands:
 *   0-6   months — Early Sensory & Bonding
 *   6-12  months — Pre-verbal Communication
 *   12-18 months — First Words & Gestures
 *   18-24 months — Early Language Expansion
 *   24-36 months — Sentence Building
 *
 * Skill areas (used to match weak signals from Phase 3 observations):
 *   eyeContact, responseToName, gestures, vocalization, listening
 */

export interface HomeActivity {
  id: string;
  title: string;
  description: string;
  /** Minimum age in months (inclusive) */
  ageMinMonths: number;
  /** Maximum age in months (inclusive) */
  ageMaxMonths: number;
  /** Target skill area this activity strengthens */
  targetSkill: 'eyeContact' | 'responseToName' | 'gestures' | 'vocalization' | 'listening';
  /** Duration in minutes */
  durationMinutes: number;
}

export const HOME_ACTIVITIES: HomeActivity[] = [
  // ── 0-6 months: Early Sensory & Bonding ──────────────────────────
  {
    id: 'act_01',
    title: 'Face-to-Face Gaze Play',
    description: 'Hold your baby close (about 30 cm) and make slow, exaggerated facial expressions. Smile, open your mouth wide, and raise your eyebrows. Wait for them to look at your face.',
    ageMinMonths: 0,
    ageMaxMonths: 6,
    targetSkill: 'eyeContact',
    durationMinutes: 5,
  },
  {
    id: 'act_02',
    title: 'Sing-Along Soothing',
    description: 'Sing a soft lullaby or nursery rhyme while gently rocking your baby. Change pitch and volume to see how they react to different sounds.',
    ageMinMonths: 0,
    ageMaxMonths: 6,
    targetSkill: 'listening',
    durationMinutes: 5,
  },
  {
    id: 'act_03',
    title: 'Rattle Tracking',
    description: 'Shake a rattle gently on one side of your baby\'s head, then slowly move it to the other side. Watch if they turn toward the sound.',
    ageMinMonths: 0,
    ageMaxMonths: 6,
    targetSkill: 'responseToName',
    durationMinutes: 5,
  },
  {
    id: 'act_04',
    title: 'Tummy-Time Chat',
    description: 'During tummy time, lie face-to-face with your baby and talk to them in a warm voice. Narrate what you see: "I can see your eyes! There\'s your nose!"',
    ageMinMonths: 0,
    ageMaxMonths: 6,
    targetSkill: 'vocalization',
    durationMinutes: 5,
  },

  // ── 6-12 months: Pre-verbal Communication ────────────────────────
  {
    id: 'act_05',
    title: 'Peekaboo with Sound Cues',
    description: 'Play peekaboo by hiding your face behind a cloth. Say "Where am I?" in an excited voice, then reveal with "Peekaboo!" Wait for giggles or sounds.',
    ageMinMonths: 6,
    ageMaxMonths: 12,
    targetSkill: 'eyeContact',
    durationMinutes: 5,
  },
  {
    id: 'act_06',
    title: 'Name Calling Game',
    description: 'From different spots in the room, call your child\'s name in a cheerful voice. Clap and celebrate when they turn toward you. Do this 3-4 times from different directions.',
    ageMinMonths: 6,
    ageMaxMonths: 12,
    targetSkill: 'responseToName',
    durationMinutes: 5,
  },
  {
    id: 'act_07',
    title: 'Clap and Copy',
    description: 'Clap your hands slowly and see if your child imitates you. Try patting the table, waving bye-bye, or banging two toys together. Celebrate every attempt!',
    ageMinMonths: 6,
    ageMaxMonths: 12,
    targetSkill: 'gestures',
    durationMinutes: 10,
  },
  {
    id: 'act_08',
    title: 'Turn-Taking Babble Play',
    description: 'When your baby babbles (e.g., "ba-ba"), repeat it back to them and wait. This teaches them that communication is a back-and-forth exchange.',
    ageMinMonths: 6,
    ageMaxMonths: 12,
    targetSkill: 'vocalization',
    durationMinutes: 5,
  },

  // ── 12-18 months: First Words & Gestures ─────────────────────────
  {
    id: 'act_09',
    title: 'Name and Point Game',
    description: 'Point to familiar objects (cup, ball, shoe) and name them clearly. Then ask "Where is the ball?" and wait for your child to look at or point to the object.',
    ageMinMonths: 12,
    ageMaxMonths: 18,
    targetSkill: 'gestures',
    durationMinutes: 10,
  },
  {
    id: 'act_10',
    title: 'Sound Safari',
    description: 'Go around the house or garden and point out sounds — a bird singing, water running, a doorbell. Say "Listen! What\'s that?" and wait for a response.',
    ageMinMonths: 12,
    ageMaxMonths: 18,
    targetSkill: 'listening',
    durationMinutes: 10,
  },
  {
    id: 'act_11',
    title: 'Animal Sound Match',
    description: 'Show your child pictures of animals and make the sound: "The cow says moo!" Encourage them to copy the sound. Praise any attempt at vocalization.',
    ageMinMonths: 12,
    ageMaxMonths: 18,
    targetSkill: 'vocalization',
    durationMinutes: 10,
  },
  {
    id: 'act_12',
    title: 'Mirror Play',
    description: 'Sit with your child in front of a mirror. Point to their eyes, nose, and mouth while naming each part. See if they look where you point or touch their own face.',
    ageMinMonths: 12,
    ageMaxMonths: 18,
    targetSkill: 'eyeContact',
    durationMinutes: 5,
  },

  // ── 18-24 months: Early Language Expansion ───────────────────────
  {
    id: 'act_13',
    title: 'Two-Word Expansion',
    description: 'When your child says a single word (e.g., "ball"), expand it: "Big ball!" or "Throw ball!" This models how to build longer sentences naturally.',
    ageMinMonths: 18,
    ageMaxMonths: 24,
    targetSkill: 'vocalization',
    durationMinutes: 10,
  },
  {
    id: 'act_14',
    title: 'Simple Choice Game',
    description: 'Hold out two snacks or toys and ask "Do you want apple or banana?" Wait for them to point, reach, or try to name their choice before giving it.',
    ageMinMonths: 18,
    ageMaxMonths: 24,
    targetSkill: 'gestures',
    durationMinutes: 5,
  },
  {
    id: 'act_15',
    title: 'Follow the Leader',
    description: 'Give simple one-step instructions: "Give me the cup", "Put the block in the box." Celebrate when they follow through. Keep it fun and game-like.',
    ageMinMonths: 18,
    ageMaxMonths: 24,
    targetSkill: 'listening',
    durationMinutes: 10,
  },
  {
    id: 'act_16',
    title: 'Story Time with Sounds',
    description: 'Read a simple picture book and make sound effects — a car goes "vroooom", a dog goes "woof!" Pause and let your child fill in the sound.',
    ageMinMonths: 18,
    ageMaxMonths: 24,
    targetSkill: 'vocalization',
    durationMinutes: 10,
  },

  // ── 24-36 months: Sentence Building ──────────────────────────────
  {
    id: 'act_17',
    title: 'Pretend Phone Call',
    description: 'Use a toy phone to have a pretend conversation. Say "Hello! How are you?" and hand the phone to your child. Let them babble or talk — there are no wrong answers!',
    ageMinMonths: 24,
    ageMaxMonths: 36,
    targetSkill: 'vocalization',
    durationMinutes: 10,
  },
  {
    id: 'act_18',
    title: 'Treasure Hunt with Clues',
    description: 'Hide a toy and give simple verbal clues: "Look under the pillow!" This practices listening comprehension and following multi-step directions.',
    ageMinMonths: 24,
    ageMaxMonths: 36,
    targetSkill: 'listening',
    durationMinutes: 15,
  },
  {
    id: 'act_19',
    title: 'Feelings Face Game',
    description: 'Make happy, sad, surprised, and angry faces and ask "How does this face feel?" Encourage your child to copy the expression and name the feeling.',
    ageMinMonths: 24,
    ageMaxMonths: 36,
    targetSkill: 'eyeContact',
    durationMinutes: 10,
  },
  {
    id: 'act_20',
    title: 'Show and Tell Box',
    description: 'Put a few familiar objects in a box. Let your child pick one and tell you about it — what it is, what colour, what it does. Expand on whatever they say.',
    ageMinMonths: 24,
    ageMaxMonths: 36,
    targetSkill: 'vocalization',
    durationMinutes: 10,
  },
];
