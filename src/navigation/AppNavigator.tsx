import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../services/firebase/config';
import { TabNavigator } from './TabNavigator';
import { ChildProfileScreen } from '../screens/registration/ChildProfileScreen';
import { QuestionnaireScreen } from '../screens/registration/QuestionnaireScreen';
import { InstructionScreen } from '../screens/assessment/InstructionScreen';
import { RecordingScreen } from '../screens/assessment/RecordingScreen';
import { QualityCheckScreen } from '../screens/assessment/QualityCheckScreen';
import { AnalysisScreen } from '../screens/assessment/AnalysisScreen';
import { ResultsScreen } from '../screens/assessment/ResultsScreen';
import { ParentReportScreen } from '../screens/report/ParentReportScreen';
import { ClinicianReportScreen } from '../screens/report/ClinicianReportScreen';
import { HomeActivityPlanScreen } from '../screens/report/HomeActivityPlanScreen';
import { CentreDetailScreen } from '../screens/care/CentreDetailScreen';
import { AppointmentRequestScreen } from '../screens/care/AppointmentRequestScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { colors } from '../theme/colors';

import { SplashScreen } from '../screens/SplashScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // Add a slight delay for the splash screen feel when logging in
      setTimeout(() => setLoading(false), 500);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{ 
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.textInverse,
        }}
      >
        {!user ? (
          // ── Auth Stack ──────────────────────────────────────────────
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          // ── Main App Stack ──────────────────────────────────────────
          <>
            <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />

            {/* ── Phase 1: Registration ──────────────────────────────── */}
            <Stack.Screen name="ChildProfile" component={ChildProfileScreen} options={{ title: 'Register Child' }} />
            <Stack.Screen name="Questionnaire" component={QuestionnaireScreen} options={{ title: 'Assessment' }} />

            {/* ── Phase 2: Video Assessment ──────────────────────────── */}
            <Stack.Screen name="Instruction" component={InstructionScreen} options={{ title: 'Activity Instructions' }} />
            <Stack.Screen name="Recording" component={RecordingScreen} options={{ headerShown: false }} />
            <Stack.Screen name="QualityCheck" component={QualityCheckScreen} options={{ headerShown: false }} />

            {/* ── Phase 3: Analysis ──────────────────────────────────── */}
            <Stack.Screen name="Analysis" component={AnalysisScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Analysis Report', headerBackVisible: false }} />

            {/* ── Phase 4: Reports & Guidance ────────────────────────── */}
            <Stack.Screen name="ParentReport" component={ParentReportScreen} options={{ title: 'Your Report', headerBackVisible: false }} />
            <Stack.Screen name="ClinicianReport" component={ClinicianReportScreen} options={{ title: 'Clinician Report' }} />
            <Stack.Screen name="HomeActivityPlan" component={HomeActivityPlanScreen} options={{ title: 'Activity Plan' }} />

            {/* ── Phase 5: Care Network ──────────────────────────────── */}
            <Stack.Screen name="CentreDetail" component={CentreDetailScreen} options={{ title: 'Centre Details' }} />
            <Stack.Screen name="AppointmentRequest" component={AppointmentRequestScreen} options={{ title: 'Book Appointment' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
