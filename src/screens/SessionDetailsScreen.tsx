
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useSessions } from '@/hooks/useSessions';

import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';

import { TutorSession } from '@/types/tutoring';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

const SessionDetailsScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const { sessions, loading, error, refreshSessions } = useSessions();
  const session = sessions.find(
    (item) => item.id === route.params.sessionId
  );

  
  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusView
          type="error"
          message="The selected session could not be found."
          onRetry={navigation.goBack}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={styles.back}
          onPress={navigation.goBack}
        >
          ‹ Back to Sessions
        </Text>

        <View
          style={[
            styles.banner,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.category}>
          {session.category} · {session.seats} seats available
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Tutor</Text>
          <Text style={styles.value}>
            {session.tutor}
          </Text>

          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>
            {session.day}, {session.start_time} – {session.end_time}
          </Text>

          <Text style={styles.label}>Location</Text>
          <Text style={styles.value}>
            {session.room}
          </Text>
        </View>

        <PrimaryButton
          title="Book This Session"
          onPress={() =>
            navigation.navigate('BookSession', {
              sessionId: session.id,
            })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  content: {
    padding: 20,
    paddingBottom: 35,
  },

  back: {
    color: '#21166B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 20,
  },

  banner: {
    height: 150,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    fontSize: 65,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subject: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
  },

  category: {
    color: '#6B7280',
    fontSize: 13,
    marginTop: 6,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
    color: '#4B5563',
    marginTop: 18,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginVertical: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  label: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 12,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 5,
  },
});

export default SessionDetailsScreen;
