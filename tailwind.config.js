/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'imperial-red': '#8B1A1A',
        'imperial-red-dark': '#6B1010',
        'imperial-red-light': '#A52020',
        'golden-yellow': '#C17F24',
        'golden-yellow-light': '#D4973A',
        'light-gold': '#F0D060',
        'parchment': '#FDF6E3',
        'porcelain': '#F5F0E8',
        'cream': '#FEFCF5',
        'ink-black': '#1A1A2E',
        'jade-green': '#2E8B57',
      },
      fontFamily: {
        'song': ['STSong', 'SimSun', 'serif'],
        'hei': ['PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'sans-serif'],
      },
      boxShadow: {
        'elegant': '0 4px 24px rgba(26, 26, 46, 0.08), 0 1px 4px rgba(26, 26, 46, 0.04)',
        'elevated': '0 8px 40px rgba(26, 26, 46, 0.12), 0 2px 8px rgba(26, 26, 46, 0.06)',
        'gold-glow': '0 0 20px rgba(193, 127, 36, 0.2)',
        'red-glow': '0 0 20px rgba(139, 26, 26, 0.2)',
        'inner-gold': 'inset 0 1px 2px rgba(193, 127, 36, 0.15)',
      },
      backgroundImage: {
        'gradient-sidebar': 'linear-gradient(175deg, #7A1515 0%, #8B1A1A 35%, #7D1818 65%, #6B1010 100%)',
        'gradient-gold': 'linear-gradient(135deg, #C17F24 0%, #D4973A 100%)',
        'gradient-parchment': 'linear-gradient(135deg, #FDF6E3 0%, #F5F0E8 100%)',
        'gradient-user-bubble': 'linear-gradient(135deg, #C17F24 0%, #A86B1A 100%)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.3s ease-out forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'blink': 'blink 0.9s ease-in-out infinite',
        'pulse-gold': 'pulse-gold 2.5s ease-in-out infinite',
        'slide-in-left': 'slideInLeft 0.28s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
