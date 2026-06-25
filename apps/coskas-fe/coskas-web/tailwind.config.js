/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        coskas: {
          green:   '#00882a',  // vert logo COSKAS
          darker:  '#006d22',  // vert foncé pour hover/actif
          dark:    '#111111',  // noir charte graphique logo
          bg:      '#f7f8fa',  // fond gris perle — cartes flottent dessus
          light:   '#f0faf4',  // vert très pâle — survols light
          pale:    '#e6f4ea',  // vert pâle — badges
          muted:   '#6b7280',  // texte secondaire
          border:  '#e5e7eb',  // bordures claires
          nav:     '#ffffff',  // sidebar blanc — contraste avec fond gris du contenu
        },
      },
      fontFamily: {
        display: ['Unna', 'Georgia', 'serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,.07), 0 1px 2px -1px rgba(0,0,0,.05)',
        'green': '0 4px 12px 0 rgba(0,136,42,.20)',
      },
      animation: {
        'fade-in':  'fadeIn 0.25s ease-out both',
        'slide-in': 'slideIn 0.25s ease-out both',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateX(-10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
