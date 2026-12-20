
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

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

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

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const [bookingLoading, setBookingLoading] = useState(false);

  const session = sessions.find(
    (item) => item.id === route.params.sessionId,
  );

  const handleBooking = () => {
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

    if (!valid) {
      return;
    }

    setBookingLoading(true);

    // Temporary confirmation only.
    // Actual Supabase booking will be implemented later.

    setBookingLoading(false);

    Alert.alert(
      'Booking Successful',
      `Your booking request for ${session?.subject} has been completed.`,
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ],
    );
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
    marginBottom: 20,
  },

  submitButton: {
    marginTop: 5,
  },

  errorMessage: {
    textAlign: 'center',
    marginTop: 30,
    color: '#DC2626',
  },
});

export default BookSessionScreen;
