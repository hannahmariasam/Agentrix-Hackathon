/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7f6',
          100: '#d9ebe8',
          300: '#8ec8c0',
          500: '#3f9089',
          600: '#31716c',
          700: '#285b57',
        },
      },
    },
  },
  plugins: [],
};
