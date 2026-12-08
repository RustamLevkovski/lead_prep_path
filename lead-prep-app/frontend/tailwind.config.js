/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        bs: {
          navy: '#1A2B49',
          navyDark: '#122038',
          sky: '#00A8E8',
          skyHover: '#0090C8',
          canvas: '#F4F6F9',
          border: '#E2E8F0',
          c0: '#CBD5E1',
          c1: '#E53E3E',
          c2: '#ED8936',
          c3: '#ECC94B',
          c4: '#68D391',
          c5: '#2F855A',
        },
      },
    },
  },
  plugins: [],
};
