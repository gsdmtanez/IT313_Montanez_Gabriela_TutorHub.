import { create } from 'zustand';

import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { CategoryFilter } from '@/utils/filterSessions';

type FilterState = {
  searchText: string;
  selectedCategory: CategoryFilter;

  setSearchText: (text: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchText: '',
      selectedCategory: 'All',

      setSearchText: (text) =>
        set({ searchText: text }),

      setCategory: (category) =>
        set({ selectedCategory: category }),

      clearFilters: () =>
        set({
          searchText: '',
          selectedCategory: 'All',
        }),
    }),
    {
      name: 'tutorhub-filter-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        searchText: state.searchText,
        selectedCategory: state.selectedCategory,
      }),
    },
  ),
);
