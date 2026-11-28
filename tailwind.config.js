/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Light & Dark semantic tokens (contrast >= 4.5:1)
        surface: {
          DEFAULT: '#F8FAFC', // Slate-50
          dark: '#020617', // Slate-950
        },
        card: {
          DEFAULT: '#FFFFFF',
          dark: '#0F172A', // Slate-900
        },
        line: {
          DEFAULT: '#E2E8F0', // Slate-200
          dark: '#1E293B', // Slate-800
        },
        primary: {
          DEFAULT: '#059669', // Emerald-600
          dark: '#34D399', // Emerald-400
        },
        ink: {
          DEFAULT: '#0F172A', // Slate-900
          muted: '#64748B', // Slate-500
          dark: '#F8FAFC', // Slate-50
          'dark-muted': '#94A3B8', // Slate-400
        },
      },
    },
  },
  plugins: [],
};
