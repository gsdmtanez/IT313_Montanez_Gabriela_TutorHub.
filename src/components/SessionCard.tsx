
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';

import { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  onPress: () => void;
};

const SessionCard: React.FC<SessionCardProps> = ({
  session,
  booked,
  onPress,
}) => {
  const schedule = `${session.day} · ${formatTime(
    session.start_time,
  )} – ${formatTime(session.end_time)}`;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.container}>
        {/* Subject initial */}
        <View
          style={[
            styles.circle,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        {/* Session information */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.subject} numberOfLines={1}>
              {session.subject}
            </Text>

            {booked && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Booked</Text>
              </View>
            )}
          </View>

          <Text style={styles.category}>
            {session.category} · {schedule}
          </Text>

          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {session.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

// Convert 24-hour time into 12-hour time
function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  initial: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  content: {
    flex: 1,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },

  subject: {
    flex: 1,
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    marginRight: 6,
  },

  category: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 5,
  },

  description: {
    fontSize: 12,
    lineHeight: 17,
    color: '#4B5563',
  },

  badge: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#92400E'
  },
});

export default React.memo(SessionCard);


