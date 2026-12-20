
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as Notifications from 'expo-notifications';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { hasConflict } from '@/utils/hasConflict';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';

// Display notifications while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

// Convert weekday names into JavaScript weekday numbers
const weekdayNumbers: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

// Calculate the next occurrence of the tutoring session
const getNextSessionDate = (
  day: string,
  startTime: string,
): Date | null => {
  const targetDay = weekdayNumbers[day];

  if (targetDay === undefined) {
    return null;
  }

  const [hours, minutes] = startTime.split(':').map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  const now = new Date();
  const sessionDate = new Date(now);

  let daysUntilSession =
    (targetDay - now.getDay() + 7) % 7;

  sessionDate.setDate(
    now.getDate() + daysUntilSession,
  );

  sessionDate.setHours(hours, minutes, 0, 0);

  // If today's session time has already passed,
  // schedule for the following week.
  if (sessionDate <= now) {
    daysUntilSession += 7;
    sessionDate.setDate(
      now.getDate() + daysUntilSession,
    );
    sessionDate.setHours(hours, minutes, 0, 0);
  }

  return sessionDate;
};

// Schedule a notification 30 minutes before the session
const scheduleSessionReminder = async (
  subject: string,
  day: string,
  startTime: string,
): Promise<'scheduled' | 'tooSoon' | 'denied' | 'unavailable'> => {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(
        'tutorhub-reminders',
        {
          name: 'Tutoring Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
        },
      );
    }

    let permission = await Notifications.getPermissionsAsync();

    if (!permission.granted) {
      permission = await Notifications.requestPermissionsAsync();
    }

    if (!permission.granted) {
      return 'denied';
    }

    const sessionDate = getNextSessionDate(day, startTime);

    if (!sessionDate) {
      return 'unavailable';
    }

    const reminderDate = new Date(
      sessionDate.getTime() - 30 * 60 * 1000,
    );

    // Do not schedule a reminder if the 30-minute
    // reminder time has already passed.
    if (reminderDate <= new Date()) {
      return 'tooSoon';
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'TutorHub Session Reminder',
        body: `Your ${subject} tutoring session starts in 30 minutes. Get ready!`,
        sound: 'default',
        data: {
          subject,
          sessionDate: sessionDate.toISOString(),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        channelId: 'tutorhub-reminders',
      },
    });

    return 'scheduled';
  } catch (notificationError) {
    console.error(
      'Unable to schedule reminder:',
      notificationError,
    );

    return 'unavailable';
  }
};

const BookSessionScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const {
    sessions,
    loading: sessionsLoading,
    error,
    refreshSessions,
  } = useSessions();

  const {
    bookSession,
    bookingLoading,
    bookings,
  } = useBookings();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const session = sessions.find(
    (item) => item.id === route.params.sessionId,
  );

  const hasScheduleConflict = session
    ? hasConflict(session, bookings)
    : false;

  const handleBooking = async () => {
    let valid = true;

    setStudentIdError('');
    setTopicError('');

    if (!/^\d{10}$/.test(studentId)) {
      setStudentIdError(
        'A student ID must contain exactly 10 digits.',
      );
      valid = false;
    }

    if (topic.trim().length < 5) {
      setTopicError(
        'Describe the topic in at least 5 characters.',
      );
      valid = false;
    }

    if (!valid || !session) {
      return;
    }

    try {
      // Save booking to Supabase
      await bookSession({
        session_id: session.id,
        student_id: studentId,
        topic: topic.trim(),
      });

      // Schedule the local reminder after booking succeeds
      const reminderResult = await scheduleSessionReminder(
        session.subject,
        session.day,
        session.start_time,
      );

      let message = `You have successfully booked ${session.subject}.`;

      if (reminderResult === 'scheduled') {
        message +=
          '\n\nA reminder has been scheduled for 30 minutes before your session.';
      } else if (reminderResult === 'denied') {
        message +=
          '\n\nYour booking is confirmed, but notification permission was not granted. You can enable notifications in your device settings.';
      } else if (reminderResult === 'tooSoon') {
        message +=
          '\n\nYour session is less than 30 minutes away, so no reminder was scheduled.';
      } else {
        message +=
          '\n\nYour booking is confirmed, but a reminder could not be scheduled.';
      }

      Alert.alert(
        'Booking Successful',
        message,
        [
          {
            text: 'View My Bookings',
            onPress: () => {
              navigation.navigate('AppTabs', {
                screen: 'MyBookings',
              });
            },
          },
        ],
      );
    } catch (bookingError) {
      Alert.alert(
        'Booking Failed',
        bookingError instanceof Error
          ? bookingError.message
          : 'Unable to complete your booking. Please try again.',
      );
    }
  };

  if (sessionsLoading) {
    return <StatusView type="loading" />;
  }

  if (error || !session) {
    return (
      <StatusView
        type="error"
        message={error ?? 'Session not found.'}
        onRetry={refreshSessions}
      />
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionLabel}>
              BOOKING SESSION
            </Text>

            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.tutor}>
              Tutor: {session.tutor}
            </Text>

            <Text style={styles.schedule}>
              {session.day} · {session.start_time} – {session.end_time}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            Booking Information
          </Text>

          <FormField
            label="Student ID"
            value={studentId}
            onChangeText={(value) => {
              setStudentId(value);
              setStudentIdError('');
            }}
            placeholder="Enter your 10-digit student ID"
            keyboardType="number-pad"
            maxLength={10}
            error={studentIdError}
          />

          <FormField
            label="What do you need help with?"
            value={topic}
            onChangeText={(value) => {
              setTopic(value);
              setTopicError('');
            }}
            placeholder="Describe the topic you need help with..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            error={topicError}
          />

          <Text style={styles.note}>
            Please provide accurate information before submitting.
          </Text>

          {hasScheduleConflict && (
            <View style={styles.conflictWarning}>
              <Text style={styles.conflictWarningTitle}>
                ⚠ Schedule Conflict Detected
              </Text>
              <Text style={styles.conflictWarningText}>
                You already have another tutoring session scheduled
                during this time. Please review your bookings.
              </Text>
            </View>
          )}

          <Text style={styles.reminderNote}>
            A local notification will remind you 30 minutes before your tutoring session.
          </Text>

          <PrimaryButton
            title="Book Session"
            onPress={handleBooking}
            loading={bookingLoading}
            disabled={bookingLoading}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  keyboardContainer: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 35,
  },

  sessionInfo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  sessionLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#21166B',
    letterSpacing: 1,
    marginBottom: 8,
  },

  subject: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  tutor: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 8,
  },

  schedule: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 18,
  },

  note: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 10,
  },

  conflictWarning: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },

  conflictWarningTitle: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  conflictWarningText: {
    color: '#991B1B',
    fontSize: 12,
    lineHeight: 18,
  },

  reminderNote: {
    fontSize: 12,
    color: '#21166B',
    lineHeight: 18,
    marginBottom: 15,
  },

  submitButton: {
    marginTop: 5,
  },
});

export default BookSessionScreen;
