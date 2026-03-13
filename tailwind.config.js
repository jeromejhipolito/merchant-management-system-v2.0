/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEFAF6',
          100: '#D0F2E8',
          200: '#A4E4D1',
          300: '#6DD0B4',
          400: '#3FB896',
          500: '#4FA968',
          600: '#195C4E',
          700: '#144A3F',
          800: '#0F382F',
          900: '#0A2620',
          950: '#030D0B',
        },
        action: {
          DEFAULT: '#2E7B46',
          hover: '#256B3C',
          light: '#E8F5EC',
        },
        neutral: {
          50: '#F8FAF9',
          100: '#F2F4F3',
          200: '#E6E9E8',
          300: '#D1D5D4',
          400: '#A3A9A7',
          500: '#717876',
          600: '#515755',
          700: '#363B39',
          800: '#1E2422',
          900: '#0A1210',
        },
        surface: {
          ground: '#F2F4F3',
          base: '#FFFFFF',
          raised: '#FAFCFB',
        },
        success: {
          DEFAULT: '#16A34A',
          light: '#DCFCE7',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
        },
        error: {
          DEFAULT: '#EF4444',
          light: '#FEE2E2',
        },
        info: {
          DEFAULT: '#3B82F6',
          light: '#DBEAFE',
        },
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '12px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(25,92,78,0.05)',
        md: '0 4px 12px rgba(25,92,78,0.08)',
        lg: '0 8px 24px rgba(25,92,78,0.12)',
      },
    },
  },
  plugins: [],
}
