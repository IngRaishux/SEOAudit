import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import daisyui from 'daisyui';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      keyframes: {
        dialogOverlayShow: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        dialogContentShow: {
          from: { opacity: '0', transform: 'translate(-50%, -45%) scale(0.95)' },
          to: { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' },
        },
        slideLeftAndFade: {
          from: { opacity: '0', transform: 'translateX(6px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        hide: {
          from: { opacity: '1' },
          to: { opacity: '0' },
        },
      },
      animation: {
        'dialog-overlay-show': 'dialogOverlayShow 150ms cubic-bezier(0.16, 1, 0.3, 1)',
        'dialog-content-show': 'dialogContentShow 150ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-left-and-fade': 'slideLeftAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)',
        hide: 'hide 150ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [
    daisyui,
    plugin(function ({ addBase }) {
      addBase({
        ':root': {
          '--color-base-100': 'oklch(97.788% 0.004 56.375)',
          '--color-base-200': 'oklch(93.982% 0.007 61.449)',
          '--color-base-300': 'oklch(91.586% 0.006 53.44)',
          '--color-base-content': 'oklch(23.574% 0.066 313.189)',
          '--color-primary': 'oklch(90% 0.058 230.902)',
          '--color-primary-content': 'oklch(43% 0.078 188.216)',
          '--color-secondary': 'oklch(89% 0.061 343.231)',
          '--color-secondary-content': 'oklch(0% 0 0)',
          '--color-accent': 'oklch(90% 0.076 70.697)',
          '--color-accent-content': 'oklch(47% 0.157 37.304)',
          '--color-neutral': 'oklch(27% 0.006 286.033)',
          '--color-neutral-content': 'oklch(92% 0.004 286.32)',
          '--color-info': 'oklch(68% 0.169 237.323)',
          '--color-info-content': 'oklch(29% 0.066 243.157)',
          '--color-success': 'oklch(69% 0.17 162.48)',
          '--color-success-content': 'oklch(26% 0.051 172.552)',
          '--color-warning': 'oklch(79% 0.184 86.047)',
          '--color-warning-content': 'oklch(28% 0.066 53.813)',
          '--color-error': 'oklch(64% 0.246 16.439)',
          '--color-error-content': 'oklch(27% 0.105 12.094)',
          '--radius-selector': '1rem',
          '--radius-field': '1rem',
          '--radius-box': '1rem',
          '--size-selector': '0.25rem',
          '--size-field': '0.25rem',
          '--border': '2px',
          '--depth': '1',
          '--noise': '0',
        },
      });
    }),
  ],
  daisyui: {
    themes: [
      'cupcake',
      'light',
      'dark',
      {
        'cupcake-blue': {
          'color-scheme': 'light',
          'base-100': 'oklch(98.5% 0.008 237)',
          'base-200': 'oklch(95.5% 0.022 235)',
          'base-300': 'oklch(90% 0.04 233)',
          'base-content': 'oklch(27% 0.06 252)',
          primary: 'oklch(42% 0.13 245)',
          'primary-content': 'oklch(100% 0 0)',
          secondary: 'oklch(75% 0.183 55.934)',
          'secondary-content': 'oklch(26% 0.079 36.259)',
          accent: 'oklch(74% 0.16 232.661)',
          'accent-content': 'oklch(29% 0.066 243.157)',
          neutral: 'oklch(27% 0.033 256.848)',
          'neutral-content': 'oklch(98% 0.002 247.839)',
          info: 'oklch(78% 0.154 211.53)',
          'info-content': 'oklch(30% 0.056 229.695)',
          success: 'oklch(79% 0.209 151.711)',
          'success-content': 'oklch(26% 0.065 152.934)',
          warning: 'oklch(85% 0.199 91.936)',
          'warning-content': 'oklch(28% 0.066 53.813)',
          error: 'oklch(71% 0.194 13.428)',
          'error-content': 'oklch(27% 0.105 12.094)',
          '--rounded-box': '0.25rem',
          '--rounded-btn': '0.25rem',
          '--rounded-badge': '0.25rem',
          '--border-btn': '1px',
          prefersdark: false,
          default: false,
        },
      },
    ],
    darkTheme: 'dark',
    styled: true,
  },
};

export default config;
