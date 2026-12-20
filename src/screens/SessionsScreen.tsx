
import React, {
  useMemo,
  useState,
  useCallback,
} from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  RefreshControl,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';

import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import SessionCard from '@/components/SessionCard';
import FilterChip from '@/components/FilterChip';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import { AppTabParamList, RootStackParamList } from '@/navigation/types';

import { TutorSession } from '@/types/tutoring';

import {
  filterSessions,
  CategoryFilter,
} from '@/utils/filterSessions';

import { useFilterStore } from '@/store/useFilterStore';

type SessionsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const categories: CategoryFilter[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

const SessionsScreen: React.FC<SessionsScreenProps> = ({
  navigation,
}) => {
  const {
    sessions,
    loading,
    error,
    refreshSessions,
  } = useSessions();

  const { bookings } = useBookings();

  const bookedSessionIds = useMemo(
    () => new Set(bookings.map((booking) => booking.session_id)),
    [bookings],
  );

  const search = useFilterStore(
    (state) => state.searchText,
  );

  const selectedCategory = useFilterStore(
    (state) => state.selectedCategory,
  );

  const setSearchText = useFilterStore(
    (state) => state.setSearchText,
  );

  const setCategory = useFilterStore(
    (state) => state.setCategory,
  );

  const clearFilters = useFilterStore(
    (state) => state.clearFilters,
  );

  const [refreshing, setRefreshing] = useState(false);

  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        search,
        selectedCategory,
      ),
    [sessions, search, selectedCategory],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await refreshSessions();
    } finally {
      setRefreshing(false);
    }
  }, [refreshSessions]);

  const renderSession = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked={bookedSessionIds.has(item.id)}
        onPress={() =>
          navigation.navigate('SessionDetails', {
            sessionId: item.id,
          })
        }
      />
    ),
    [bookedSessionIds, navigation],
  );

  const listHeader = (
    <View style={styles.header}>
      <Text style={styles.title}>TutorHub</Text>

      <Text style={styles.subtitle}>
        Find a peer tutor and improve your skills.
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearchText}
        placeholder="Search subject or tutor"
        placeholderTextColor="#9CA3AF"
        style={styles.searchInput}
        autoCapitalize="none"
        returnKeyType="search"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        {categories.map((category) => (
          <FilterChip
            key={category}
            label={category}
            selected={selectedCategory === category}
            onPress={() => setCategory(category)}
          />
        ))}
      </ScrollView>

      <View style={styles.filterActions}>
        <Text style={styles.count}>
          {filteredSessions.length} sessions available
        </Text>

        <Text
          onPress={clearFilters}
          style={styles.clearButton}
        >
          Clear
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      {error ? (
        <StatusView
          type="error"
          message={error}
          onRetry={refreshSessions}
        />
      ) : loading && sessions.length === 0 ? (
        <StatusView type="loading" />
      ) : (
        <FlatList
          data={filteredSessions}
          renderItem={renderSession}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <StatusView
              type="empty"
              message="No sessions match your search."
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#21166B"
            />
          }
          contentContainerStyle={
            filteredSessions.length === 0
              ? styles.emptyList
              : styles.listContent
          }
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#21166B',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 18,
  },

  searchInput: {
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  filterContainer: {
    paddingVertical: 15,
  },

  filterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  count: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 5,
  },

  clearButton: {
    fontSize: 13,
    fontWeight: '700',
    color: '#21166B',
    padding: 8,
  },

  listContent: {
    paddingBottom: 20,
  },

  emptyList: {
    flexGrow: 1,
  },
});

export default SessionsScreen;
