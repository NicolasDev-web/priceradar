import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          // Brand primário
          primary: '#4F46E5',
          'primary-light': '#6366F1',
          'primary-dark': '#3730A3',
          accent: '#8B5CF6',
          'accent-light': '#A78BFA',
          'accent-dark': '#7C3AED',
          // Superfícies dark
          base: '#0B0E17',        // fundo principal
          surface: '#121726',     // cards, painéis
          'surface-2': '#1A2033', // hover, borda elevada
          'surface-3': '#232B42', // hover mais pronunciado
          border: '#2A334D',      // bordas e separadores
          'border-bright': '#3D4A6E', // bordas em foco
          // Texto sobre dark
          text: '#E6E9F2',        // texto principal
          'text-muted': '#8A93AD', // labels secundários
          'text-dim': '#5A6480',  // texto de baixa hierarquia
          // Semânticos de preço
          'price-low': '#34D399',     // abaixo da média
          'price-mid': '#EAB308',     // na média — amarelo
          'price-high': '#F87171',    // acima da média — vermelho suave
          // Acento técnico — cyan frio para dados numéricos
          'data-cyan': '#22D3EE',
          'data-cyan-dim': '#164E63',
          // Legacy
          gray: '#F5F5F5',
          'gray-dark': '#333333',
          'gray-mid': '#888888',
          'gray-border': '#E0E0E0',
        },
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
        data: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        card: '6px',
        panel: '8px',
        sm: '4px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.5), 0 0 0 1px rgba(42,51,77,0.4)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.6), 0 0 0 1px rgba(79,70,229,0.6)',
        'card-green': '0 0 0 1px rgba(52,211,153,0.25), 0 4px 20px rgba(52,211,153,0.05)',
        'card-red': '0 0 0 1px rgba(248,113,113,0.25), 0 4px 20px rgba(248,113,113,0.05)',
        kpi: '0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
        'kpi-hero': '0 4px 24px rgba(79,70,229,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
        glow: '0 0 20px rgba(79,70,229,0.4)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #4F46E5 0%, #6366F1 60%, #8B5CF6 100%)',
        'brand-gradient-subtle': 'linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)',
        'surface-gradient': 'linear-gradient(180deg, #121726 0%, #0E121F 100%)',
        'scanline': 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(79,70,229,0.04) 2px, rgba(79,70,229,0.04) 4px)',
        'dot-grid': 'radial-gradient(circle, rgba(79,70,229,0.25) 1px, transparent 1px)',
      },
      backgroundSize: {
        'dot-grid': '20px 20px',
      },
      animation: {
        'pulse-subtle': 'pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s ease-in-out infinite',
        'blink': 'blink 1.2s step-end infinite',
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-up': 'fadeUp 0.3s ease-out',
        'radar-spin': 'spin 3s linear infinite',
        'drawer-in': 'drawerIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'drawer-out': 'drawerOut 0.18s ease-in forwards',
        'modal-in': 'modalIn 0.2s ease-out',
        'modal-out': 'modalOut 0.15s ease-in forwards',
        'backdrop-in': 'backdropIn 0.2s ease-out',
        'backdrop-out': 'backdropOut 0.15s ease-in forwards',
        'kpi-flash': 'kpiFlash 0.6s ease-out',
      },
      keyframes: {
        scan: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        drawerIn: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        drawerOut: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(100%)' },
        },
        modalIn: {
          from: { opacity: '0', transform: 'scale(0.96) translateY(4px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        modalOut: {
          from: { opacity: '1', transform: 'scale(1) translateY(0)' },
          to: { opacity: '0', transform: 'scale(0.96) translateY(4px)' },
        },
        backdropIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        backdropOut: {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
        kpiFlash: {
          '0%': { boxShadow: '0 0 0 0 rgba(139,92,246,0)' },
          '30%': { boxShadow: '0 0 0 3px rgba(139,92,246,0.35)' },
          '100%': { boxShadow: '0 0 0 0 rgba(139,92,246,0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
