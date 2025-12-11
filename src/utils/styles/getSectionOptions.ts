import { tv, type VariantProps } from 'tailwind-variants';

export type BackgroundColorOptions = VariantProps<typeof getBackgroundColor>;

export type spacing = VariantProps<typeof getSectionSpacing>;

//* Handle background color
export const getBackgroundColor = tv({
  variants: {
    color: {
      white: 'theme-white',
      dark_purple: 'theme-purple',
      lavender: 'theme-lavender',
      cream: 'theme-cream',
    },
    gradient: {
      from_top: 'from_top',
      from_bottom: 'from_bottom',
    },
  },
  defaultVariants: {
    color: 'white',
  },
});

export const getSectionSpacing = tv({
  variants: {
    topSpacing: {
      xl: 'pt-20 md:pt-40', // section spacings
      lg: 'pt-24',
      md: 'pt-16 md:pt-20',
      comp: 'pt-10 md:pt-16',
      sm: 'pt-10',
      xs: 'pt-8',
      none: 'pt-0',
    },
    bottomSpacing: {
      xl: 'pb-20 md:pb-40', // section spacings
      lg: 'pb-24',
      md: 'pb-16 md:pb-20',
      comp: 'pb-10 md:pb-16',
      sm: 'pb-10',
      xs: 'pb-8',
      none: 'pb-0',
    },
  },
  defaultVariants: {
    topSpacing: 'xl',
    bottomSpacing: 'xl',
  },
});

export const getContainerSize = (container: string) => {
  return container === 'fluid'
    ? 'o-container-fluid'
    : container === 'sm'
      ? 'o-container o-container--sm'
      : container === 'lg'
        ? 'o-container o-container-lg'
        : 'o-container';
};

export const enableBackgroundPattern = (value: string) => {
  return value === 'true' ? true : false;
};
