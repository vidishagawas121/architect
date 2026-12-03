/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F3EE',
        charcoal: '#171717',
        ink: '#202020',
        stone: '#77736C',
        terracotta: '#A66B50',
        sand: '#E8E3D9',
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
