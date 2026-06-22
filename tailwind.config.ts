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
        'citco-navy': '#1B2A4A',
        'citco-gold': '#C9A84C',
        'citco-white': '#FFFFFF',
        'citco-text': '#333333',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'Open Sans', 'sans-serif'],
      },
      fontSize: {
        body: ['14px', { lineHeight: '1.5' }],
        heading: ['18px', { lineHeight: '1.4' }],
      },
    },
  },
  plugins: [],
};

export default config;
