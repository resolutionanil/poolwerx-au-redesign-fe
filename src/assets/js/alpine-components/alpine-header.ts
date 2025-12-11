import type { AlpineComponent } from 'alpinejs';

type Header = AlpineComponent<{
  isMobileMenuOpen: boolean;

  init: () => void;
  toggleMobileMenuDisplay: () => void;
}>;

export function header() {
  return <Header>{
    isMobileMenuOpen: false,

    init() {
      // Watch for mobile menu changes and dispatch custom event
      this.$watch('isMobileMenuOpen', (value: boolean) => {
        // Handle body overflow
        if (value) {
          document.body.classList.add('overflow-hidden');
        } else {
          document.body.classList.remove('overflow-hidden');
        }

        // Dispatch custom event for other components to listen to
        window.dispatchEvent(
          new CustomEvent('mobile-menu-toggle', {
            detail: { isOpen: value },
          })
        );
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 1170 && this.isMobileMenuOpen) {
          // Custom breakpoint (1170px)
          this.isMobileMenuOpen = false;
          this.$refs.headerPanelWrapper?.style.removeProperty('max-height');
        }
      });
    },

    toggleMobileMenuDisplay() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
    },
  };
}
