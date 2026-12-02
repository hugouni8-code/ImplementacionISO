import type { Empleado } from './Empleado';
import type { Material } from './Material';
import type { Mision } from './Mision';
import { ErrorDeNegocio, exigirRol } from './ErrorDeNegocio';
import { EstadoAsignacion, EstadoMaterial, RolEmpleado } from './enumeraciones';

/**
 * Une un elemento de material con una misión y la persona que lo lleva (RF-10).
 * Es una clase y no una asociación porque tiene datos y operaciones propios (apartado 4.4).
 * Pertenece a su misión por composición («reserva»).
 */
export class AsignacionMaterial {
  fechaHoraSalida: Date | null = null;
  fechaHoraDevolucion: Date | null = null;
  observaciones = '';
  /** Encargado que hizo la entrega (RF-10: queda quién lo entregó). */
  entregadoPor: string | null = null;

  constructor(
    readonly id: number,
    readonly mision: Mision,
    /** «incluye» */
    public material: Material,
    /** «se entrega a» (rol responsable) */
    readonly responsable: Empleado,
    public estado: EstadoAsignacion = EstadoAsignacion.Prevista,
  ) {}

  /** Registra la salida (CU-10, paso 6): el material pasa a «Asignado». Solo logística. */
  registrarSalida(encargado: Empleado): void {
    exigirRol(encargado, RolEmpleado.EncargadoLogistica, 'registrarSalida');
    if (this.estado !== EstadoAsignacion.Prevista) {
      throw new ErrorDeNegocio('RF-10', `La asignación ya está «${this.estado}».`);
    }
    if (this.material.estado !== EstadoMaterial.Disponible) {
      throw new ErrorDeNegocio('RF-08', `${this.material.codigoEtiqueta} no está «Disponible» (está «${this.material.estado}»).`);
    }
    this.material.cambiarEstado(EstadoMaterial.Asignado, encargado);
    this.estado = EstadoAsignacion.Entregada;
    this.fechaHoraSalida = new Date();
    this.entregadoPor = encargado.nombre;
  }

  /** Registra la devolución (CU-11): vuelve a «Disponible» o pasa a reparación si está dañado. */
  registrarDevolucion(encargado: Empleado, danado: boolean): void {
    exigirRol(encargado, RolEmpleado.EncargadoLogistica, 'registrarDevolucion');
    this.material.cambiarEstado(danado ? EstadoMaterial.EnReparacion : EstadoMaterial.Disponible, encargado);
    this.estado = EstadoAsignacion.Devuelta;
    this.fechaHoraDevolucion = new Date();
  }

  /** Deja el material pendiente de devolver en esta misión (CU-16). */
  marcarPendiente(observacion: string): void {
    this.estado = EstadoAsignacion.Pendiente;
    this.observaciones = observacion;
  }
}
