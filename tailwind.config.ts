import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1020',
        panel: '#141a2e',
        accent: '#f5a524',
      },
    },
  },
  plugins: [],
};

export default config;
