import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { CameraView } from '../../components/CameraView';
import { CountdownTimer } from '../../components/CountdownTimer';
import { AccessibleButton } from '../../components/AccessibleButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { useTranslation } from 'react-i18next';

const MAX_RECORDING_SECONDS = 30;

export const RecordingScreen = ({ route, navigation }: any) => {
  const { childId, activities, currentActivityIndex, activityId } = route.params;
  const [isRecording, setIsRecording] = useState(true);
  const { t } = useTranslation();

  const handleVideoRecorded = (uri: string) => {
    // Navigate to quality check screen once video is ready
    navigation.navigate('QualityCheck', {
      childId,
      activities,
      currentActivityIndex,
      activityId,
      videoUri: uri
    });
  };

  const handleStopRecording = () => {
    setIsRecording(false);
  };

  const handleCountdownFinish = () => {
    if (isRecording) {
      setIsRecording(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView 
          isRecording={isRecording} 
          onVideoRecorded={handleVideoRecorded} 
        />
        
        {/* Overlay UI */}
        <View style={styles.overlay}>
          <View style={styles.topOverlay}>
            <CountdownTimer 
              maxSeconds={MAX_RECORDING_SECONDS} 
              isActive={isRecording}
              onFinish={handleCountdownFinish}
            />
          </View>
          
          <View style={styles.bottomOverlay}>
            <AccessibleButton 
              title={t('activities.stop_early', 'Stop Early')} 
              variant="accent"
              onPress={handleStopRecording} 
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  topOverlay: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  bottomOverlay: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  }
});
