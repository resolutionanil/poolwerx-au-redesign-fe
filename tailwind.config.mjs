import tailwindScrollbar from 'tailwind-scrollbar';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      color: {
        purple: {
          DEFAULT: '#712380',
          50: '#f0e9f2',
          100: '#e2d3e5',
          200: '#c6a7cc',
          300: '#a97bb2',
          400: '#8d4f99',
          900: '#44154c',
        },
        cream: '#f2f1e1',
        white: '#ffffff',
        lavender: '#e4c8ff',
        violet: '#a81fdb',
        yellow: '#ff9900',
        peach: '#ffe3d2',
        skyBlue: {
          DEFAULT: '#78CDFF',
          200: '#C9EBFF',
        },
        gold: {
          DEFAULT: '#B59543',
          100: '#E4B861',
          200: '#E1D4B3',
          300: '#DCB76B',
          400: '#FFD47F',
        },
        silver: {
          DEFAULT: '#C8C8C8',
          100: '#DCDCDC',
          900: '#969696',
        },
        grey: {
          DEFAULT: '#272727',
          50: '#F7F7F7',
          100: '#E7E7E7',
          200: '#CFCFCF',
          400: '#9F9F9F',
          600: '#6F6F6F',
          800: '#3F3F3F',
        },
      },

      borderRadius: {
        '5xl': '7rem',
        '6xl': '22.5rem',
      },
      fontFamily: {
        sans: ['National2', 'sans-serif'],
      },
    },
  },
  plugins: [tailwindScrollbar({ nocompatible: true }), require('tailwindcss-animated')],
};
