import { tv, type VariantProps } from 'tailwind-variants';

export type ButtonVariants = VariantProps<typeof buttonStyles>;

// background color, border color, and text color
export const buttonStyles = tv({
  base: 'group relative flex w-full cursor-pointer items-center justify-center rounded-full font-normal transition duration-300',
  variants: {
    color: {
      purple: 'bg-purple text-white hover:bg-purple-900',
      gold: 'from-gold via-gold-100 to-gold hover:from-gold-300 hover:via-gold-400 hover:to-gold-300 bg-linear-[96deg] from-[22.7%] via-50% to-[77.3%] text-purple-900 hover:from-[4.51%] hover:via-[54.8%] hover:to-[95.49%]',
      silver:
        'from-silver via-grey-100 to-silver hover:from-silver-100 hover:via-grey-50 hover:to-silver-100 bg-linear-[96deg] from-[22.7%] via-50% to-[77.3%] hover:from-[22.7%] hover:via-50% hover:to-[77.3%]',
      white: 'hover:bg-cream text-purple bg-white',
      outline:
        'border-outline-btn text-outline-btn hover:text-outline-btn-hover hover:bg-outline-btn-background-hover hover:text-outline-btn-hover border bg-transparent',
      text: 'text-text-btn w-full self-center rounded-none md:max-w-fit',
    },

    size: {
      lg: 'px-6 py-4 text-base leading-[1.1]',
      sm: 'px-4 py-2 text-sm leading-[1.1]',
    },

    disabled: {
      true: 'bg-grey-100 text-grey-400 cursor-not-allowed',
    },
  },
  compoundVariants: [
    {
      color: 'text',
      size: ['lg', 'sm'],
      disabled: false,
      class: 'p-0',
    },
    {
      color: 'text',
      size: ['lg', 'sm'],
      disabled: true,
      class: 'text-grey-400 cursor-not-allowed bg-transparent p-0',
    },
  ],
  defaultVariants: {
    color: 'purple',
    size: 'lg',
    disabled: false,
  },
});

// used for price spider buttons to override it's default styling
export const importantButtonStyles = tv({
  base: '!group !relative !flex w-full !cursor-pointer !items-center !justify-center !rounded-full !font-normal !transition duration-300',
  variants: {
    color: {
      purple: '!bg-purple !hover:bg-purple-900 !text-white',
      gold: 'from-gold via-gold-100 to-gold hover:from-gold-300 hover:via-gold-400 hover:to-gold-300 bg-linear-[96deg] from-[22.7%] via-50% to-[77.3%] !text-purple-900 hover:from-[4.51%] hover:via-[54.8%] hover:to-[95.49%]',
      silver:
        '!from-silver !via-grey-100 !to-silver hover:!from-silver-100 hover:!via-grey-50 hover:!to-silver-100 !bg-linear-[96deg] !from-[22.7%] !via-50% !to-[77.3%] hover:!from-[22.7%] hover:!via-50% hover:!to-[77.3%]',
      white: 'hover:!bg-cream !text-purple !bg-white',
      outline:
        '!border-outline-btn !text-outline-btn hover:!text-outline-btn-hover hover:!bg-outline-btn-background-hover hover:!text-outline-btn-hover !border !bg-transparent',
      text: '!text-text-btn w-full !self-center !rounded-none md:!max-w-fit',
    },

    size: {
      lg: '!px-6 !py-4 !text-base !leading-[1.1]',
      sm: '!px-4 !py-2 !text-sm !leading-[1.1]',
    },

    disabled: {
      true: '!bg-grey-100 !text-grey-400 !cursor-not-allowed',
    },
  },
  compoundVariants: [
    {
      color: 'text',
      size: ['lg', 'sm'],
      disabled: false,
      class: 'p-0',
    },
    {
      color: 'text',
      size: ['lg', 'sm'],
      disabled: true,
      class: '!text-grey-400 !cursor-not-allowed !bg-transparent p-0',
    },
  ],
  defaultVariants: {
    color: 'purple',
    size: 'lg',
    disabled: false,
  },
});
