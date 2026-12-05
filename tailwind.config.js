/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand colors - LIMS Blue Theme
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',  // primary-light
          500: '#3b82f6',  // secondary
          600: '#2563eb',  // primary
          700: '#1d4ed8',  // primary-strong
          800: '#1e40af',  // secondary-strong
          900: '#1e3a8a',  // accent
          950: '#172554',
          primary: '#2563eb',
          'primary-light': '#60a5fa',
          secondary: '#3b82f6',
          'secondary-strong': '#1e40af',
          accent: '#1e3a8a',
          'accent-light': '#2563eb',
        },
        // Surface colors - Clean medical whites with blue tint
        surface: {
          soft: '#eff6ff',
          default: '#ffffff',
          elevated: '#fafafa',
        },
        // Semantic colors - Lighter medical tones
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        info: '#0ea5e9',
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #2563eb, #3b82f6)',
        'gradient-sidebar': 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 52%, #1d4ed8 100%)',
      },
      boxShadow: {
        'brand': '0 0 14px rgba(37, 99, 235, 0.6)',
        'soft': '0 1px 3px rgba(0, 0, 0, 0.05)',
        'md-brand': '0 4px 12px rgba(37, 99, 235, 0.12)',
      },
    },
  },
  plugins: [],
};
