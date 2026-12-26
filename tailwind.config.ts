import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        aurelia: {
          gold: '#d4af37',
          purple: '#8b5cf6',
          indigo: '#6366f1',
        },
      },
    },
  },
  plugins: [],
};

export default config;
