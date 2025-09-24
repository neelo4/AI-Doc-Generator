import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          500: '#6d28d9',
          600: '#5b21b6',
          700: '#4c1d95'
        }
      }
    }
  },
  plugins: [typography]
};

export default config;
