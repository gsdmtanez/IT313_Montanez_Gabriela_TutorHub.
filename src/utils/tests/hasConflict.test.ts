
import { hasConflict } from '../hasConflict';
import { TutorSession } from '@/types/tutoring';
import { BookingWithSession } from '@/services/bookingsApi';
import { describe, it, expect } from '@jest/globals';

const createSession = (
  overrides: Partial<TutorSession> = {},
): TutorSession => ({
  id: 1,
  subject: 'Data Structures',
  tutor: 'John',
  category: 'Programming',
  description: 'Programming session',
  day: 'Mon',
  start_time: '09:00',
  end_time: '10:00',
  room: 'Room 101',
  lat: 8.35,
  lng: 124.81,
  seats: 10,
  color: '#21166B',
  ...overrides,
});

const createBooking = (
  session: TutorSession,
): BookingWithSession => ({
  id: 1,
  user_id: 'user-123',
  session_id: session.id,
  student_id: '1234567890',
  topic: 'Review',
  checked_in: false,
  created_at: new Date().toISOString(),
  sessions: session,
});

describe('hasConflict', () => {
  it('detects overlapping sessions on the same day', () => {
    const existing = createSession();

    const selected = createSession({
      id: 2,
      subject: 'Calculus 1',
      start_time: '09:30',
      end_time: '10:30',
    });

    expect(
      hasConflict(selected, [createBooking(existing)]),
    ).toBe(true);
  });

  it('returns false when sessions are on different days', () => {
    const existing = createSession();

    const selected = createSession({
      id: 2,
      day: 'Tue',
    });

    expect(
      hasConflict(selected, [createBooking(existing)]),
    ).toBe(false);
  });

  it('returns false when sessions do not overlap', () => {
    const existing = createSession();

    const selected = createSession({
      id: 2,
      start_time: '10:00',
      end_time: '11:00',
    });

    expect(
      hasConflict(selected, [createBooking(existing)]),
    ).toBe(false);
  });

  it('ignores the booking with the excluded ID', () => {
    const existing = createSession();

    expect(
      hasConflict(
        existing,
        [createBooking(existing)],
        1,
      ),
    ).toBe(false);
  });
});
