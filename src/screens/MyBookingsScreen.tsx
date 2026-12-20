import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';

import StatusView from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { BookingWithSession } from '@/services/bookingsApi';
import { hasConflict } from '@/utils/hasConflict';

const CHECK_IN_RADIUS = 200;

// Calculate distance between two GPS coordinates using Haversine formula
const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number => {
  const earthRadius = 6371000;

  const toRadians = (degrees: number) =>
    (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(lat2 - lat1);
  const longitudeDifference = toRadians(lng2 - lng1);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

const MyBookingsScreen = () => {
  const {
    bookings,
    loading,
    error,
    refreshBookings,
    cancelBooking,
    cancelLoading,
    checkInBooking,
  } = useBookings();

  const [checkingInId, setCheckingInId] = useState<number | null>(null);

  const handleCancel = (booking: BookingWithSession) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel ${booking.sessions.subject}?`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(booking.id);

              Alert.alert(
                'Booking Cancelled',
                'Your booking has been cancelled.',
              );
            } catch (cancelError) {
              Alert.alert(
                'Cancellation Failed',
                cancelError instanceof Error
                  ? cancelError.message
                  : 'Unable to cancel this booking.',
              );
            }
          },
        },
      ],
    );
  };

  const handleCheckIn = async (booking: BookingWithSession) => {
    try {
      setCheckingInId(booking.id);

      // Request location permission
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Location Permission Required',
          'Please allow TutorHub to access your location to check in.',
        );
        return;
      }

      // Get current GPS location
      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const userLatitude = currentLocation.coords.latitude;
      const userLongitude = currentLocation.coords.longitude;

      const session = booking.sessions;

      // Calculate distance to tutoring session
      const distance = calculateDistance(
        userLatitude,
        userLongitude,
        session.lat,
        session.lng,
      );

      const roundedDistance = Math.round(distance);

      // Check if user is within the 200-meter radius
      if (distance > CHECK_IN_RADIUS) {
        Alert.alert(
          'Too Far Away',
          `You are approximately ${roundedDistance} meters away from the tutoring location.\n\nYou must be within 200 meters to check in.`,
        );
        return;
      }

      // Save check-in to Supabase
      await checkInBooking(booking.id);

      Alert.alert(
        'Check-In Successful',
        `You are ${roundedDistance} meters away from the tutoring location.\n\nYour attendance has been recorded successfully.`,
      );
    } catch (checkInError) {
      Alert.alert(
        'Check-In Failed',
        checkInError instanceof Error
          ? checkInError.message
          : 'Unable to complete check-in. Please try again.',
      );
    } finally {
      setCheckingInId(null);
    }
  };

  const renderBooking = ({
    item,
  }: {
    item: BookingWithSession;
  }) => {
    const session = item.sessions;
    const isCheckingIn = checkingInId === item.id;
    const hasScheduleConflict = hasConflict(
      session,
      bookings,
      item.id,
    );

    return (
      <View style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <View style={styles.subjectContainer}>
            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.category}>
              {session.category}
            </Text>
          </View>

          <View style={styles.badgeContainer}>
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>
                {item.checked_in ? 'Checked In' : 'Booked'}
              </Text>
            </View>

            {hasScheduleConflict && (
              <View style={styles.conflictBadge}>
                <Text style={styles.conflictBadgeText}>
                  Conflict
                </Text>
              </View>
            )}
          </View>
        </View>

        <Text style={styles.tutor}>
          Tutor: {session.tutor}
        </Text>

        <Text style={styles.schedule}>
          {session.day} · {session.start_time} – {session.end_time}
        </Text>

        <Text style={styles.room}>
          Location: {session.room}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.detailLabel}>Student ID</Text>
        <Text style={styles.detailValue}>{item.student_id}</Text>

        <Text style={styles.detailLabel}>Topic to review</Text>
        <Text style={styles.detailValue}>{item.topic}</Text>

        {item.checked_in ? (
          <View style={styles.checkedInContainer}>
            <Text style={styles.checkedInText}>
              ✓ Attendance Confirmed
            </Text>
          </View>
        ) : (
          <Pressable
            style={[
              styles.checkInButton,
              isCheckingIn && styles.disabledButton,
            ]}
            onPress={() => handleCheckIn(item)}
            disabled={isCheckingIn}
          >
            {isCheckingIn ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.checkInButtonText}>
                Check In with GPS
              </Text>
            )}
          </Pressable>
        )}

        <Pressable
          style={[
            styles.cancelButton,
            (cancelLoading || item.checked_in) &&
              styles.disabledButton,
          ]}
          onPress={() => handleCancel(item)}
          disabled={cancelLoading || item.checked_in}
        >
          <Text style={styles.cancelButtonText}>
            Cancel Booking
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>

        <Text style={styles.subtitle}>
          Manage your tutoring sessions.
        </Text>

        <Text style={styles.locationNote}>
          GPS check-in is available within 200 meters of the session location.
        </Text>
      </View>

      {loading && bookings.length === 0 ? (
        <StatusView type="loading" />
      ) : error && bookings.length === 0 ? (
        <StatusView
          type="error"
          message={error}
          onRetry={refreshBookings}
        />
      ) : bookings.length === 0 ? (
        <StatusView
          type="empty"
          message="You have no booked tutoring sessions yet."
        />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBooking}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={async () => {
                await refreshBookings();
              }}
              tintColor="#21166B"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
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

  locationNote: {
    fontSize: 12,
    color: '#21166B',
    marginTop: 10,
    lineHeight: 18,
  },

  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 25,
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  subjectContainer: {
    flex: 1,
    marginRight: 8,
  },

  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  category: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },

  badgeContainer: {
    alignItems: 'flex-end',
    gap: 6,
  },

  conflictBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  conflictBadgeText: {
    color: '#B91C1C',
    fontSize: 11,
    fontWeight: 'bold',
  },

  bookedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  bookedText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: 'bold',
  },

  tutor: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 14,
  },

  schedule: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 5,
  },

  room: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 15,
  },

  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 7,
  },

  detailValue: {
    fontSize: 13,
    color: '#1F2937',
    marginTop: 3,
  },

  checkInButton: {
    marginTop: 18,
    height: 45,
    borderRadius: 9,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkInButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  checkedInContainer: {
    marginTop: 18,
    padding: 12,
    borderRadius: 9,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
  },

  checkedInText: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: 'bold',
  },

  cancelButton: {
    marginTop: 12,
    height: 43,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButtonText: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 13,
  },

  disabledButton: {
    opacity: 0.5,
  },
});

export default MyBookingsScreen;
