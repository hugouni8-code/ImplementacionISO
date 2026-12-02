/** Iconos propios: un solo trazo de 1,6 px, puntas redondeadas, rejilla de 24. */
const TRAZOS: Record<string, string> = {
  base: 'M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z M9 4v13.5 M15 6.5V20',
  mision: 'M12 4.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z M12 2v5 M12 17v5 M2 12h5 M17 12h5 M12 11v2 M11 12h2',
  acceso: 'M12 3 19 6v5.5c0 4.6-3.1 7.8-7 9.5-3.9-1.7-7-4.9-7-9.5V6Z M12 10.2a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z M12 13.4V16',
  armeria: 'M3 8 12 3.5 21 8v8l-9 4.5L3 16Z M3 8l9 4.5L21 8 M12 12.5v8 M7.5 5.8l9 4.5',
  hangar: 'M3 20v-8.5C3 7.4 7 4 12 4s9 3.4 9 7.5V20 M2 20h20 M8 20v-6h8v6 M8 17h8',
  expediente: 'M3 6.5h6.5l2 2H21V19H3Z M3 10.5h18',
  reiniciar: 'M4 12a8 8 0 0 1 13.7-5.6L20 8.7 M20 4v4.7h-4.7 M20 12a8 8 0 0 1-13.7 5.6L4 15.3 M4 20v-4.7h4.7',
  check: 'M5 12.5 10 17.5 19.5 7',
  cerrar: 'M6 6l12 12 M18 6 6 18',
  alerta: 'M12 3.5 21.5 20h-19Z M12 10v4.5 M12 17.2v.3',
  correo: 'M3 5.5h18v13H3Z M3 6l9 7 9-7',
  buscar: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z M15.5 15.5 21 21',
  escaner: 'M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M7 12h10',
  flecha: 'M5 12h14 M13 6l6 6-6 6',
  atras: 'M19 12H5 M11 6l-6 6 6 6',
  mas: 'M12 5v14 M5 12h14',
  usuario: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z M4.5 20c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
  candado: 'M6 11h12v9H6Z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 14.5v2.5',
  reloj: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z M12 7.5V12l3 2',
  vehiculo: 'M3 16V11l2.5-4.5h9L18 10h3v6 M3 16h18 M7 16a2 2 0 1 0 0 .1 M17 16a2 2 0 1 0 0 .1',
  persona: 'M12 3.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z M6.5 20.5V16a5.5 5.5 0 0 1 11 0v4.5',
  caja: 'M4 7.5h16V19H4Z M4 7.5 6 4h12l2 3.5 M9.5 11h5',
  enlace: 'M10 14 14 10 M8 12.5 6 14.5a3 3 0 0 0 4.2 4.2l2-2 M16 11.5l2-2A3 3 0 0 0 13.8 5.3l-2 2',
};

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, tam = 18, className = '' }: { nombre: NombreIcono; tam?: number; className?: string }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
