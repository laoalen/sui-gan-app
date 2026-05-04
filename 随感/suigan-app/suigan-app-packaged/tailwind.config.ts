import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: '#09090b',
        surface: 'rgba(255, 255, 255, 0.05)',
        surfaceBorder: 'rgba(255, 255, 255, 0.1)',
        accentPurple: '#a855f7',
        accentBlue: '#3b82f6',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
      animation: {
        'breath': 'breath 4s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.3s ease-out forwards',
        'typewriter': 'typewriter 2s steps(40) forwards',
        'crystallize': 'crystallize 1s ease-in-out forwards',
        'blob-morph': 'blob-morph 4s ease-in-out infinite',
      },
      keyframes: {
        breath: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        glow: {
          '0%': { boxShadow: '0 0 10px rgba(168, 85, 247, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)' },
        },
        slideUp: {
            '0%': { transform: 'translateY(100%)', opacity: '0' },
            '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        crystallize: {
            '0%': { transform: 'scale(1)', filter: 'blur(0)', opacity: '1' },
            '50%': { transform: 'scale(0.8)', filter: 'blur(10px)', opacity: '0.5' },
            '100%': { transform: 'scale(0)', opacity: '0' },
        },
        'blob-morph': {
            '0%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%', transform: 'rotate(0deg)' },
            '50%': { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%', transform: 'rotate(180deg)' },
            '100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%', transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
};
export default config;
