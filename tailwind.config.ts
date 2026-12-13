import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F6EFE3',
        paper: '#FFFDF7',
        ink: '#2B211A',
        saffron: '#C08329',
        cocoa: '#7A5236',
        leaf: '#5A6B4F',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        body: ['var(--font-mukta)', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        site: '80rem',
      },
    },
  },
  plugins: [],
};

export default config;
