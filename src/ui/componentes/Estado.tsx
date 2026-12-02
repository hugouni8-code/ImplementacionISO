import type { Tono } from '../etiquetas';

const TONOS: Record<Tono, string> = {
  ok: 'text-ok border-ok/40 bg-ok/10',
  aviso: 'text-aviso border-aviso/40 bg-aviso/10',
  alerta: 'text-alerta border-alerta/40 bg-alerta/10',
  peligro: 'text-peligro border-peligro/45 bg-peligro/10',
  neutro: 'text-hueso-2 border-linea-fuerte bg-carbon-3',
  senal: 'text-senal border-senal/45 bg-senal/10',
  oliva: 'text-oliva-claro border-oliva-claro/40 bg-oliva/20',
};

/** Distintivo de estado: el color nunca va solo, siempre con su texto. */
export function Estado({ texto, tono }: { texto: string; tono: Tono }) {
  return <span className={`chip ${TONOS[tono]}`}>{texto}</span>;
}

/** Referencia al catálogo (RF-14, CU-14, RN-04): enlaza la pantalla con la memoria. */
export function Ref({ children }: { children: string }) {
  return <span className="chip text-hueso-2 border-linea bg-transparent normal-case">{children}</span>;
}

/** Mensaje en línea para resultados y errores, con su regla. */
export function Aviso({ tono, titulo, children }: { tono: Tono; titulo: string; children?: React.ReactNode }) {
  const color = { ok: 'border-ok/40 bg-ok/[0.07]', aviso: 'border-aviso/40 bg-aviso/[0.07]', alerta: 'border-alerta/40 bg-alerta/[0.07]', peligro: 'border-peligro/50 bg-peligro/[0.08]', neutro: 'border-linea bg-carbon-3', senal: 'border-senal/50 bg-senal/[0.07]', oliva: 'border-oliva-claro/40 bg-oliva/20' }[tono];
  const texto = { ok: 'text-ok', aviso: 'text-aviso', alerta: 'text-alerta', peligro: 'text-peligro', neutro: 'text-hueso', senal: 'text-senal', oliva: 'text-oliva-claro' }[tono];
  return (
    <div role="status" className={`rounded border px-4 py-3 ${color}`}>
      <p className={`font-medium ${texto}`}>{titulo}</p>
      {children && <div className="mt-1 text-sm text-hueso-2">{children}</div>}
    </div>
  );
}
