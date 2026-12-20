
import React, { useMemo, useState } from 'react';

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

import SessionCard from '../components/SessionCard';
import FilterChip from '../components/FilterChip';
import StatusView from '../components/StatusView';

import { sessions } from '../data/sessions';

import {
  CompositeScreenProps,
} from '@react-navigation/native';

import {
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';

import {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  AppTabParamList,
  RootStackParamList,
} from '../navigation/types';

import {
  Category,
  TutorSession,
} from '../types/tutoring';

import {
  filterSessions,
  CategoryFilter,
} from '../utils/filterSessions';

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
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All');

  const [refreshing, setRefreshing] = useState(false);

  // Filter the sessions using the utility function
  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        search,
        selectedCategory,
      ),
    [search, selectedCategory],
  );

  // Pull-to-refresh for the local starter data
  const handleRefresh = () => {
    setRefreshing(true);

    requestAnimationFrame(() => {
      setRefreshing(false);
    });
  };

  const renderSession = ({
    item,
  }: {
    item: TutorSession;
  }) => (
    <SessionCard
      session={item}
      booked={false}
      onPress={() =>
        navigation.navigate('SessionDetails', {
          sessionId: item.id,
        })
      }
    />
  );

  const listHeader = (
    <View style={styles.header}>
      <Text style={styles.title}>TutorHub</Text>

      <Text style={styles.subtitle}>
        Find a peer tutor and improve your skills.
      </Text>

      {/* Search input */}
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search subject or tutor"
        placeholderTextColor="#9CA3AF"
        style={styles.searchInput}
        autoCapitalize="none"
        returnKeyType="search"
      />

      {/* Category filters */}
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
            onPress={() => setSelectedCategory(category)}
          />
        ))}
      </ScrollView>

      {/* Session count */}
      <Text style={styles.count}>
        {filteredSessions.length} sessions available
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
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

  count: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 5,
  },

  listContent: {
    paddingBottom: 20,
  },

  emptyList: {
    flexGrow: 1,
  },
});

export default SessionsScreen;
