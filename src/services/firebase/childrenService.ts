import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './config';

export interface ChildProfile {
  id?: string;
  parentUid: string;
  name: string;
  dateOfBirth: string; // ISO format string
  gender: string;
  preferredLanguage: string;
  photoUrl?: string;
  createdAt?: any;
}

export interface RiskProfile {
  answers: Record<string, any>;
  baselineRiskScore: number;
  recommendedActivities: string[];
  createdAt?: any;
}

export const createChildProfile = async (
  profileData: Omit<ChildProfile, 'id' | 'photoUrl' | 'createdAt'>,
  localPhotoUri?: string
): Promise<string> => {
  try {
    // Generate a new document reference to get a unique ID
    const childrenRef = collection(db, 'children');
    const newChildRef = doc(childrenRef);
    const childId = newChildRef.id;

    let photoUrl = '';

    // Upload photo to storage if provided
    if (localPhotoUri) {
      // Bypassing Firebase Storage because it requires a Blaze (paid) plan
      // For this demo, we will just save the local device URI directly to Firestore
      photoUrl = localPhotoUri;
    }

    // Save profile to Firestore
    const childProfile: ChildProfile = {
      ...profileData,
      id: childId,
      photoUrl: photoUrl || undefined,
      createdAt: serverTimestamp(),
    };

    await setDoc(newChildRef, childProfile);

    return childId;
  } catch (error) {
    console.error("Error creating child profile: ", error);
    throw error;
  }
};

export const saveRiskProfile = async (
  childId: string,
  riskProfileData: Omit<RiskProfile, 'createdAt'>
): Promise<void> => {
  try {
    const riskProfilesRef = collection(db, `children/${childId}/riskProfiles`);
    const newProfileRef = doc(riskProfilesRef);

    await setDoc(newProfileRef, {
      ...riskProfileData,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error saving risk profile: ", error);
    throw error;
  }
};

import { query, orderBy, limit, getDocs } from 'firebase/firestore';

export const getLatestRiskProfile = async (childId: string): Promise<RiskProfile | null> => {
  try {
    const riskProfilesRef = collection(db, `children/${childId}/riskProfiles`);
    const q = query(riskProfilesRef, orderBy('createdAt', 'desc'), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].data() as RiskProfile;
    }
    return null;
  } catch (error) {
    console.error("Error getting risk profile: ", error);
    return null;
  }
};
