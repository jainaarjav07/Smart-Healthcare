/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#0A2540', foreground: '#ffffff' },
        accent: { DEFAULT: '#00C9A7', foreground: '#ffffff' },
        secondary: { DEFAULT: '#7C6FF7', foreground: '#ffffff' },
        background: { DEFAULT: '#F8FAFC', dark: '#0D1117' },
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        muted: { DEFAULT: '#64748B', foreground: '#1E293B' },
        card: { DEFAULT: 'rgba(255,255,255,0.8)', dark: 'rgba(255,255,255,0.05)' },
        border: 'rgba(0,0,0,0.08)'
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      borderRadius: { lg: '16px', md: '12px', sm: '8px' },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.08)',
        glow: '0 0 40px rgba(0,201,167,0.15)',
        'glow-blue': '0 0 40px rgba(10,37,64,0.2)'
      },
      backdropBlur: { xs: '4px' },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'count-up': 'countUp 1s ease-out',
        'pulse-slow': 'pulse 3s infinite'
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        countUp: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } }
      }
    }
  },
  plugins: []
}
