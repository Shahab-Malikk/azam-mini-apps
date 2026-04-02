import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Home Portal — Galaxy Lobby
        portal: {
          bg: '#0B0B1E',
          surface: '#161630',
          accent: '#7C4DFF',
          muted: '#A0A0C0',
        },
        // AzamPesa brand (used only in header)
        azam: {
          teal: '#00A7BC',
        },
        // Spin & Win — Vegas Night
        vegas: {
          bg: '#100020',
          purple: '#6A0DAD',
          'purple-dark': '#1A0A2E',
          gold: '#FFD700',
          orange: '#FF4500',
        },
        // Scratch Card — Gold Rush
        goldrush: {
          bg: '#0A3020',
          gold: '#C8A84B',
          'gold-light': '#E8C86B',
          green: '#1A6B3A',
          stamp: '#CC2200',
        },
        // Quiz / Trivia — The Arena
        arena: {
          bg: '#020B18',
          surface: '#0D2137',
          accent: '#1E5799',
          blue: '#00B4FF',
          correct: '#1A5C2A',
          wrong: '#7A1515',
          timer: '#FF8C00',
          'timer-urgent': '#FF2200',
        },
        // Lucky Draw — Red Carpet
        jackpot: {
          bg: '#1A0000',
          cream: '#FFF8E7',
          red: '#CC0000',
          'red-dark': '#8B0000',
          gold: '#FFD700',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'timer-drain': 'timerDrain linear forwards',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 10px #FFD700' },
          '50%': { boxShadow: '0 0 30px #FFD700, 0 0 60px #FFD700' },
        },
        slideUp: {
          from: { transform: 'translateY(100%)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        timerDrain: {
          from: { width: '100%' },
          to: { width: '0%' },
        },
      },
      backgroundImage: {
        'vegas-gradient': 'radial-gradient(ellipse at top, #3A0070 0%, #100020 70%)',
        'goldrush-gradient': 'radial-gradient(ellipse at top, #1A5030 0%, #0A3020 70%)',
        'arena-gradient': 'radial-gradient(ellipse at top, #0A2040 0%, #020B18 70%)',
        'jackpot-gradient': 'radial-gradient(ellipse at top, #3A0000 0%, #1A0000 70%)',
        'portal-gradient': 'radial-gradient(ellipse at top, #1A1040 0%, #0B0B1E 70%)',
        'gold-card': 'linear-gradient(135deg, #C8A84B 0%, #E8C86B 40%, #C8A84B 60%, #A88030 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
