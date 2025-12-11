import type { AlpineComponent } from 'alpinejs';

const SORT_OPTIONS = {
  date: 'Date',
  alphabetical: 'Alphabetical order',
} as const;

type SortKey = keyof typeof SORT_OPTIONS;

type SearchResults = {
  items: {
    id: string;
    title: string;
    content: string;
    slug: string;
  }[];
  totalPages?: number;
  totalResults?: number;
  filters?: any[];
};

type Search = AlpineComponent<{
  searchTerm: string;
  sortByOpen: boolean;
  currentSort: SortKey;
  sortOptions: typeof SORT_OPTIONS;
  activeFilters: string[];
  page: number;
  limit: number;
  searchResults: SearchResults;
  isLoading: boolean;
  isLoadingMore: boolean;
  searchTimeout: NodeJS.Timeout | null;
  init: () => void;
  clearSearch: () => void;
  performSearch: () => void;
  loadMore: () => void;
  handleKeydown: (event: KeyboardEvent) => void;
  handleSearchInput: () => void;
  applyFilter: (filter: string) => void;
  isFilterActive: (filter: string) => boolean;
  toggleSortBy: () => void;
  selectSort: (sortKey: SortKey) => void;
  getCurrentSortLabel: () => string;
  hasMoreResults: () => boolean;
  updateURL: () => void;
  createAlgoliaFacetFilters: () => string[];
}>;

export function search() {
  return <Search>{
    searchTerm: '',
    sortByOpen: false,
    currentSort: 'date' as SortKey,
    sortOptions: SORT_OPTIONS,
    activeFilters: [],
    page: 0,
    limit: 10,
    searchResults: { items: [] },
    isLoading: false,
    isLoadingMore: false,
    searchTimeout: null,

    init() {
      console.log('Alpine search component initialized');

      // Get search query from URL parameter
      const searchQuery = this.$el.getAttribute('data-search-query');
      if (searchQuery && searchQuery.trim()) {
        this.searchTerm = decodeURIComponent(searchQuery);
      }

      //set view all as default filter
      this.activeFilters.push('View all');

      // Always perform initial search to avoid flickering
      this.$nextTick(() => {
        this.performSearch();
      });

      this.$nextTick(() => {
        const searchInput = this.$refs.searchInput as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      });
    },

    clearSearch() {
      this.searchTerm = '';
    },

    async performSearch() {
      // if (this.searchTerm === '') return;

      this.updateURL();

      this.isLoading = true;

      try {
        const filters = this.createAlgoliaFacetFilters();
        const response = await fetch('/api/search', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            searchTerm: this.searchTerm,
            page: this.page,
            limit: this.limit,
            filters: filters.join(' AND '),
            sortBy: this.currentSort,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.success && result.data) {
          this.searchResults = result.data;
        } else {
          console.error('Search failed:', result.error);
          this.searchResults = { items: [] };
        }
      } catch (error) {
        console.error('Search error:', error);
        this.searchResults = { items: [] };
      } finally {
        this.isLoading = false;
      }
    },

    updateURL() {
      if (this.searchTerm && this.searchTerm.trim()) {
        const newUrl = new URL(window.location.href);
        const encodedTerm = encodeURIComponent(this.searchTerm.trim()).replace(/\+/g, '%20');
        newUrl.searchParams.set('q', this.searchTerm.trim());
        const baseUrl = newUrl.origin + newUrl.pathname;
        const finalUrl = `${baseUrl}?q=${encodedTerm}`;
        window.history.pushState({}, '', finalUrl);
      } else {
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('q');
        window.history.pushState({}, '', newUrl.toString());
      }
    },

    createAlgoliaFacetFilters() {
      const filters = [];
      const specificTypeFilters = this.activeFilters.filter((filter) => filter && filter.toLowerCase() !== 'view all');

      if (specificTypeFilters.length > 0) {
        const typeFilters = specificTypeFilters
          .map((filter) => {
            const filterValue = filter.trim().toLowerCase();
            return `type:${filterValue}`;
          })
          .join(' OR ');

        if (typeFilters) {
          filters.push(`(${typeFilters})`);
        }
      } else {
        // include all available content types
      }

      return filters;
    },

    async loadMore() {
      if (this.isLoadingMore || !this.hasMoreResults()) return;
      this.isLoadingMore = true;
      try {
        const nextPage = this.page + 1;
        const filters = this.createAlgoliaFacetFilters();

        const response = await fetch('/api/search', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            searchTerm: this.searchTerm,
            activeFilters: this.activeFilters,
            page: nextPage,
            limit: this.limit,
            filters: filters.join(' AND '),
            sortBy: this.currentSort,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.success && result.data && result.data.items.length > 0) {
          this.searchResults.items = [...this.searchResults.items, ...result.data.items];
          this.page = nextPage;
        }
      } catch (error) {
        console.error('Load more error:', error);
      } finally {
        this.isLoadingMore = false;
      }
    },

    hasMoreResults() {
      if (!this.searchResults.totalResults) return false;
      const currentItemsLoaded = (this.page + 1) * this.limit;
      return currentItemsLoaded < this.searchResults.totalResults;
    },

    handleKeydown(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.performSearch();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.clearSearch();
      }
    },

    handleSearchInput() {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }

      if (this.searchTerm === '') {
        this.page = 0;
        this.isLoading = true;
        this.searchTimeout = setTimeout(() => {
          this.performSearch();
        }, 300);
        return;
      }

      if (this.searchTerm.trim() === '' || this.searchTerm.trim().length < 2) {
        return;
      }

      this.isLoading = true;
      this.searchTimeout = setTimeout(() => {
        this.page = 0;
        this.performSearch();
      }, 400);
    },

    applyFilter(filter: string) {
      const filterIndex = this.activeFilters.indexOf(filter);
      const isViewAllFilter = filter.toLowerCase() === 'view all';

      if (filterIndex > -1) {
        // Filter is currently active, so remove it
        this.activeFilters.splice(filterIndex, 1);
        // If no filters remain after removal, default to view all behavior
        if (this.activeFilters.length === 0) {
          this.activeFilters = ['View all'];
        }
      } else {
        // Filter is not active, so add it
        if (isViewAllFilter) {
          // If selecting "View All", clear all other filters
          this.activeFilters = ['View all'];
        } else {
          // If selecting a specific filter, remove "View All" if it exists
          this.activeFilters = this.activeFilters.filter((f) => f.toLowerCase() !== 'view all');
          this.activeFilters.push(filter);
        }
      }
      this.page = 0;
      this.performSearch();
    },

    isFilterActive(filter: string) {
      return this.activeFilters.includes(filter);
    },

    toggleSortBy() {
      this.sortByOpen = !this.sortByOpen;
    },

    selectSort(sortKey: SortKey) {
      this.currentSort = sortKey;
      this.page = 0;
      this.performSearch();
      this.sortByOpen = false;
    },

    getCurrentSortLabel() {
      return this.sortOptions[this.currentSort];
    },
  };
}
