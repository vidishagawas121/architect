/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F3F7FC',
        charcoal: '#091526',
        ink: '#0F223D',
        stone: '#526580',
        terracotta: '#2563EB',
        sand: '#E6EEF8',
        cobalt: '#2563EB',
        navy: '#091526',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        serif: ['Cormorant Garamond', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
