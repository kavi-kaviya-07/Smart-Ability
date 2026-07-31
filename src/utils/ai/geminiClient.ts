import { RiskProfile } from './models';

// Using Gemini REST API directly without adding heavy SDK dependencies
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

export interface GeminiResponse {
  matrixLevel: number;
  developmentalObservations: string[];
  hearingObservations: string[];
  responseLatencyAvg: number;
  confidenceScore: number;
  riskCategory: 'Low' | 'Moderate' | 'High';
}

/**
 * Sends the child's risk profile to Google Gemini to generate a personalized clinical assessment report.
 */
export const generateClinicalReport = async (riskProfile: RiskProfile, ageInMonths: number, language: string = 'en'): Promise<GeminiResponse> => {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('Gemini API key is missing or invalid. Please add EXPO_PUBLIC_GEMINI_API_KEY to your .env file.');
  }

  const prompt = `
  You are an expert Pediatric Speech-Language Pathologist and Audiologist. 
  You are assessing a ${ageInMonths}-month-old child for early communication and hearing delays.
  
  Here are the observations reported by the parents during their guided assessment activities:
  ${JSON.stringify(riskProfile.answers, null, 2)}
  
  Based on these observations, generate a highly clinical but empathetic assessment report.
  CRITICAL: You MUST write the "developmentalObservations" and "hearingObservations" in the following language code: ${language === 'ta' ? 'Tamil (தமிழ்)' : 'English'}.
  
  You MUST return ONLY a raw JSON object (without markdown blocks like \`\`\`json) matching this exact schema:
  {
    "matrixLevel": number (1 to 7, representing the Communication Matrix level: 1=Pre-intentional, 7=Language),
    "developmentalObservations": string[] (3-5 specific insights about their communication behavior, written in ${language === 'ta' ? 'Tamil' : 'English'}),
    "hearingObservations": string[] (2-3 specific insights about their response to sound, written in ${language === 'ta' ? 'Tamil' : 'English'}),
    "responseLatencyAvg": number (estimated response time in seconds based on descriptions, e.g., 2.5),
    "confidenceScore": number (1 to 100, representing your confidence in this assessment),
    "riskCategory": string ("Low", "Moderate", or "High" based on developmental milestones for their age)
  }
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.2, // Keep it clinical and consistent
          responseMimeType: "application/json",
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API Error:', errorData);
      throw new Error(errorData.error?.message || 'Failed to generate report from Gemini');
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Parse the JSON response from Gemini
    const parsedResult = JSON.parse(resultText) as GeminiResponse;
    return parsedResult;

  } catch (error) {
    console.error('Error calling Gemini:', error);
    throw error;
  }
};
