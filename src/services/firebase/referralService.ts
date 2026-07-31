import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';

export interface ReferralData {
  childId: string;
  centreId: string;
  centreName: string;
  preferredDateRange: string;
  noteToCenter: string;
  consentToShareReport: boolean;
  /** Attached only if consent is given */
  assessmentReportData?: any;
  status: 'Requested' | 'Confirmed' | 'Completed';
  createdAt?: any;
  updatedAt?: any;
}

/**
 * Create a new referral request document in Firestore.
 */
export const createReferral = async (
  referralId: string,
  data: Omit<ReferralData, 'createdAt' | 'updatedAt'>
): Promise<void> => {
  try {
    const referralRef = doc(db, `referrals/${referralId}`);
    await setDoc(referralRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error creating referral: ', error);
    throw error;
  }
};

/**
 * Update a referral's status (Requested → Confirmed → Completed).
 */
export const updateReferralStatus = async (
  referralId: string,
  newStatus: ReferralData['status']
): Promise<void> => {
  try {
    const referralRef = doc(db, `referrals/${referralId}`);
    await updateDoc(referralRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating referral status: ', error);
    throw error;
  }
};
