/** @type {import('tailwind.config.js').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        oat: '#F4EFE6',
        warmwhite: '#FBF9F5',
        charcoal: '#2B2926',
        clay: '#B5654A',
        moss: '#5E6B52',
        softline: '#E3DCCF',
        ink: '#111111',
        grey2: '#6B6B6B',
        grey3: '#9A9A9A',
        hairline: '#E8E8E8',
        inputline: '#D9D9D9',
        greyf: '#F5F5F5',
        plum: '#5B3A7A',
        'plum-tint': '#E9E0F0',
        'plum-sel': '#DCCDE8',
        leaf: '#2E7D59',
        'leaf-tint': '#E3EFE7',
        'leaf-sel': '#CFE4D7',
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: {
        'fade-in': 'fade-in 250ms ease both',
        rise: 'rise 300ms ease both',
      },
    },
  },
  plugins: [],
}
