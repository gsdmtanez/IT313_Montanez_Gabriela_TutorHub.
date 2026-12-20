
import React from 'react';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { render } from '@testing-library/react-native';
import SessionsScreen from '../SessionsScreen';

jest.mock('@/hooks/useSessions', () => ({
  useSessions: () => ({
    sessions: [
      {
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
      },
    ],
    loading: false,
    error: null,
    refreshSessions: jest.fn(),
  }),
}));

jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({
    bookings: [],
  }),
}));

jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: (selector: (state: any) => any) =>
    selector({
      searchText: '',
      selectedCategory: 'All',
      setSearchText: jest.fn(),
      setCategory: jest.fn(),
      clearFilters: jest.fn(),
    }),
}));

jest.mock('@/components/SessionCard', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ session }: any) =>
    React.createElement(Text, null, session.subject);
});

jest.mock('@/components/FilterChip', () => {
  return () => null;
});

jest.mock('@/components/StatusView', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ message, type }: any) =>
    React.createElement(Text, null, message ?? type);
});

describe('SessionsScreen', () => {
  const navigation = {
    navigate: jest.fn(),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the TutorHub heading', async () => {
    const { getByText } = await render(
      <SessionsScreen navigation={navigation} route={{} as any} />,
    );

    expect(getByText('TutorHub')).toBeTruthy();
  });

  it('displays available tutoring sessions', async () => {
    const { getByText } = await render(
      <SessionsScreen navigation={navigation} route={{} as any} />,
    );

    expect(getByText('Data Structures')).toBeTruthy();
  });

  it('displays the available session count', async () => {
    const { getByText } = await render(
      <SessionsScreen navigation={navigation} route={{} as any} />,
    );

    expect(getByText('1 sessions available')).toBeTruthy();
  });
});
