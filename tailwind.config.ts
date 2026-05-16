import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        surface: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
        },
        copy: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
        },
        cyber: {
          accent: 'var(--accent)',
          hover: 'var(--accent-hover)',
          success: 'var(--success)',
          warning: 'var(--warning)',
          danger: 'var(--danger)',
          border: 'var(--border)',
        },
      },
      borderRadius: {
        token: 'var(--radius)',
        'token-sm': 'var(--radius-sm)',
      },
      boxShadow: {
        dashboard: 'var(--shadow)',
      },
    },
  },
  plugins: [],
} satisfies Config;

