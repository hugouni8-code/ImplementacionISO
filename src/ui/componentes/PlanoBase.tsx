import { EDIFICIOS, SUELO, type Edificio } from '../plano';

const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6), K = 6;
const p = (x: number, y: number, z = 0): [number, number] => [(x - y) * C * K, ((x + y) * S - z) * K];
const pts = (l: [number, number][]) => l.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

export type EstadoZona = 'permitido' | 'denegado' | null;

/**
 * Plano isométrico de la base dibujado con geometría propia (SVG): cada edificio es un
 * bloque extruido. En «modulos» se eligen los módulos; en «accesos», los 12 puestos.
 */
export function PlanoBase({ modo, seleccion, alElegir, estadoZona }: {
  modo: 'modulos' | 'accesos';
  seleccion?: string | null;
  alElegir: (e: Edificio) => void;
  estadoZona?: (zonaId: number) => EstadoZona;
}) {
  const orden = [...EDIFICIOS].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  const esquinas = [p(0, 0), p(SUELO.w, 0), p(SUELO.w, SUELO.d), p(0, SUELO.d)];
  const xs = esquinas.map((c) => c[0]);
  const ys = [...esquinas.map((c) => c[1]), ...EDIFICIOS.map((e) => p(e.x, e.y, e.h)[1])];
  const vb = `${Math.min(...xs) - 12} ${Math.min(...ys) - 14} ${Math.max(...xs) - Math.min(...xs) + 24} ${Math.max(...ys) - Math.min(...ys) + 26}`;

  return (
    <svg viewBox={vb} className="h-auto w-full select-none" role="group" aria-label="Plano de la base">
      <defs>
        <pattern id="rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0v6" stroke="var(--peligro)" strokeWidth="1.4" strokeOpacity="0.55" />
        </pattern>
      </defs>
      <polygon points={pts(esquinas)} fill="var(--carbon-2)" stroke="var(--linea-fuerte)" strokeWidth="1.2" strokeDasharray="6 5" />
      {/* Viales */}
      <polyline points={pts([p(0, 52), p(SUELO.w, 52)])} fill="none" stroke="var(--linea)" strokeWidth="9" />
      <polyline points={pts([p(60, 0), p(60, SUELO.d)])} fill="none" stroke="var(--linea)" strokeWidth="9" />
      <polyline points={pts([p(0, 52), p(SUELO.w, 52)])} fill="none" stroke="var(--carbon-3)" strokeWidth="1" strokeDasharray="5 6" />
      <polyline points={pts([p(60, 0), p(60, SUELO.d)])} fill="none" stroke="var(--carbon-3)" strokeWidth="1" strokeDasharray="5 6" />

      {orden.map((e) => {
        const interactivo = modo === 'modulos' ? !!e.modulo : !!e.zonaId;
        const elegido = seleccion === e.id;
        const estado = e.zonaId && estadoZona ? estadoZona(e.zonaId) : null;
        const arriba: [number, number][] = [p(e.x, e.y, e.h), p(e.x + e.w, e.y, e.h), p(e.x + e.w, e.y + e.d, e.h), p(e.x, e.y + e.d, e.h)];
        const izq: [number, number][] = [p(e.x, e.y + e.d), p(e.x + e.w, e.y + e.d), p(e.x + e.w, e.y + e.d, e.h), p(e.x, e.y + e.d, e.h)];
        const der: [number, number][] = [p(e.x + e.w, e.y), p(e.x + e.w, e.y + e.d), p(e.x + e.w, e.y + e.d, e.h), p(e.x + e.w, e.y, e.h)];
        const [tx, ty] = p(e.x + e.w / 2, e.y + e.d / 2, e.h);
        const [ax, ay] = p(e.x + e.w / 2, e.y + e.d);
        const borde = elegido ? 'var(--senal)' : estado === 'permitido' ? 'var(--ok)' : estado === 'denegado' ? 'var(--peligro)' : 'var(--linea-fuerte)';
        return (
          <g key={e.id} className={`edificio ${interactivo ? 'cursor-pointer' : 'opacity-60'} ${elegido ? 'elegido' : ''}`}
            onClick={interactivo ? () => alElegir(e) : undefined}
            onKeyDown={interactivo ? (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alElegir(e); } } : undefined}
            tabIndex={interactivo ? 0 : -1} role={interactivo ? 'button' : undefined}
            aria-label={interactivo ? `${e.nombre}${estado ? ` · ${estado === 'permitido' ? 'puedes entrar' : 'acceso restringido'}` : ''}` : undefined}>
            <polygon points={pts(izq)} fill="#1a1f1a" stroke={borde} strokeWidth="1" />
            <polygon points={pts(der)} fill="#232922" stroke={borde} strokeWidth="1" />
            <polygon className="tejado" points={pts(arriba)} fill={elegido ? 'rgb(var(--c-senal) / 0.22)' : '#2c342b'} stroke={borde} strokeWidth={elegido ? 2 : 1.2} />
            {estado === 'denegado' && <polygon points={pts(arriba)} fill="url(#rayado)" pointerEvents="none" />}
            <text x={tx} y={ty + 3} textAnchor="middle" className="pointer-events-none" fontFamily='"IBM Plex Mono", monospace' fontSize="8.5" fontWeight={500}
              fill={elegido ? 'var(--senal)' : 'var(--hueso)'} letterSpacing="0.5">{e.corto}</text>
            {modo === 'accesos' && e.zonaId && (
              <g pointerEvents="none">
                <circle cx={ax} cy={ay} r={3.2} fill="var(--senal)" className="pulso" />
                <circle cx={ax} cy={ay} r={3.2} fill="var(--senal)" stroke="var(--carbon)" strokeWidth="1" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
