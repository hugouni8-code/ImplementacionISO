import type { Empleado } from './Empleado';
import { exigirRol } from './ErrorDeNegocio';
import { RolEmpleado } from './enumeraciones';
import type { Zona } from './Zona';

/**
 * Concede (o retira) a una persona el acceso a una zona, con motivo,
 * periodo de validez y quién lo concedió (RF-03). Sabe si está vigente en una fecha.
 */
export class PermisoExcepcional {
  constructor(
    readonly id: number,
    /** true: concede el acceso; false: lo retira aunque el rango lo dé. */
    readonly concede: boolean,
    readonly motivo: string,
    readonly fechaInicio: Date,
    public fechaFin: Date,
    /** «recibe» (rol titular) */
    readonly titular: Empleado,
    /** «concede» (rol responsableSeguridad) */
    readonly responsableSeguridad: Empleado,
    /** «sobre» */
    readonly zona: Zona,
  ) {}

  estaVigente(fecha: Date): boolean {
    return fecha.getTime() >= this.fechaInicio.getTime() && fecha.getTime() <= this.fechaFin.getTime();
  }

  /** Termina el permiso en este momento. Solo el responsable de seguridad (CU-03). */
  revocar(solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.ResponsableSeguridad, 'revocar');
    const ahora = new Date();
    if (ahora.getTime() < this.fechaFin.getTime()) this.fechaFin = ahora;
  }
}
