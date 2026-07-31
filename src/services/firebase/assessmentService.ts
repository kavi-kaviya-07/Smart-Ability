import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './config';

export interface AssessmentMetadata {
  activityId: string;
  durationSeconds: number;
  qualityCheckPassed: boolean;
  videoUrl: string;
  createdAt?: any;
}

export const uploadAssessmentVideo = async (
  childId: string,
  assessmentId: string,
  activityId: string,
  localVideoUri: string
): Promise<string> => {
  try {
    // Bypassing Firebase Storage because it requires a Blaze (paid) plan
    // For this demo, we will just return the local device URI directly
    return localVideoUri;
  } catch (error) {
    console.error("Error uploading video: ", error);
    throw error;
  }
};

export const saveAssessmentMetadata = async (
  childId: string,
  assessmentId: string,
  metadata: Omit<AssessmentMetadata, 'createdAt'>
): Promise<void> => {
  try {
    // Save under children/{childId}/assessments/{assessmentId}/activities/{activityId}
    // Alternatively, just save to a subcollection
    const metadataRef = doc(db, `children/${childId}/assessments/${assessmentId}/activities/${metadata.activityId}`);
    
    await setDoc(metadataRef, {
      ...metadata,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error saving assessment metadata: ", error);
    throw error;
  }
};

export const saveAssessmentReport = async (
  childId: string,
  assessmentId: string,
  reportData: any
): Promise<void> => {
  try {
    const reportRef = doc(db, `children/${childId}/assessmentReports/${assessmentId}`);
    await setDoc(reportRef, {
      ...reportData,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error saving assessment report: ", error);
    throw error;
  }
};

/**
 * Save clinician notes to Firestore under the assessment report.
 */
export const saveClinicianNotes = async (
  childId: string,
  assessmentId: string,
  notes: string
): Promise<void> => {
  try {
    const notesRef = doc(db, `children/${childId}/assessmentReports/${assessmentId}`);
    await setDoc(notesRef, { clinicianNotes: notes, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error("Error saving clinician notes: ", error);
    throw error;
  }
};

/**
 * Save home activity completion status.
 * @param completions  Record of activityId → boolean
 */
export const saveHomeActivityCompletion = async (
  childId: string,
  weekId: string,
  completions: Record<string, boolean>
): Promise<void> => {
  try {
    const completionRef = doc(db, `children/${childId}/homeActivityCompletion/${weekId}`);
    await setDoc(completionRef, { completions, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error("Error saving activity completion: ", error);
    throw error;
  }
};

/**
 * Calculate the next reassessment date based on risk category.
 * Low = +6 months, Moderate = +2 months, High = +3 weeks.
 */
export const calculateNextReassessmentDate = (riskCategory: 'Low' | 'Moderate' | 'High'): Date => {
  const date = new Date();
  if (riskCategory === 'Low') {
    date.setMonth(date.getMonth() + 6);
  } else if (riskCategory === 'Moderate') {
    date.setMonth(date.getMonth() + 2);
  } else if (riskCategory === 'High') {
    date.setDate(date.getDate() + 21); // 3 weeks
  }
  return date;
};

/**
 * Save the next reassessment date to the child's document.
 */
export const updateChildReassessmentDate = async (
  childId: string,
  nextReassessmentDate: string
): Promise<void> => {
  try {
    const childRef = doc(db, `children/${childId}`);
    await setDoc(childRef, { nextReassessmentDate, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error("Error updating child reassessment date: ", error);
    throw error;
  }
};
