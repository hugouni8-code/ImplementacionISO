import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import type { Empleado } from '../../dominio';
import { ROL, iniciales } from '../etiquetas';

/** Código QR real de la tarjeta (RF-05): codifica el código de tarjeta del empleado. */
export function QR({ texto, tam = 64, color = 'var(--hueso)' }: { texto: string; tam?: number; color?: string }) {
  const d = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    const n = qr.getModuleCount();
    let p = '';
    for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) p += `M${c} ${f}h1v1h-1z`;
    return { p, n };
  }, [texto]);
  return (
    <svg width={tam} height={tam} viewBox={`-1 -1 ${d.n + 2} ${d.n + 2}`} shapeRendering="crispEdges" aria-label={`QR ${texto}`}>
      <path d={d.p} fill={color} />
    </svg>
  );
}

/** Galones: un trazo por nivel de rango (Civil no lleva). */
export function Galones({ nivel, className = '' }: { nivel: number; className?: string }) {
  if (nivel === 0) return <span className={`font-mono text-[0.7rem] text-hueso-2 ${className}`}>CIV</span>;
  return (
    <svg width={18} height={6 + nivel * 4} viewBox={`0 0 18 ${6 + nivel * 4}`} className={className} aria-hidden="true">
      {Array.from({ length: nivel }, (_, i) => (
        <path key={i} d={`M2 ${4 + i * 4} 9 ${8 + i * 4} 16 ${4 + i * 4}`} fill="none" stroke="var(--aviso)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function Avatar({ nombre, tam = 36, tono = 'oliva' }: { nombre: string; tam?: number; tono?: 'oliva' | 'senal' }) {
  return (
    <span className={`inline-grid place-items-center shrink-0 rounded font-titulo font-extrabold uppercase ${tono === 'senal' ? 'bg-senal text-carbon' : 'bg-oliva text-hueso'}`}
      style={{ width: tam, height: tam, fontSize: tam * 0.42 }} aria-hidden="true">
      {iniciales(nombre)}
    </span>
  );
}

/** Tarjeta de identificación completa: lo que escanea el vigilante (CU-04). */
export function TarjetaId({ e, activa = false, compacta = false }: { e: Empleado; activa?: boolean; compacta?: boolean }) {
  return (
    <div className={`relative flex items-center gap-3 rounded border bg-carbon-3 p-3 text-left transition-colors ${activa ? 'border-senal' : 'border-linea'}`}>
      <Avatar nombre={e.nombre} tam={compacta ? 34 : 44} tono={activa ? 'senal' : 'oliva'} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-hueso">{e.nombre}</p>
        <p className="truncate text-[0.8rem] text-hueso-2">{ROL[e.rol]}</p>
        <p className="mt-1 flex items-center gap-2 text-[0.75rem] text-hueso-2">
          <Galones nivel={e.rango.nivel} /> <span>{e.rango.nombre}</span>
          {e.estado === 'Baja' && <span className="chip border-peligro/45 bg-peligro/10 text-peligro">Baja</span>}
        </p>
      </div>
      {!compacta && (
        <div className="flex flex-col items-center gap-1">
          <QR texto={e.codigoTarjeta} tam={48} />
          <span className="font-mono text-[0.6rem] text-hueso-2">{e.codigoTarjeta}</span>
        </div>
      )}
    </div>
  );
}
