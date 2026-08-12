/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark gym aesthetic: near-black surfaces + lime accent.
        surface: {
          DEFAULT: '#0c0f0d',
          card: '#141814',
          card2: '#1a1f1a',
          border: '#262d26',
        },
        accent: {
          DEFAULT: '#c8f542',
          dim: '#a8d42f',
          dark: '#8fb51f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
