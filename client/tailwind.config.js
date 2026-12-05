/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F6F7F9',
        charcoal: '#0D1B2A',
        ink: '#162235',
        stone: '#59677B',
        terracotta: '#1E4E79',
        sand: '#EBEFF4',
        cobalt: '#1E4E79',
        navy: '#0D1B2A',
        chambray: '#8EB4DA',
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
