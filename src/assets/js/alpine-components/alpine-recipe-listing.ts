import type { AlpineComponent } from 'alpinejs';

type Results = {
  items: {}[];
  totalPages?: number;
  totalResults?: number;
};

type RecipeListing = AlpineComponent<{
  searchTerm: string;
  activeFilters: string[];
  page: number;
  limit: number;
  searchResults: Results;
  isLoading: boolean;
  isLoadingMore: boolean;
  searchTimeout: NodeJS.Timeout | null;
  init: () => void;
  performSearch: () => void;
  loadMore: () => void;
  handleKeydown: (event: KeyboardEvent) => void;
  handleSearchInput: () => void;
  applyFilter: (filter: string) => void;
  isFilterActive: (filter: string) => boolean;
  hasMoreResults: () => boolean;
  createAlgoliaFacetFilters: () => string[];
}>;

export function recipeListing() {
  return <RecipeListing>{
    searchTerm: '',
    activeFilters: [],
    page: 0,
    limit: 6,
    searchResults: { items: [] },
    isLoading: true,
    isLoadingMore: false,
    searchTimeout: null,

    init() {
      console.log('Alpine recipe listing component initialized');
      this.$nextTick(() => {
        this.performSearch();
      });
    },

    async performSearch() {
      this.isLoading = true;

      try {
        const filters = this.createAlgoliaFacetFilters();

        const response = await fetch('/api/recipe-listing', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            searchTerm: this.searchTerm,
            page: this.page,
            limit: this.limit,
            filters: filters.join(' AND '),
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success && result.data) {
          this.searchResults = result.data;
        } else {
          this.searchResults = { items: [] };
        }
      } catch (error) {
        console.error('Search error:', error);
        this.searchResults = { items: [] };
      } finally {
        this.isLoading = false;
      }
    },

    async loadMore() {
      if (this.isLoadingMore || !this.hasMoreResults()) return;
      this.isLoadingMore = true;
      try {
        const nextPage = this.page + 1;
        const filters = this.createAlgoliaFacetFilters();

        const response = await fetch('/api/recipe-listing', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            searchTerm: this.searchTerm,
            page: nextPage,
            limit: this.limit,
            filters: filters.join(' AND '),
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
      if (filterIndex > -1) {
        this.activeFilters.splice(filterIndex, 1);
      } else {
        this.activeFilters.push(filter);
      }
      this.page = 0;
      this.performSearch();
    },

    isFilterActive(filter: string) {
      return this.activeFilters.includes(filter);
    },

    createAlgoliaFacetFilters() {
      const filters = [];
      filters.push('type:"recipe"');
      if (this.activeFilters.length > 0) {
        const categoryFilters = this.activeFilters.map((filter) => {
          const filterValue = filter.trim();
          return `categories : "${filterValue}"`;
        });
        filters.push(`(${categoryFilters.join(' OR ')})`);
      }
      return filters;
    },
  };
}
