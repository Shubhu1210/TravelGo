/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#E63946',
        'primary-dark': '#c1121f',
        dark: '#1A1A2E',
        'light-grey': '#F8F9FA',
        'mid-grey': '#E9ECEF',
        'text-muted': '#6B7280',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 4px 20px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 30px rgba(0,0,0,0.14)',
        navbar: '0 2px 16px rgba(0,0,0,0.10)',
      },
      backgroundImage: {
        'hero-overlay': 'linear-gradient(to bottom, rgba(26,26,46,0.72) 0%, rgba(26,26,46,0.40) 100%)',
      },
    },
  },
  plugins: [],
};
