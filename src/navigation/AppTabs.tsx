
import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AppTabParamList } from '@/navigation/types';

import SessionsScreen from '@/screens/SessionsScreen';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';

import { useBookings } from '@/hooks/useBookings';

const Tab = createBottomTabNavigator<AppTabParamList>();

const AppTabs = () => {
  const { bookings } = useBookings();

  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      initialRouteName="Sessions"
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: '#21166B',
        tabBarInactiveTintColor: '#9CA3AF',

        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 7,
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        tabBarBadge:
          route.name === 'MyBookings' && bookingCount > 0
            ? bookingCount
            : undefined,

        tabBarBadgeStyle: {
          backgroundColor: '#DC2626',
          color: '#FFFFFF',
          fontSize: 10,
        },

        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap =
            'people-outline';

          if (route.name === 'Sessions') {
            iconName = 'people-outline';
          } else if (route.name === 'MyBookings') {
            iconName = 'checkmark-circle-outline';
          } else if (route.name === 'Profile') {
            iconName = 'person-circle-outline';
          }

          return (
            <Ionicons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
      />

      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'Bookings',
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};

export default AppTabs;
