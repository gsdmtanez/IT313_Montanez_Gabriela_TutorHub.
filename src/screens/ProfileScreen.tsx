
import React, { useEffect, useState } from 'react';

import {
  Alert,
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as ImagePicker from 'expo-image-picker';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '@/context/AuthContext';

const ProfileScreen = () => {
  const { user, signOut } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);

  const fullName =
    user?.user_metadata?.full_name || 'Student';

  const email = user?.email || 'No email available';

  const initial = fullName.charAt(0).toUpperCase();

  const photoStorageKey = user?.id
    ? `tutorhub_profile_photo_${user.id}`
    : null;

  // Load the saved profile photo for the current account
  useEffect(() => {
    let mounted = true;

    const loadPhoto = async () => {
      if (!photoStorageKey) {
        setPhotoUri(null);
        return;
      }

      try {
        const savedPhoto = await AsyncStorage.getItem(
          photoStorageKey,
        );

        if (mounted) {
          setPhotoUri(savedPhoto);
        }
      } catch (error) {
        console.error('Unable to load profile photo:', error);
      }
    };

    loadPhoto();

    return () => {
      mounted = false;
    };
  }, [photoStorageKey]);

  // Save selected photo
  const savePhoto = async (uri: string) => {
    if (!photoStorageKey) return;

    try {
      setPhotoLoading(true);

      await AsyncStorage.setItem(photoStorageKey, uri);

      setPhotoUri(uri);

      Alert.alert(
        'Photo Updated',
        'Your profile photo has been saved successfully.',
      );
    } catch (error) {
      Alert.alert(
        'Save Failed',
        'Unable to save your profile photo.',
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  // Choose photo from gallery
  const openGallery = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to access your photo library.',
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (!result.canceled && result.assets.length > 0) {
        await savePhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Gallery Error',
        'Unable to open your photo library.',
      );
    }
  };

  // Take photo using camera
  const openCamera = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow TutorHub to use your camera.',
        );
        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (!result.canceled && result.assets.length > 0) {
        await savePhoto(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Camera Error',
        'Unable to open your camera.',
      );
    }
  };

  // Show photo selection options
  const handleChangePhoto = () => {
    Alert.alert(
      'Profile Photo',
      'Choose how you want to update your profile photo.',
      [
        {
          text: 'Take Photo',
          onPress: openCamera,
        },
        {
          text: 'Choose from Gallery',
          onPress: openGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
    );
  };

  // Remove saved profile photo
  const handleRemovePhoto = () => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              if (photoStorageKey) {
                await AsyncStorage.removeItem(photoStorageKey);
              }

              setPhotoUri(null);
            } catch (error) {
              Alert.alert(
                'Error',
                'Unable to remove your profile photo.',
              );
            }
          },
        },
      ],
    );
  };

  // Logout
  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of TutorHub?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoggingOut(true);
              await signOut();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to log out.',
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Profile</Text>

        <Text style={styles.subtitle}>
          Manage your TutorHub account.
        </Text>
      </View>

      <View style={styles.profileCard}>
        <Pressable
          onPress={handleChangePhoto}
          disabled={photoLoading}
          style={styles.avatarContainer}
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {initial}
              </Text>
            </View>
          )}

          <View style={styles.cameraIcon}>
            <Text style={styles.cameraIconText}>+</Text>
          </View>
        </Pressable>

        {photoLoading ? (
          <ActivityIndicator
            color="#21166B"
            style={styles.photoLoader}
          />
        ) : (
          <Text style={styles.photoHint}>
            Tap photo to change
          </Text>
        )}

        {photoUri && (
          <Pressable onPress={handleRemovePhoto}>
            <Text style={styles.removePhoto}>
              Remove Photo
            </Text>
          </Pressable>
        )}

        <Text style={styles.name}>
          {fullName}
        </Text>

        <Text style={styles.email}>
          {email}
        </Text>

        <View style={styles.divider} />

        <View style={styles.accountInfo}>
          <Text style={styles.infoLabel}>
            Account Status
          </Text>

          <Text style={styles.infoValue}>
            Signed In
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[
            styles.logoutButton,
            loggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.logoutText}>
              Log Out
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  header: {
    padding: 20,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#21166B',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 5,
  },

  profileCard: {
    margin: 18,
    padding: 25,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  avatarContainer: {
    width: 100,
    height: 100,
    position: 'relative',
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#21166B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#21166B',
  },

  avatarText: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  cameraIcon: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#21166B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  cameraIconText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    lineHeight: 22,
  },

  photoLoader: {
    marginTop: 8,
  },

  photoHint: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 8,
  },

  removePhoto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
    marginTop: 8,
  },

  name: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 15,
  },

  email: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 7,
    textAlign: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    width: '100%',
    marginVertical: 22,
  },

  accountInfo: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  infoLabel: {
    fontSize: 13,
    color: '#6B7280',
  },

  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16A34A',
  },

  actions: {
    marginHorizontal: 18,
    marginTop: 5,
  },

  logoutButton: {
    height: 52,
    backgroundColor: '#DC2626',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  disabledButton: {
    opacity: 0.6,
  },
});

export default ProfileScreen;
