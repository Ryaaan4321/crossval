import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#FAFAF9',
        surface: '#FFFFFF',
        ink: '#14161F',
        muted: '#6B7280',
        border: {
          DEFAULT: '#E4E4E7',
          strong: '#D4D4D8',
        },
        accent: {
          DEFAULT: '#2E2A72',
          hover: '#252163',
          soft: '#EEEDF9',
        },
        draft: {
          DEFAULT: '#B8860B',
          soft: '#FBF3E1',
        },
        finalized: {
          DEFAULT: '#1F7A5C',
          soft: '#E7F4EE',
        },
        danger: {
          DEFAULT: '#B3261E',
          soft: '#FCEBEA',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
      },
      boxShadow: {
        none: 'none',
        sm: '0 1px 2px 0 rgb(20 22 31 / 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;