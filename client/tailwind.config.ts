import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        forest: {
          DEFAULT: '#166534',
          50: '#F0FDF4',
          100: '#DCFCE7',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
        },
        emerald: {
          DEFAULT: '#10B981',
        },
        surface: {
          light: '#F8FAF9',
          dark: '#0B120E',
        },
        ink: {
          light: '#17251D',
          dark: '#E8F0EB',
        },
        borderLight: '#E2E8E5',
      },
    },
  },
  plugins: [],
} satisfies Config;
