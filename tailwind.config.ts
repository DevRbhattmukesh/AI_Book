import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fdedd3',
          200: '#f9d7a5',
          300: '#f5bb6d',
          400: '#f09733',
          500: '#ed7b0e',
          600: '#de6109',
          700: '#b8490a',
          800: '#933a10',
          900: '#773110',
        },
        accent: {
          50: '#eef7ff',
          100: '#d8ecff',
          200: '#b9deff',
          300: '#89cbff',
          400: '#51aeff',
          500: '#298bff',
          600: '#1069f5',
          700: '#0a54e1',
          800: '#0f44b6',
          900: '#133c8f',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
