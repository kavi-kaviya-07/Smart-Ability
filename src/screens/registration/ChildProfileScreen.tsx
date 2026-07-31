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
import { auth } from '../../services/firebase/config';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
export const ChildProfileScreen = ({ navigation }: any) => {
  const { t } = useTranslation();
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
      Alert.alert(t('common.error', 'Error'), t('registration.req_fields', 'Please fill in the required fields.'));
      return;
    }

    setLoading(true);
    try {
      // Get the real logged-in user
      const currentUser = auth.currentUser;
      const parentUid = currentUser ? currentUser.uid : 'anonymous-user';
      
      const childId = await createChildProfile({
        name,
        dateOfBirth: dob,
        gender,
        preferredLanguage: language,
        parentUid: parentUid
      }, photoUri || undefined);

      setLoading(false);
      // Pass the childId and dob to the questionnaire screen
      navigation.navigate('Questionnaire', { childId, dob });
    } catch (error) {
      setLoading(false);
      Alert.alert(t('common.error', 'Error'), t('registration.save_error', 'Could not save profile. Please try again.'));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.title}>{t('registration.title', 'Child Registration')}</Text>
        
        <View style={styles.photoContainer}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoText}>{t('registration.no_photo', 'No Photo')}</Text>
            </View>
          )}
          <AccessibleButton 
            title={t('registration.choose_photo', 'Choose Photo')} 
            variant="secondary"
            onPress={pickImage} 
            style={styles.photoButton}
          />
        </View>

        <FormInput 
          label={t('registration.child_name', "Child's Name *")}
          value={name}
          onChangeText={setName}
          placeholder={t('registration.child_name_placeholder', 'Enter name')}
        />

        <FormInput 
          label={t('registration.dob', 'Date of Birth (YYYY-MM-DD) *')}
          value={dob}
          onChangeText={setDob}
          placeholder={t('registration.dob_placeholder', 'e.g. 2023-01-01')}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>{t('registration.gender', 'Gender')}</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={gender}
              onValueChange={(itemValue) => setGender(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label={t('registration.male', 'Male')} value="Male" />
              <Picker.Item label={t('registration.female', 'Female')} value="Female" />
            </Picker>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>{t('registration.language', 'Preferred Language')}</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={language}
              onValueChange={(itemValue) => setLanguage(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label={t('registration.english', 'English')} value="English" />
              <Picker.Item label={t('registration.tamil', 'Tamil')} value="Tamil" />
            </Picker>
          </View>
        </View>

        <AccessibleButton 
          title={loading ? t('common.saving', 'Saving...') : t('common.next', 'Next')} 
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
  pickerContainer: {
    marginBottom: spacing.md,
  },
  pickerLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: typography.weights.medium,
  },
  pickerWrapper: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadiusSm,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  nextButton: {
    marginTop: spacing.xl,
  }
});
