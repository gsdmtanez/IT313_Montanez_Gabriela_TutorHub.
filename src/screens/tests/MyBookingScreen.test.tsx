
import React from 'react';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { render } from '@testing-library/react-native';
import MyBookingsScreen from '../MyBookingsScreen';

const mockUseBookings = jest.fn();

jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => mockUseBookings(),
}));

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { High: 4 },
}));

jest.mock('@/components/StatusView', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ message, type }: any) =>
    React.createElement(Text, null, message ?? type);
});

const session = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Alex',
  category: 'Programming',
  description: 'Programming lesson',
  day: 'Mon',
  start_time: '09:00',
  end_time: '10:00',
  room: 'Room 101',
  lat: 8.35,
  lng: 124.81,
  seats: 10,
  color: '#21166B',
};

const booking = {
  id: 1,
  user_id: 'user-123',
  session_id: 1,
  student_id: '1234567890',
  topic: 'Arrays and linked lists',
  checked_in: false,
  created_at: new Date().toISOString(),
  sessions: session,
};

describe('MyBookingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseBookings.mockReturnValue({
      bookings: [booking],
      loading: false,
      error: null,
      refreshBookings: jest.fn(),
      cancelBooking: jest.fn(),
      cancelLoading: false,
      checkInBooking: jest.fn(),
    });
  });

  it('renders the My Bookings heading', async () => {
    const { getByText } = await render(<MyBookingsScreen />);

    expect(getByText('My Bookings')).toBeTruthy();
  });

  it('displays the booked tutoring session', async () => {
    const { getByText } = await render(<MyBookingsScreen />);

    expect(getByText('Data Structures')).toBeTruthy();
    expect(getByText('Alex', { exact: false })).toBeTruthy();
  });

  it('displays student booking information', async () => {
    const { getByText } = await render(<MyBookingsScreen />);

    expect(getByText('1234567890')).toBeTruthy();
    expect(getByText('Arrays and linked lists')).toBeTruthy();
  });

  it('displays the empty state when there are no bookings', async () => {
    mockUseBookings.mockReturnValue({
      bookings: [],
      loading: false,
      error: null,
      refreshBookings: jest.fn(),
      cancelBooking: jest.fn(),
      cancelLoading: false,
      checkInBooking: jest.fn(),
    });

    const { getByText } = await render(<MyBookingsScreen />);

    expect(
      getByText('You have no booked tutoring sessions yet.'),
    ).toBeTruthy();
  });
});
