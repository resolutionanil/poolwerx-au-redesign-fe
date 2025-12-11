import { cva } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';

import type { VariantProps } from 'class-variance-authority';
export type HeadingTextProps = VariantProps<typeof headingVariants>;

const headingVariants = cva('leading-[1.1] text-typo-heading', {
  variants: {
    size: {
      '5xl': 'text-[64px] lg:text-[96px] leading-[1.1] font-normal',
      '4xl': 'text-[56px] lg:text-[80px] leading-[1.1] font-normal',
      '3xl': 'text-[48px] lg:text-[72px] leading-[1.1] font-normal',
      '2xl': 'text-[40px] lg:text-[56px] leading-[1.1] font-normal',
      xl: 'text-[32px] lg:text-[40px]',
      lg: 'text-[24px] lg:text-[32px] leading-[1.1] font-normal',
      md: 'text-[20px] lg:text-[24px]',
      basel: 'text-[18px] lg:text-[20px]',
      basesm: 'text-[16px]',
      xs: 'text-[14px]',
      xxs: 'text-[12px]',
    },
    spacing: {
      DEFAULT: 'mb-6 last:mb-0',
      md: 'mb-4',
      sm: 'mb-2.5',
      xs: 'mb-2',
      lg: 'mb-8',
      none: 'mb-0',
    },
  },
  compoundVariants: [],
  defaultVariants: {
    size: '2xl',
    spacing: 'DEFAULT',
  },
});

export const getHeadingClasses = ({ size, spacing }: HeadingTextProps) => {
  return twMerge(
    headingVariants({
      size,
      spacing,
    })
  );
};
