import { doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase/config';
import { CommunicationMatrixLevel } from './ai/models';

/**
 * Seeds Firestore with a complete, realistic demo child profile.
 * - Age: 2.5 years (30 months)
 * - Moderate Risk
 * - Contains realistic questionnaire answers, assessment report, and a referral.
 */
export const seedDemoChild = async (language: string = 'en') => {
  const childId = 'mock_child';
  const assessmentId = 'session-demo';
  const referralId = 'ref_demo';

  try {
    console.log('Seeding demo data...');

    // 1. Child Profile
    const childRef = doc(db, `children/${childId}`);
    const nextReassessmentDate = new Date();
    nextReassessmentDate.setMonth(nextReassessmentDate.getMonth() + 2); // Moderate = +2 months

    await setDoc(childRef, {
      name: 'Aarav',
      dateOfBirth: new Date(new Date().setMonth(new Date().getMonth() - 30)).toISOString(), // 2.5 years old
      gender: 'Male',
      preferredLanguage: 'Tamil',
      nextReassessmentDate: nextReassessmentDate.toISOString(),
      questionnaire: {
        birthHistory: 'no',
        familyHistory: 'yes',
        nicuAdmission: 'no',
        responseToLoudSounds: 'yes',
        babblingAge: '6-12mo',
        currentWords: 'few',
        eyeContact: 'sometimes',
        parentConcern: 'medium',
        baselineScore: 45 // Moderate baseline
      },
      updatedAt: new Date().toISOString()
    });

    // 2. Assessment Report (Moderate Risk)
    const reportRef = doc(db, `children/${childId}/assessmentReports/${assessmentId}`);
    await setDoc(reportRef, {
      childId,
      assessmentId,
      timestamp: new Date().toISOString(),
      overallRiskCategory: 'Moderate',
      aiConfidenceScore: 88,
      communicationMatrixLevel: CommunicationMatrixLevel.LEVEL_3_UNCONVENTIONAL,
      observations: language === 'ta' ? [
        'தொடர்புகளின் போது சீரற்ற கண் தொடர்பு காணப்பட்டது (40% நேரம்).',
        'பின்னால் இருந்து அழைக்கப்பட்டால் பெயருக்கு பதிலளிக்க தாமதமானது (சராசரி 3.2வி).',
        'பொருட்களைக் கோருவதற்கு சைகைகளைப் பயன்படுத்தினார், ஆனால் சுட்டிக்காட்டவில்லை.',
        'சைகைகளுடன் இணைக்கப்பட்ட குறைந்த குரல் ஒலிகள்.'
      ] : [
        'Inconsistent eye contact observed during interactions (40% of the time).',
        'Delayed response to name when called from behind (average 3.2s).',
        'Used reaching gestures to request items, but did not point.',
        'Limited vocalizations paired with gestures.'
      ],
      createdAt: new Date().toISOString()
    });

    // 3. Referral (Vizhuthugal NGO)
    const referralRef = doc(db, `referrals/${referralId}`);
    await setDoc(referralRef, {
      childId,
      centreId: 'c10', // Vizhuthugal ID from careNetworkDirectory
      centreName: 'Vizhuthugal Integrated Service Center',
      preferredDateRange: 'Next week, mornings',
      noteToCenter: 'Referred for moderate communication delays observed in screening.',
      consentToShareReport: true,
      assessmentReportData: {
        assessmentId,
        risk: 'Moderate',
        level: CommunicationMatrixLevel.LEVEL_3_UNCONVENTIONAL
      },
      status: 'Requested',
      createdAt: new Date().toISOString()
    });

    console.log('Demo data seeded successfully!');
    return true;
  } catch (error) {
    console.error('Error seeding demo data:', error);
    return false;
  }
};
