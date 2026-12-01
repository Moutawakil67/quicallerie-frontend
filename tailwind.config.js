/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#0f172a',
          secondary: '#1e293b',
          accent: '#ea580c',
          'accent-hover': '#c2410c',
          'accent-light': '#ffedd5',
        },
        surface: {
          DEFAULT: '#f8f9ff',
          dim: '#cbdbf5',
          bright: '#f8f9ff',
          'container-lowest': '#ffffff',
          'container-low': '#eff4ff',
          container: '#e3ebfc',
          'container-high': '#d6e2f8',
          'container-highest': '#cbdbf5',
        },
        btp: {
          danger: '#dc2626',
          'danger-dark': '#991b1b',
          'danger-light': '#fee2e2',
          'danger-border': '#fca5a5',
          success: '#16a34a',
          'success-dark': '#15803d',
          'success-light': '#dcfce7',
          'success-border': '#86efac',
          warning: '#d97706',
          'warning-dark': '#b45309',
          'warning-light': '#fef3c7',
          info: '#2563eb',
          'info-light': '#dbeafe',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
      boxShadow: {
        tactile: '0 2px 0 0 #0f172a',
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
