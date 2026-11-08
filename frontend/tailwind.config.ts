import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#090b0e',
          card: '#11141a',
          surface: '#161a22',
          border: '#212631',
          borderHover: '#333b4d',
          text: '#f3f4f6',
          muted: '#9ca3af',
          dimmed: '#6b7280',
        },
        brand: {
          blue: '#3b82f6',
          violet: '#6366f1',
          terracotta: '#c2410c',
          emerald: '#10b981',
          amber: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
};

export default config;

