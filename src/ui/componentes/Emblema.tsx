/**
 * Emblema de la agencia (diseño original para el caso): escudo hexagonal con las siglas
 * AMP en estarcido. Con `trazar`, el contorno se dibuja como una plantilla de pintura.
 */
export function Emblema({ tam = 40, trazar = false, className = '' }: { tam?: number; trazar?: boolean; className?: string }) {
  const anim = trazar ? 'emblema-trazo' : '';
  return (
    <svg width={tam} height={tam * 1.1} viewBox="0 0 100 110" className={className} role="img" aria-label="Emblema de la Agencia Militar Privada">
      <path className={anim} d="M50 4 93 28v54L50 106 7 82V28Z" fill="var(--carbon)" stroke="var(--senal)" strokeWidth="5" strokeLinejoin="miter" pathLength={1} />
      <path className={anim} style={{ animationDelay: trazar ? '180ms' : undefined }} d="M50 15 83 34v42L50 95 17 76V34Z" fill="none" stroke="var(--oliva-claro)" strokeWidth="1.6" pathLength={1} />
      <g className={trazar ? 'emblema-texto' : ''}>
        <text x="50" y="66" textAnchor="middle" fontFamily='"Big Shoulders Stencil Display", sans-serif' fontWeight={800} fontSize="34" fill="var(--hueso)" letterSpacing="1">AMP</text>
        <path d="M30 74h40" stroke="var(--senal)" strokeWidth="2.4" />
        <path d="M38 36h24" stroke="var(--oliva-claro)" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
