import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';

import AppTabs from '@/navigation/AppTabs';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import SessionDetailsScreen from '@/screens/SessionDetailsScreen';
import BookSessionScreen from '@/screens/BookSessionScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#21166B" />
        <Text style={styles.loadingText}>Loading TutorHub...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      key={user ? 'authenticated' : 'unauthenticated'}
      initialRouteName={user ? 'AppTabs' : 'Login'}
      screenOptions={{
        headerShown: false,
      }}
    >
      {user ? (
        <>
          <Stack.Screen
            name="AppTabs"
            component={AppTabs}
          />

          <Stack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
          />

          <Stack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{
              headerShown: true,
              title: 'Book Session',
              presentation: 'modal',
              headerBackTitle: 'Cancel',
              headerTintColor: '#21166B',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />

          <Stack.Screen
            name="Register"
            component={RegisterScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
});

export default RootNavigator;
