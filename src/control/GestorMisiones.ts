import {
  EstadoMision, RolEmpleado, exigirRol,
  Mision, type Empleado, type ErrorCampo, type Material, type NivelRiesgo, type Vehiculo,
} from '../dominio';
import type { Repositorio } from '../datos/Repositorio';
import type { ServidorCorreo } from './ServidorCorreo';
import { motivoEmpleado, motivoMaterial, motivoVehiculo } from './motivos';

/** Lo que el comandante escribe en el formulario (CU-14, pasos 2-3). */
export interface DatosFormulario {
  nombre: string;
  objetivo: string;
  nivelRiesgo: NivelRiesgo | '';
  fechaInicio: string; // aaaa-mm-dd
  fechaFin: string;
}

export interface ResultadoCreacion {
  ok: boolean;
  mision: Mision | null;
  errores: ErrorCampo[];
}

/** Un recurso con su disponibilidad en las fechas de la misión y, si no lo está, el motivo. */
export interface RecursoConEstado<T> {
  recurso: T;
  disponible: boolean;
  motivo: string | null;
}

export interface Disponibles {
  personal: RecursoConEstado<Empleado>[];
  vehiculos: RecursoConEstado<Vehiculo>[];
  material: RecursoConEstado<Material>[];
}

export interface Seleccion {
  personal: Empleado[];
  vehiculos: Vehiculo[];
  material: { material: Material; responsable: Empleado }[];
}

/** FA2 de CU-14: un recurso en conflicto, con qué coincide y qué alternativas libres hay. */
export interface Conflicto {
  tipo: 'personal' | 'vehiculo' | 'material';
  id: number;
  nombre: string;
  motivo: string;
  alternativas: { id: number; nombre: string }[];
}

/** Un intento de envío al servidor de correo (paso 11). */
export interface IntentoAviso {
  operativo: string;
  intento: number;
  entregado: boolean;
}

export interface ResultadoPlanificacion {
  mision: Mision;
  intentos: IntentoAviso[];
  sinNotificar: Empleado[];
}

/**
 * Clase de control de CU-14 Planificar misión. Hace exactamente lo que hace
 * :GestorMisiones en el diagrama de secuencia del Sprint 4.
 */
export class GestorMisiones {
  constructor(
    private readonly repo: Repositorio,
    private readonly correo: ServidorCorreo,
    /** Reintentos del aviso por correo: es un parámetro, no va en el código (reglas de CU-14). */
    readonly maxReintentos = 3,
  ) {}

  /**
   * Pasos 3-4 y FE1: crea la misión («create») y valida sus datos. Si no son válidos,
   * la misión se descarta («destroy») y se devuelven los campos erróneos.
   */
  crearMision(datos: DatosFormulario, comandante: Empleado): ResultadoCreacion {
    exigirRol(comandante, RolEmpleado.Comandante, 'crearMision');
    const mision = new Mision(
      this.repo.proximoId('mision'), datos.nombre, datos.objetivo, datos.nivelRiesgo || null,
      leerFecha(datos.fechaInicio, false), leerFecha(datos.fechaFin, true), comandante,
    );
    if (!mision.validarDatos()) {
      return { ok: false, mision: null, errores: [...mision.errores] }; // «destroy»: no se guarda
    }
    this.repo.siguienteId('mision');
    this.repo.misiones.push(mision); // queda en «Borrador» (RF-14)
    return { ok: true, mision, errores: [] };
  }

  /**
   * Paso 5: recursos en las fechas de la misión. Recorre cada material, cada empleado
   * operativo y cada vehículo preguntando estaDisponible(inicio, fin), como los tres
   * loop del diagrama. Devuelve también los no disponibles con su motivo.
   */
  consultarDisponibles(mision: Mision): Disponibles {
    const [inicio, fin] = periodo(mision);
    const material = this.repo.materiales.map((m) => {
      const disponible = m.estaDisponible(inicio, fin);
      return { recurso: m, disponible, motivo: disponible ? null : motivoMaterial(m, inicio, fin, mision) };
    });
    const personal = this.repo.empleados.filter((e) => e.rol === RolEmpleado.Operativo).map((e) => {
      const disponible = e.estaDisponible(inicio, fin);
      return { recurso: e, disponible, motivo: disponible ? null : motivoEmpleado(e, inicio, fin, mision) };
    });
    const vehiculos = this.repo.vehiculos.map((v) => {
      const disponible = v.estaDisponible(inicio, fin);
      return { recurso: v, disponible, motivo: disponible ? null : motivoVehiculo(v, inicio, fin, mision) };
    });
    return { personal, vehiculos, material };
  }

  /** FA4: no queda ningún recurso disponible en esas fechas. */
  hayRecursosDisponibles(d: Disponibles): boolean {
    return d.personal.some((r) => r.disponible) || d.vehiculos.some((r) => r.disponible) || d.material.some((r) => r.disponible);
  }

