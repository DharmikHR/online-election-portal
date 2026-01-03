// tailwind.config.js

const defaultTheme = require('tailwindcss/defaultTheme'); // <-- ADD THIS LINE

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Ensure this path correctly covers your React components
  ],
  theme: {
    extend: {
      fontFamily: { // <-- ADD THIS BLOCK
        inter: ['Inter', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
}