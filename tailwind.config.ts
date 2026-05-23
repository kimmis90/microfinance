import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f7ff',
          100: '#e5edff',
          200: '#c5d4ff',
          300: '#97b2ff',
          400: '#6e86ff',
          500: '#4f63ff',
          600: '#404be6',
          700: '#333bbc',
          800: '#262f8f',
          900: '#1d256e'
        },
        surface: {
          DEFAULT: '#051423',
          muted: '#0c2037',
          subtle: '#162f4f'
        }
      },
      boxShadow: {
        glass: '0 20px 80px rgba(12, 23, 47, 0.18)'
      },
      backgroundImage: {
        'radial-grid': 'radial-gradient(circle at top left, rgba(79,99,255,0.18), transparent 38%), radial-gradient(circle at bottom right, rgba(79,99,255,0.1), transparent 40%)'
      }
    }
  },
  plugins: []
};

export default config;
