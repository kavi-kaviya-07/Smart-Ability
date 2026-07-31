import React, { useRef, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Camera, CameraType, CameraView as ExpoCameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { AccessibleButton } from './AccessibleButton';
import { colors } from '../theme/colors';

interface CameraViewProps {
  onVideoRecorded: (uri: string) => void;
  isRecording: boolean;
}

export const CameraView: React.FC<CameraViewProps> = ({ 
  onVideoRecorded, 
  isRecording 
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const cameraRef = useRef<any>(null);
  const [recordingStarted, setRecordingStarted] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  // Monitor the isRecording and isCameraReady props to start/stop the camera
  React.useEffect(() => {
    if (isRecording && !recordingStarted && isCameraReady && cameraRef.current) {
      startRecording();
    } else if (!isRecording && recordingStarted && cameraRef.current) {
      stopRecording();
    }
  }, [isRecording, recordingStarted, isCameraReady]);

  const startRecording = async () => {
    try {
      setRecordingStarted(true);
      const video = await cameraRef.current.recordAsync({
        maxDuration: 30, // Fallback if countdown fails
      });
      if (video && video.uri) {
        onVideoRecorded(video.uri);
      }
    } catch (error) {
      console.error("Failed to record video:", error);
      setRecordingStarted(false);
    }
  };

  const stopRecording = () => {
    if (cameraRef.current) {
      cameraRef.current.stopRecording();
      setRecordingStarted(false);
    }
  };

  const requestAllPermissions = async () => {
    await requestPermission();
    await requestMicPermission();
  };

  if (!permission || !micPermission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted || !micPermission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.message}>We need camera and microphone permissions to record activities</Text>
        <AccessibleButton onPress={requestAllPermissions} title="Grant Permissions" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ExpoCameraView 
        style={styles.camera} 
        facing="back" 
        ref={cameraRef}
        mode="video"
        onCameraReady={() => setIsCameraReady(true)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
});
