import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand colors (static)
        ocean: 'rgb(var(--color-ocean) / <alpha-value>)',
        turquoise: 'rgb(var(--color-turquoise) / <alpha-value>)',
        island: 'rgb(var(--color-island) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        
        // Semantic tokens (theme-aware)
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        card: 'rgb(var(--color-card) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
        text: 'rgb(var(--color-text) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        hover: 'rgb(var(--color-hover) / <alpha-value>)',
        
        // Legacy aliases for backward compatibility
        ink: 'rgb(var(--color-text) / <alpha-value>)',
        cloud: 'rgb(var(--color-bg) / <alpha-value>)',
        night: 'rgb(var(--color-bg) / <alpha-value>)',
      },
      backgroundImage: {
        'gradient-nusa': 'linear-gradient(135deg, rgb(var(--color-ocean)) 0%, rgb(var(--color-turquoise)) 50%, rgb(var(--color-island)) 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
