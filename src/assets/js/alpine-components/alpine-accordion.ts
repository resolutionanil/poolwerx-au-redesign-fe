import type { AlpineComponent } from 'alpinejs';

type Config = {
  open?: boolean;
};

type Accordion = AlpineComponent<{
  open: boolean;
  toggle: () => void;
}>;

export function accordion(config: Config = {}) {
  return <Accordion>{
    open: config.open ?? false,
    toggle() {
      this.open = !this.open;
      if (!this.open) {
        requestAnimationFrame(() => {
          document.body.style.transform = 'scale(1)';
          requestAnimationFrame(() => {
            document.body.style.transform = '';
          });
        });
      }
    },
  };
}
