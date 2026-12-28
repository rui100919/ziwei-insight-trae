import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx,mdx}',
    './components/**/*.{ts,tsx,mdx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#f8f4ed',
        'paper-deep': '#f2eadf',
        ink: '#242820',
        'ink-soft': '#484b41',
        'ink-muted': '#625e54',
        gold: '#963c32',
        'gold-soft': '#85372d',
        'gold-pale': '#755238',
        plum: '#9E3B2B',
        line: '#dacdbf',
        'line-strong': '#b7a694',
      },
      fontFamily: {
        serif: [
          '"Songti SC"',
          '"STSong"',
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          'Georgia',
          'serif',
        ],
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
