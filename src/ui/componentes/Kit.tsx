/**
 * Siluetas del kit del operativo (despiece de CU-10). Una por tipo de material del inventario:
 * casco, chaleco, fusil, radio, gafas de visión nocturna y botiquín. Trazo propio en rejilla de 64.
 */
const PIEZAS: Record<string, string> = {
  'Casco balístico': 'M12 38c0-12 9-22 20-22s20 10 20 22v4H12Z M12 42h40 M18 42v6h28v-6 M24 26h16',
  'Chaleco balístico': 'M20 12h8l4 6 4-6h8l6 10v30l-6 4H20l-6-4V22Z M14 34h36 M24 42h16 M24 48h16',
  'Fusil de asalto': 'M6 30h34l4-4h14v6H46l-2 4h-6l-2 10h-6l1-10H6Z M16 30v-4h12v4 M50 26v-4',
  'Radio táctica': 'M22 18h20v36H22Z M38 18V6 M26 24h12v10H26Z M27 40h2 M31 40h2 M35 40h2 M27 45h2 M31 45h2 M35 45h2',
  'Gafas de visión nocturna': 'M14 28h36v12H14Z M20 40v6h8v-6 M36 40v6h8v-6 M28 28v-8h8v8 M24 22h16',
  'Botiquín de combate': 'M12 20h40v30H12Z M24 20v-6h16v6 M32 27v16 M24 35h16',
};

export const TIPOS_KIT = Object.keys(PIEZAS);

export function PiezaKit({ tipo, tam = 56, className = '' }: { tipo: string; tam?: number; className?: string }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PIEZAS[tipo] ?? 'M12 12h40v40H12Z'} />
    </svg>
  );
}
