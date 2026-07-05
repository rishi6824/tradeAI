/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#0a0a0a',
        'brand-card': '#141414',
        'brand-blue': '#38bdf8',
        'brand-blue-glow': 'rgba(56, 189, 248, 0.2)',
        'brand-blue-dark': '#0284c7',
        'brand-text': '#e0e0e0',
        'brand-muted': '#666666',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
