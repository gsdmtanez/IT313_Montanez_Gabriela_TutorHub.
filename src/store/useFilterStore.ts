
import { create } from 'zustand';
import { CategoryFilter } from '@/utils/filterSessions';

type FilterState = {
  searchText: string;
  selectedCategory: CategoryFilter;
  setSearchText: (text: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  searchText: '',
  selectedCategory: 'All',

  setSearchText: (text) => set({ searchText: text }),

  setCategory: (category) => set({ selectedCategory: category }),

  clearFilters: () =>
    set({
      searchText: '',
      selectedCategory: 'All',
    }),
}));
