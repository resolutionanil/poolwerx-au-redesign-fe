import type { AlpineComponent } from 'alpinejs';

type HeaderSearch = AlpineComponent<{
  searchTerm: string;
  init: () => void;
  handleSearch: () => void;
  handleKeydown: (event: KeyboardEvent) => void;
}>;

export function headerSearch() {
  return <HeaderSearch>{
    searchTerm: '',

    init() {
      console.log('Header search component initialized');
    },

    handleSearch() {
      if (this.searchTerm.trim()) {
        // Redirect to search page with query parameter
        window.location.href = `/search?q=${encodeURIComponent(this.searchTerm.trim())}`;
      }
    },

    handleKeydown(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.handleSearch();
      }
    },
  };
}
