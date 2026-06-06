/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        dashboard: {
          bg: '#070b14',
          surface: '#0f1629',
          card: 'rgba(17, 24, 39, 0.72)',
          border: 'rgba(148, 163, 184, 0.12)',
          accent: '#6366f1',
          'accent-light': '#818cf8',
          cyan: '#22d3ee',
          success: '#34d399',
          danger: '#f87171',
          warning: '#fbbf24',
          muted: '#94a3b8',
        },
      },
      boxShadow: {
        glow: '0 0 40px rgba(99, 102, 241, 0.15)',
        card: '0 4px 24px rgba(0, 0, 0, 0.25)',
        'card-hover': '0 8px 32px rgba(0, 0, 0, 0.35)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
