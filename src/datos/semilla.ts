import type { AvisoCorreo } from '../control/ServidorCorreo';
import { hashDemo, inicioDelDia, sumarDias } from '../dominio';
import type { Snapshot } from './Repositorio';

/**
 * Datos de prueba coherentes con el caso (Sprint 1, apartado 2.1): 12 accesos controlados
 * (3 armerías, 4 hangares, 2 de inteligencia, 2 de investigación y la entrada principal),
 * rangos de Civil a Comandante y los perfiles de la Figura 7 del Sprint 3.
 * Las fechas se calculan desde «hoy» para que la demo funcione cualquier día.
 */
export function semilla(hoyReal: Date = new Date()): { snapshot: Snapshot; bandeja: AvisoCorreo[] } {
  const hoy = inicioDelDia(hoyReal);
  const dia = (n: number, h = 0, min = 0) => { const d = sumarDias(hoy, n); d.setHours(h, min); return d.toISOString(); };
  const finDia = (n: number) => dia(n, 23, 59);

  const zonas = [
    { id: 1, nombre: 'Entrada principal', tipo: 'Entrada' },
    { id: 2, nombre: 'Hangar A', tipo: 'Hangar' },
    { id: 3, nombre: 'Hangar B', tipo: 'Hangar' },
    { id: 4, nombre: 'Hangar C', tipo: 'Hangar' },
    { id: 5, nombre: 'Hangar D', tipo: 'Hangar' },
    { id: 6, nombre: 'Armería 1', tipo: 'Armería' },
    { id: 7, nombre: 'Armería 2', tipo: 'Armería' },
    { id: 8, nombre: 'Armería 3', tipo: 'Armería' },
    { id: 9, nombre: 'Investigación 1', tipo: 'Investigación' },
    { id: 10, nombre: 'Investigación 2', tipo: 'Investigación' },
    { id: 11, nombre: 'Inteligencia 1', tipo: 'Inteligencia' },
    { id: 12, nombre: 'Inteligencia 2', tipo: 'Inteligencia' },
  ];
  const rangos = [
    { id: 1, nombre: 'Civil', nivel: 0, zonas: [1] },
    { id: 2, nombre: 'Soldado', nivel: 1, zonas: [2, 3, 4, 5] },
    { id: 3, nombre: 'Sargento', nivel: 2, zonas: [6, 7, 8] },
    { id: 4, nombre: 'Teniente', nivel: 3, zonas: [9, 10] },
    { id: 5, nombre: 'Comandante', nivel: 4, zonas: [11, 12] },
  ];
  const R = { Civil: 1, Soldado: 2, Sargento: 3, Teniente: 4, Comandante: 5 };

  const personas: [number, string, string, string, number, string?][] = [
    [1, 'Javier Ortega Ruiz', 'javier.ortega', 'Comandante', R.Comandante],
    [2, 'Carmen Ibáñez Soler', 'carmen.ibanez', 'Comandante', R.Comandante],
    [3, 'Ana Morales Gil', 'ana.morales', 'VigilantePuesto', R.Sargento],
    [4, 'Luis Herrera Campos', 'luis.herrera', 'EncargadoLogistica', R.Sargento],
    [5, 'Marta Delgado Prieto', 'marta.delgado', 'VigilantePuesto', R.Soldado],
    [6, 'Pedro Sanz Romero', 'pedro.sanz', 'TecnicoRRHH', R.Civil],
    [7, 'Elena Vidal Castro', 'elena.vidal', 'ResponsableSeguridad', R.Teniente],
    [8, 'Lucía Romero Vega', 'lucia.romero', 'JefeHangar', R.Sargento],
    [9, 'Raúl Navarro Peña', 'raul.navarro', 'Operativo', R.Soldado],
    [10, 'Sofía Cano Lozano', 'sofia.cano', 'Operativo', R.Teniente],
    [11, 'Iván Prieto Herrero', 'ivan.prieto', 'Operativo', R.Soldado],
    [12, 'Diego Fuentes Arias', 'diego.fuentes', 'Operativo', R.Sargento],
    [13, 'Nerea Gallardo Ruiz', 'nerea.gallardo', 'Operativo', R.Soldado],
    [14, 'Álex Moreno Pastor', 'alex.moreno', 'Operativo', R.Soldado],
    [15, 'Clara Benítez Ramos', 'clara.benitez', 'Operativo', R.Sargento],
    [16, 'Rubén Ortiz Vela', 'ruben.ortiz', 'Operativo', R.Teniente],
    [17, 'Tomás León Rubio', 'tomas.leon', 'Operativo', R.Soldado, 'Baja'],
  ];
  const LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const empleados = personas.map(([id, nombre, usuario, rol, rango, estado]) => {
    const num = 10_000_000 + ((id * 7_919_331) % 89_999_999);
    return {
      id, nombre, dni: `${num}${LETRAS[num % 23]}`, correo: `${usuario}@amp.test`,
      contrasenaHash: hashDemo(`demo-${usuario}`), codigoTarjeta: `AMP-T-${String(id).padStart(4, '0')}`,
      estado: estado ?? 'Disponible', rol, rango,
    };
  });

  const permisos = [
    { id: 1, concede: true, motivo: 'Refuerzo de la guardia de la armería', fechaInicio: dia(-3), fechaFin: finDia(10), titular: 5, responsableSeguridad: 7, zona: 7 },
    { id: 2, concede: true, motivo: 'Auditoría de expedientes de personal', fechaInicio: dia(-30), fechaFin: finDia(-5), titular: 6, responsableSeguridad: 7, zona: 9 },
    { id: 3, concede: false, motivo: 'Expediente disciplinario abierto', fechaInicio: dia(-2), fechaFin: finDia(20), titular: 12, responsableSeguridad: 7, zona: 6 },
  ];

  const tipos = [
    { id: 1, nombre: 'Casco balístico', categoria: 'Protección', pref: 'CAS' },
    { id: 2, nombre: 'Chaleco balístico', categoria: 'Protección', pref: 'CHA' },
    { id: 3, nombre: 'Fusil de asalto', categoria: 'Armamento', pref: 'FUS' },
    { id: 4, nombre: 'Radio táctica', categoria: 'Comunicaciones', pref: 'RAD' },
    { id: 5, nombre: 'Gafas de visión nocturna', categoria: 'Óptica', pref: 'GVN' },
    { id: 6, nombre: 'Botiquín de combate', categoria: 'Sanidad', pref: 'BOT' },
  ];
  const estadoEspecial: Record<string, string> = { 'AMP-FUS-006': 'EnReparacion', 'AMP-RAD-006': 'Baja', 'AMP-GVN-005': 'Asignado' };
  const materiales = tipos.flatMap((t) => Array.from({ length: 6 }, (_, k) => {
    const id = (t.id - 1) * 6 + k + 1;
    const codigo = `AMP-${t.pref}-${String(k + 1).padStart(3, '0')}`;
    return {
      id, numeroSerie: `${t.pref}-${String(20_000 + ((id * 4_721) % 70_000)).padStart(5, '0')}`, codigoEtiqueta: codigo,
      estado: estadoEspecial[codigo] ?? 'Disponible', tipo: t.id, ultimoCambio: null,
    };
  }));
  const mat = (codigo: string) => materiales.find((m) => m.codigoEtiqueta === codigo)!.id;

  const vehiculos = [
    { id: 1, matricula: '4821 KLM', modelo: 'Todoterreno blindado', estado: 'Disponible', mantenimientos: [{ id: 1, fecha: dia(-90), coste: 640, piezas: 'Revisión general y filtros' }], partes: [] },
    { id: 2, matricula: '5307 KLN', modelo: 'Todoterreno blindado', estado: 'Disponible', mantenimientos: [{ id: 2, fecha: dia(-60), coste: 410, piezas: 'Neumáticos' }], partes: [{ id: 1, fechaHora: dia(-15, 18, 20), descripcion: 'Arañazos en el lateral, sin daños estructurales', danosGraves: false, mision: 2 }] },
    { id: 3, matricula: '9012 MNB', modelo: 'Camión de transporte', estado: 'Disponible', mantenimientos: [{ id: 3, fecha: dia(-120), coste: 1280, piezas: 'Embrague' }], partes: [] },
    { id: 4, matricula: '3456 NPR', modelo: 'Furgón táctico', estado: 'EnMantenimiento', mantenimientos: [{ id: 4, fecha: dia(-1), coste: 380, piezas: 'Aceite y pastillas de freno (en curso)' }], partes: [] },
    { id: 5, matricula: '7890 PRS', modelo: 'Todoterreno ligero', estado: 'EnMantenimiento', mantenimientos: [], partes: [{ id: 2, fechaHora: dia(-15, 18, 45), descripcion: 'Impacto en el bastidor al volver de la misión', danosGraves: true, mision: 2 }] },
    { id: 6, matricula: '2468 RST', modelo: 'Furgón táctico', estado: 'Disponible', mantenimientos: [], partes: [] },
    { id: 7, matricula: '1357 STV', modelo: 'Vehículo de mando', estado: 'Disponible', mantenimientos: [{ id: 5, fecha: dia(-30), coste: 920, piezas: 'Equipo de comunicaciones' }], partes: [] },
    { id: 8, matricula: '8642 TVW', modelo: 'Camión de transporte', estado: 'Baja', mantenimientos: [], partes: [] },
  ];

  const asig = (mision: number, n: number, codigo: string, responsable: number, estado = 'Prevista', extra: Partial<{ salida: string; devolucion: string; obs: string; por: string }> = {}) => ({
    id: mision * 1000 + n, material: mat(codigo), responsable, estado,
    fechaHoraSalida: extra.salida ?? null, fechaHoraDevolucion: extra.devolucion ?? null,
    observaciones: extra.obs ?? '', entregadoPor: extra.por ?? null,
  });

  const misiones = [
    {
      id: 1, nombre: 'Operación Halcón', objetivo: 'Escoltar un convoy de suministros entre la base y el puesto avanzado norte.',
      nivelRiesgo: 'Alto', fechaInicio: dia(2), fechaFin: finDia(6), comandante: 2, estado: 'Planificada', notificacionPendiente: false,
      personal: [9, 10, 12], vehiculos: [1],
      asignaciones: [
        asig(1, 1, 'AMP-CAS-001', 9), asig(1, 2, 'AMP-CHA-001', 9), asig(1, 3, 'AMP-FUS-001', 9),
        asig(1, 4, 'AMP-RAD-001', 9), asig(1, 5, 'AMP-GVN-001', 9), asig(1, 6, 'AMP-BOT-001', 9),
        asig(1, 7, 'AMP-CAS-002', 10), asig(1, 8, 'AMP-CHA-002', 10), asig(1, 9, 'AMP-FUS-002', 10), asig(1, 10, 'AMP-RAD-002', 10),
        asig(1, 11, 'AMP-FUS-003', 12), asig(1, 12, 'AMP-BOT-002', 12),
      ],
    },
    {
      id: 2, nombre: 'Operación Atalaya', objetivo: 'Vigilar un almacén portuario sospechoso de tráfico de armas.',
      nivelRiesgo: 'Medio', fechaInicio: dia(-20), fechaFin: finDia(-15), comandante: 1, estado: 'Finalizada', notificacionPendiente: false,
      personal: [11, 13], vehiculos: [2, 5],
      asignaciones: [
        asig(2, 1, 'AMP-FUS-004', 11, 'Devuelta', { salida: dia(-20, 7, 10), devolucion: dia(-15, 19, 5), por: 'Luis Herrera Campos' }),
        asig(2, 2, 'AMP-CHA-004', 11, 'Devuelta', { salida: dia(-20, 7, 12), devolucion: dia(-15, 19, 6), por: 'Luis Herrera Campos' }),
        asig(2, 3, 'AMP-GVN-005', 13, 'Pendiente', { salida: dia(-20, 7, 20), obs: 'No devuelto al cerrar la misión.', por: 'Luis Herrera Campos' }),
        asig(2, 4, 'AMP-RAD-004', 13, 'Devuelta', { salida: dia(-20, 7, 21), devolucion: dia(-15, 19, 10), por: 'Luis Herrera Campos' }),
      ],
    },
    {
      id: 3, nombre: 'Operación Cierzo', objetivo: 'Reconocer el perímetro sur tras el temporal.',
      nivelRiesgo: 'Bajo', fechaInicio: dia(10), fechaFin: finDia(12), comandante: 1, estado: 'Borrador', notificacionPendiente: false,
      personal: [], vehiculos: [], asignaciones: [],
    },
    {
      id: 4, nombre: 'Operación Sirocco', objetivo: 'Apoyar la investigación del robo de explosivos en una cantera.',
      nivelRiesgo: 'Medio', fechaInicio: dia(5), fechaFin: finDia(9), comandante: 1, estado: 'Planificada', notificacionPendiente: true,
      personal: [14, 11], vehiculos: [3],
      asignaciones: [asig(4, 1, 'AMP-FUS-005', 14), asig(4, 2, 'AMP-CAS-003', 14), asig(4, 3, 'AMP-RAD-003', 11), asig(4, 4, 'AMP-CHA-003', 11)],
    },
  ];

  const registros = [
    { id: 1, fechaHora: dia(-1, 8, 2), puesto: 'Puesto Entrada principal', resultado: 'Permitido', persona: 9, vigilante: 3, zona: 1 },
    { id: 2, fechaHora: dia(-1, 8, 15), puesto: 'Puesto Armería 1', resultado: 'Denegado', persona: 9, vigilante: 3, zona: 6 },
    { id: 3, fechaHora: dia(0, 7, 40), puesto: 'Puesto Hangar B', resultado: 'Permitido', persona: 10, vigilante: 5, zona: 3 },
    { id: 4, fechaHora: dia(0, 7, 55), puesto: 'Puesto Entrada principal', resultado: 'NoReconocida', persona: null, vigilante: 5, zona: 1 },
  ];

  const aviso = (id: number, e: number, intento: number, entregado: boolean): AvisoCorreo => ({
    id, para: empleados[e - 1].correo, destinatario: empleados[e - 1].nombre, misionId: 4,
    asunto: 'Asignación a Operación Sirocco',
    cuerpo: 'Has sido asignado a Operación Sirocco.\nMaterial que debes recoger en la armería: ver la aplicación.',
    fechaHora: new Date(dia(-1, 12, intento)), intento, entregado,
  });

  return {
    snapshot: {
      version: 1,
      rangos, zonas, tipos: tipos.map(({ pref: _p, ...t }) => t), empleados, permisos, materiales, vehiculos, misiones, registros,
      contadores: {},
    },
    bandeja: [aviso(1, 14, 1, true), aviso(2, 11, 1, false), aviso(3, 11, 2, false), aviso(4, 11, 3, false)],
  };
}
