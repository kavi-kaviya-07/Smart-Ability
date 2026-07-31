import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Text, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { FormInput } from '../../components/FormInput';
import { AccessibleButton } from '../../components/AccessibleButton';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { createChildProfile } from '../../services/firebase/childrenService';

export const ChildProfileScreen = ({ navigation }: any) => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('2023-01-01'); // YYYY-MM-DD format for simplicity
  const [gender, setGender] = useState('Male');
  const [language, setLanguage] = useState('Tamil');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleNext = async () => {
    if (!name || !dob) {
      Alert.alert('Error', 'Please fill in the required fields.');
      return;
    }

    setLoading(true);
    try {
      // Using a mock parentUid for now since Auth isn't built yet
      const mockParentUid = 'mock-parent-123';
      
      const childId = await createChildProfile({
        name,
        dateOfBirth: dob,
        gender,
        preferredLanguage: language,
        parentUid: mockParentUid
      }, photoUri || undefined);

      setLoading(false);
      // Pass the childId and dob to the questionnaire screen
      navigation.navigate('Questionnaire', { childId, dob });
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Could not save profile. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.title}>Child Registration</Text>
        
        <View style={styles.photoContainer}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoText}>No Photo</Text>
            </View>
          )}
          <AccessibleButton 
            title="Choose Photo" 
            variant="secondary"
            onPress={pickImage} 
            style={styles.photoButton}
          />
        </View>

        <FormInput 
          label="Child's Name *"
          value={name}
          onChangeText={setName}
          placeholder="Enter name"
        />

        <FormInput 
          label="Date of Birth (YYYY-MM-DD) *"
          value={dob}
          onChangeText={setDob}
          placeholder="e.g. 2023-01-01"
        />

        <FormInput 
          label="Gender"
          value={gender}
          onChangeText={setGender}
          placeholder="Male/Female"
        />

        <FormInput 
          label="Preferred Language"
          value={language}
          onChangeText={setLanguage}
          placeholder="English, Tamil, etc."
        />

        <AccessibleButton 
          title={loading ? "Saving..." : "Next"} 
          onPress={handleNext}
          disabled={loading}
          style={styles.nextButton}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: spacing.sm,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  photoText: {
    color: colors.textSecondary,
  },
  photoButton: {
    marginTop: spacing.sm,
  },
  nextButton: {
    marginTop: spacing.xl,
  }
});
