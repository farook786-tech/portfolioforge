/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#060608",
        surface: {
          1: "#0E0E12",
          2: "#16161C",
          3: "#1E1E26",
        },
        border: "#28283A",
        primary: {
          DEFAULT: "#FF6B35",
          light: "#FF8F5E",
          dark: "#E55A25",
        },
        secondary: {
          DEFAULT: "#8B5CF6",
          light: "#A78BFA",
          dark: "#7C3AED",
        },
        accent: {
          orange: "#FF6B35",
          purple: "#8B5CF6",
          rose: "#F43F5E",
          emerald: "#10B981",
          cyan: "#06B6D4",
          amber: "#FBBF24",
        },
        text: {
          main: "#F0F0F4",
          muted: "#6E6E82",
          dim: "#4A4A5A",
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      animation: {
        'orb-float': 'orbFloat 25s ease-in-out infinite',
        'orb-float-reverse': 'orbFloat 30s ease-in-out infinite reverse',
        'spin-slow': 'spin 12s linear infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        orbFloat: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(40px, -30px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 35px) scale(0.95)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}
