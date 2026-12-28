/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'champagne-gold': '#C59B5F',
        'navy-deep': '#0A1F38',
        'navy-muted': '#1E314B',
        primary: '#0A1F38',
        'primary-container': '#1E314B',
        secondary: '#7A5823',
        surface: '#F8F9FB',
        'surface-lowest': '#FFFFFF',
        'surface-low': '#F2F4F6',
        'surface-container': '#EDEEF0',
        'on-surface': '#191C1E',
        'on-surface-variant': '#44474D',
        'outline-variant': '#C4C6CE',
        success: '#006D30',
        'success-container': '#C5FFCA',
        warning: '#9B4500',
        error: '#BA1A1A',
      },
      fontFamily: {
        display: ['"Playfair"', 'Georgia', 'serif'],
        title: ['"Poppins"', 'system-ui', 'sans-serif'],
        body: ['"Poppins"', 'system-ui', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
