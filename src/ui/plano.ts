/**
 * Plano de la base para la vista isométrica. Es un dato de la interfaz, no del dominio:
 * solo dice dónde se dibuja cada edificio y, si es una zona con acceso controlado,
 * qué Zona del modelo representa.
 */
export interface Edificio {
  id: string;
  corto: string;
  nombre: string;
  x: number; y: number; w: number; d: number; h: number;
  zonaId?: number;
  modulo?: { ruta: string; nombre: string; texto: string };
}

export const EDIFICIOS: Edificio[] = [
  { id: 'arm1', corto: 'ARM 1', nombre: 'Armería 1', x: 4, y: 4, w: 10, d: 8, h: 4, zonaId: 6 },
  { id: 'arm2', corto: 'ARM 2', nombre: 'Armería 2', x: 18, y: 4, w: 10, d: 8, h: 4, zonaId: 7,
    modulo: { ruta: 'armeria', nombre: 'Armería', texto: 'Stock agrupado por misiones y entrega de material escaneando la etiqueta.' } },
  { id: 'arm3', corto: 'ARM 3', nombre: 'Armería 3', x: 32, y: 4, w: 10, d: 8, h: 4, zonaId: 8 },
  { id: 'hgA', corto: 'HGR A', nombre: 'Hangar A', x: 70, y: 4, w: 20, d: 12, h: 6, zonaId: 2,
    modulo: { ruta: 'hangar', nombre: 'Hangar', texto: 'Estado de la flota, mantenimientos y partes de incidencia.' } },
  { id: 'hgB', corto: 'HGR B', nombre: 'Hangar B', x: 94, y: 4, w: 20, d: 12, h: 6, zonaId: 3 },
  { id: 'hgC', corto: 'HGR C', nombre: 'Hangar C', x: 70, y: 21, w: 20, d: 12, h: 6, zonaId: 4 },
  { id: 'hgD', corto: 'HGR D', nombre: 'Hangar D', x: 94, y: 21, w: 20, d: 12, h: 6, zonaId: 5 },
  { id: 'mando', corto: 'MANDO', nombre: 'Sala de mando', x: 34, y: 28, w: 18, d: 15, h: 11,
    modulo: { ruta: 'misiones', nombre: 'Sala de mando', texto: 'Misiones y planificación sin solapes (CU-14).' } },
  { id: 'int1', corto: 'INT 1', nombre: 'Inteligencia 1', x: 70, y: 40, w: 13, d: 10, h: 8, zonaId: 11 },
  { id: 'int2', corto: 'INT 2', nombre: 'Inteligencia 2', x: 88, y: 40, w: 13, d: 10, h: 8, zonaId: 12 },
  { id: 'inv1', corto: 'INV 1', nombre: 'Investigación 1', x: 70, y: 58, w: 13, d: 10, h: 5, zonaId: 9 },
  { id: 'inv2', corto: 'INV 2', nombre: 'Investigación 2', x: 88, y: 58, w: 13, d: 10, h: 5, zonaId: 10 },
  { id: 'archivo', corto: 'ARCHIVO', nombre: 'Archivo', x: 34, y: 58, w: 16, d: 10, h: 4,
    modulo: { ruta: 'expediente', nombre: 'Archivo', texto: 'El expediente del proyecto: problema, viabilidad y los cinco sprints.' } },
  { id: 'entrada', corto: 'ENTRADA', nombre: 'Entrada principal', x: 4, y: 58, w: 14, d: 12, h: 3, zonaId: 1,
    modulo: { ruta: 'accesos', nombre: 'Entrada y puestos', texto: 'Validación de tarjetas en los 12 accesos y registro de intentos.' } },
];

export const SUELO = { w: 118, d: 74 };
