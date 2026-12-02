import { AsignacionMaterial } from './AsignacionMaterial';
import type { Empleado } from './Empleado';
import type { Material } from './Material';
import type { Vehiculo } from './Vehiculo';
import { ErrorDeNegocio, exigirRol } from './ErrorDeNegocio';
import { EstadoAsignacion, EstadoEmpleado, EstadoMision, NivelRiesgo, RolEmpleado } from './enumeraciones';

/** Campo erróneo detectado por validarDatos() (FE1 de CU-14). */
export interface ErrorCampo {
  campo: 'nombre' | 'objetivo' | 'nivelRiesgo' | 'fechaInicio' | 'fechaFin';
  mensaje: string;
}

/**
 * Misión: operación planificada por un comandante (RF-14). Valida sus datos, reúne personal,
 * vehículos y material sin solapes (RN-04) y gestiona su ciclo de vida
 * Borrador → Planificada → Finalizada.
 */
export class Mision {
  estado: EstadoMision = EstadoMision.Borrador;
  notificacionPendiente = false;
  /** «asigna a» (rol personalAsignado) */
  readonly personalAsignado: Empleado[] = [];
  /** «emplea» */
  readonly vehiculos: Vehiculo[] = [];
  /** «reserva» (composición): las asignaciones no existen fuera de su misión. */
  readonly asignaciones: AsignacionMaterial[] = [];

  private erroresValidacion: ErrorCampo[] = [];

  constructor(
    readonly id: number,
    public nombre: string,
    public objetivo: string,
    public nivelRiesgo: NivelRiesgo | null,
    public fechaInicio: Date | null,
    public fechaFin: Date | null,
    /** «planifica» (rol comandante). {RN-01}: tiene que tener rol Comandante. */
    readonly comandante: Empleado,
  ) {}

  /**
   * CU-14 paso 4 / FE1: no falta ningún dato obligatorio y la fecha de fin es posterior
   * a la de inicio (RF-14). Los campos erróneos quedan en `errores`.
   */
  validarDatos(): boolean {
    const e: ErrorCampo[] = [];
    if (!this.nombre.trim()) e.push({ campo: 'nombre', mensaje: 'Falta el nombre de la misión.' });
    if (!this.objetivo.trim()) e.push({ campo: 'objetivo', mensaje: 'Falta el objetivo.' });
    if (!this.nivelRiesgo) e.push({ campo: 'nivelRiesgo', mensaje: 'Elige el nivel de riesgo.' });
    if (!esFecha(this.fechaInicio)) e.push({ campo: 'fechaInicio', mensaje: 'Falta la fecha de inicio.' });
    if (!esFecha(this.fechaFin)) e.push({ campo: 'fechaFin', mensaje: 'Falta la fecha de fin.' });
    if (esFecha(this.fechaInicio) && esFecha(this.fechaFin) && this.fechaFin.getTime() <= this.fechaInicio.getTime()) {
      e.push({ campo: 'fechaFin', mensaje: 'La fecha de fin tiene que ser posterior a la de inicio.' });
    }
    this.erroresValidacion = e;
    return e.length === 0;
  }

  /** Campos erróneos de la última validación (get implícito del diagrama). */
  get errores(): readonly ErrorCampo[] {
    return this.erroresValidacion;
  }

  /** Asigna una persona libre en las fechas de la misión (RN-04). */
  asignarPersonal(e: Empleado): void {
    this.exigirBorrador('asignarPersonal');
    const [inicio, fin] = this.periodo();
    if (this.personalAsignado.includes(e)) return;
    if (!e.estaDisponible(inicio, fin)) {
      throw new ErrorDeNegocio('RN-04', `${e.nombre} no está libre en las fechas de la misión.`);
    }
    this.personalAsignado.push(e);
    e.misiones.push(this);
  }

