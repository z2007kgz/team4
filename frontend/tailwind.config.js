/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: 'hsl(240 15% 6%)',
          2: 'hsl(240 15% 8%)',
          3: 'hsl(240 16% 10%)',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 0 40px rgba(124,58,237,0.16), 0 0 70px rgba(59,130,246,0.12)',
        'glass-lg':
          '0 0 0 1px rgba(255,255,255,0.06), 0 30px 80px rgba(0,0,0,0.55)',
      },
      backdropBlur: {
        glass: '18px',
      },
      borderRadius: {
        '3xl': '1.5rem',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px) scale(0.99)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

