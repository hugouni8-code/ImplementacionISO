/** Tokens en src/styles/tokens.css; Tailwind solo los referencia (con canales RGB para las opacidades). */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: { DEFAULT: 'rgb(var(--c-carbon) / <alpha-value>)', 2: 'rgb(var(--c-carbon-2) / <alpha-value>)', 3: 'rgb(var(--c-carbon-3) / <alpha-value>)' },
        linea: { DEFAULT: 'rgb(var(--c-linea) / <alpha-value>)', fuerte: 'rgb(var(--c-linea-fuerte) / <alpha-value>)' },
        oliva: { DEFAULT: 'rgb(var(--c-oliva) / <alpha-value>)', claro: 'rgb(var(--c-oliva-claro) / <alpha-value>)' },
        hueso: { DEFAULT: 'rgb(var(--c-hueso) / <alpha-value>)', 2: 'rgb(var(--c-hueso-2) / <alpha-value>)' },
        tinta: { DEFAULT: 'rgb(var(--c-tinta) / <alpha-value>)', suave: 'rgb(var(--c-tinta-suave) / <alpha-value>)' },
        senal: { DEFAULT: 'rgb(var(--c-senal) / <alpha-value>)', 2: 'rgb(var(--c-senal-2) / <alpha-value>)' },
        papel: { DEFAULT: 'rgb(var(--c-papel) / <alpha-value>)', 2: 'rgb(var(--c-papel-2) / <alpha-value>)' },
        ok: 'rgb(var(--c-ok) / <alpha-value>)', aviso: 'rgb(var(--c-aviso) / <alpha-value>)', alerta: 'rgb(var(--c-alerta) / <alpha-value>)', peligro: 'rgb(var(--c-peligro) / <alpha-value>)',
      },
      fontFamily: {
        estarcido: ['"Big Shoulders Stencil Display"', 'sans-serif'],
        titulo: ['"Big Shoulders Display"', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { DEFAULT: '2px', sm: '1px', md: '3px' },
    },
  },
  plugins: [],
};