  /** Asigna un vehículo libre y operativo en las fechas de la misión (RN-04, RF-13). */
  asignarVehiculo(v: Vehiculo): void {
    this.exigirBorrador('asignarVehiculo');
    const [inicio, fin] = this.periodo();
    if (this.vehiculos.includes(v)) return;
    if (!v.estaDisponible(inicio, fin)) {
      throw new ErrorDeNegocio('RN-04', `${v.modelo} ${v.matricula} no está disponible en las fechas de la misión.`);
    }
    this.vehiculos.push(v);
    v.misiones.push(this);
  }

  /**
   * Reserva un elemento de material para una persona de la misión. Crea la AsignaciónMaterial
   * en estado «Prevista»: el material no cambia de estado hasta que se entrega (CU-10).
   */
  asignarMaterial(m: Material, e: Empleado): AsignacionMaterial {
    this.exigirBorrador('asignarMaterial');
    const [inicio, fin] = this.periodo();
    if (!this.personalAsignado.includes(e)) {
      throw new ErrorDeNegocio('RF-10', `${e.nombre} no está asignado a la misión: no puede llevar material.`);
    }
    if (!m.estaDisponible(inicio, fin)) {
      throw new ErrorDeNegocio('RN-04', `${m.codigoEtiqueta} no está disponible en las fechas de la misión.`);
    }
    const asignacion = new AsignacionMaterial(this.id * 1000 + this.asignaciones.length + 1, this, m, e, EstadoAsignacion.Prevista);
    this.asignaciones.push(asignacion);
    m.asignaciones.push(asignacion);
    return asignacion;
  }

  /** CU-14 paso 10: la misión pasa a «Planificada». Solo un comandante (RN-01). */
  confirmarPlanificacion(solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.Comandante, 'confirmarPlanificacion');
    this.exigirBorrador('confirmarPlanificacion');
    if (!this.validarDatos()) throw new ErrorDeNegocio('RF-14', 'La misión tiene datos erróneos.');
    this.estado = EstadoMision.Planificada;
  }

  /**
   * CU-15: finaliza la misión y deja libres sus recursos (RF-15). Lo que salió y no ha
   * vuelto queda «Pendiente» (CU-16). Solo un comandante (RN-01).
   */
  cerrar(solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.Comandante, 'cerrar');
    if (this.estado !== EstadoMision.Planificada) {
      throw new ErrorDeNegocio('RF-15', 'Solo se puede cerrar una misión planificada.');
    }
    for (const a of this.asignaciones) {
      if (a.estado === EstadoAsignacion.Entregada) a.marcarPendiente('No devuelto al cerrar la misión.');
    }
    for (const e of this.personalAsignado) {
      if (e.estado === EstadoEmpleado.EnMision) e.estado = EstadoEmpleado.Disponible;
    }
    this.estado = EstadoMision.Finalizada;
  }

  /** Material de la misión que salió y no ha vuelto (CU-15, CU-16). */
  obtenerMaterialPendiente(): AsignacionMaterial[] {
    return this.asignaciones.filter((a) => a.estado === EstadoAsignacion.Entregada || a.estado === EstadoAsignacion.Pendiente);
  }

  /**
   * FE2 de CU-14: algún aviso no se ha podido enviar. Nueva en el Sprint 4: el atributo
   * existía, pero ninguna operación lo cambiaba (detectado al modelar la secuencia).
   */
  marcarNotificacionPendiente(): void {
    this.notificacionPendiente = true;
  }

  private exigirBorrador(operacion: string): void {
    if (this.estado !== EstadoMision.Borrador) {
      throw new ErrorDeNegocio('CU-14', `${operacion}(): la misión ya está «${this.estado}».`);
    }
  }

  private periodo(): [Date, Date] {
    if (!esFecha(this.fechaInicio) || !esFecha(this.fechaFin)) {
      throw new ErrorDeNegocio('RF-14', 'La misión no tiene fechas válidas.');
    }
    return [this.fechaInicio, this.fechaFin];
  }
}

function esFecha(d: Date | null): d is Date {
  return d instanceof Date && !Number.isNaN(d.getTime());
}