  /**
   * Pasos 6-7 y FA2: vuelve a comprobar cada recurso seleccionado (otro comandante puede
   * haberlo reservado mientras tanto) y, para los que están en conflicto, busca
   * alternativas libres: material equivalente (esEquivalenteA), vehículos del mismo
   * modelo y operativos del mismo rango.
   */
  comprobarSeleccion(mision: Mision, seleccion: Seleccion): Conflicto[] {
    const [inicio, fin] = periodo(mision);
    const conflictos: Conflicto[] = [];
    const elegidos = new Set<object>([...seleccion.personal, ...seleccion.vehiculos, ...seleccion.material.map((s) => s.material)]);

    for (const e of seleccion.personal) {
      if (e.estaDisponible(inicio, fin)) continue;
      conflictos.push({
        tipo: 'personal', id: e.id, nombre: e.nombre, motivo: motivoEmpleado(e, inicio, fin, mision) ?? 'No disponible',
        alternativas: this.repo.empleados
          .filter((o) => o.rol === RolEmpleado.Operativo && o.rango.nivel === e.rango.nivel && !elegidos.has(o) && o.estaDisponible(inicio, fin))
          .map((o) => ({ id: o.id, nombre: `${o.nombre} (${o.rango.nombre})` })),
      });
    }
    for (const v of seleccion.vehiculos) {
      if (v.estaDisponible(inicio, fin)) continue;
      conflictos.push({
        tipo: 'vehiculo', id: v.id, nombre: `${v.modelo} ${v.matricula}`, motivo: motivoVehiculo(v, inicio, fin, mision) ?? 'No disponible',
        alternativas: this.repo.vehiculos
          .filter((o) => o.modelo === v.modelo && !elegidos.has(o) && o.estaDisponible(inicio, fin))
          .map((o) => ({ id: o.id, nombre: `${o.modelo} ${o.matricula}` })),
      });
    }
    for (const { material: m } of seleccion.material) {
      if (m.estaDisponible(inicio, fin)) continue;
      conflictos.push({
        tipo: 'material', id: m.id, nombre: `${m.tipo.nombre} ${m.codigoEtiqueta}`, motivo: motivoMaterial(m, inicio, fin, mision) ?? 'No disponible',
        alternativas: this.repo.materiales
          .filter((o) => o.esEquivalenteA(m) && !elegidos.has(o) && o.estaDisponible(inicio, fin))
          .map((o) => ({ id: o.id, nombre: `${o.tipo.nombre} ${o.codigoEtiqueta}` })),
      });
    }
    return conflictos;
  }

  /**
   * Pasos 9-12, con FE2: registra las asignaciones, confirma la planificación (RN-01)
   * y avisa a cada operativo por correo con hasta `maxReintentos` intentos.
   * Si algo falla a mitad, se deshace todo y la misión sigue en «Borrador».
   */
  confirmarAsignacion(mision: Mision, seleccion: Seleccion, solicitante: Empleado): ResultadoPlanificacion {
    const copia = this.repo.aSnapshot();
    try {
      for (const e of seleccion.personal) mision.asignarPersonal(e);
      for (const v of seleccion.vehiculos) mision.asignarVehiculo(v);
      for (const { material, responsable } of seleccion.material) mision.asignarMaterial(material, responsable);
      mision.confirmarPlanificacion(solicitante);
    } catch (error) {
      this.repo.restaurar(copia);
      throw error;
    }

    const intentos: IntentoAviso[] = [];
    const sinNotificar: Empleado[] = [];
    for (const operativo of mision.personalAsignado) {
      const material = mision.asignaciones.filter((a) => a.responsable === operativo).map((a) => a.material);
      let entregado = false;
      for (let intento = 1; intento <= this.maxReintentos && !entregado; intento++) {
        entregado = this.correo.enviarAviso(operativo, mision, material);
        intentos.push({ operativo: operativo.nombre, intento, entregado });
      }
      if (!entregado) sinNotificar.push(operativo);
    }
    if (sinNotificar.length > 0) mision.marcarNotificacionPendiente();
    return { mision, intentos, sinNotificar };
  }

  /** Misiones en borrador de un comandante que se pueden retomar desde el paso 5 (FA1). */
  borradoresDe(comandante: Empleado): Mision[] {
    return this.repo.misiones.filter((m) => m.estado === EstadoMision.Borrador && m.comandante === comandante);
  }
}

function periodo(m: Mision): [Date, Date] {
  if (!m.fechaInicio || !m.fechaFin) throw new Error('La misión no tiene fechas.');
  return [m.fechaInicio, m.fechaFin];
}

/** Las misiones van por días: el inicio a las 00:00 y el fin a las 23:59. */
export function leerFecha(valor: string, finDeDia: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const [a, m, d] = valor.split('-').map(Number);
  const fecha = finDeDia ? new Date(a, m - 1, d, 23, 59) : new Date(a, m - 1, d, 0, 0);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}
