import type { Empleado } from './Empleado';
import type { Mantenimiento } from './Mantenimiento';
import type { Mision } from './Mision';
import type { ParteIncidencia } from './ParteIncidencia';
import { ErrorDeNegocio, exigirRol } from './ErrorDeNegocio';
import { EstadoMision, EstadoVehiculo, RolEmpleado } from './enumeraciones';
import { seSolapan } from './fechas';

/** Vehículo de la flota (RF-11, RF-12, RN-03). */
export class Vehiculo {
  /** «historial» (composición) */
  readonly mantenimientos: Mantenimiento[] = [];
  /** «registra» (composición) */
  readonly partes: ParteIncidencia[] = [];
  /** Referencia inversa de «emplea» (Misión → Vehículo), para estaDisponible(). */
  readonly misiones: Mision[] = [];

  constructor(
    readonly id: number,
    readonly matricula: string,
    readonly modelo: string,
    public estado: EstadoVehiculo,
  ) {}

  /** Cambia el estado respetando que uno en misión no pasa a mantenimiento (RN-03). Solo jefe de hangar. */
  cambiarEstado(nuevo: EstadoVehiculo, autor: Empleado): void {
    exigirRol(autor, RolEmpleado.JefeHangar, 'cambiarEstado');
    if (this.estado === EstadoVehiculo.EnMision && nuevo === EstadoVehiculo.EnMantenimiento) {
      throw new ErrorDeNegocio('RN-03', `${this.matricula} está en misión y no puede pasar a mantenimiento.`);
    }
    this.estado = nuevo;
  }

  /**
   * Libre en unas fechas: no está en mantenimiento ni de baja, su último parte no exige
   * mantenimiento (RF-13) y no está en otra misión no finalizada que se solape (RN-04).
   */
  estaDisponible(inicio: Date, fin: Date): boolean {
    if (this.estado === EstadoVehiculo.EnMantenimiento || this.estado === EstadoVehiculo.Baja) return false;
    const ultimoParte = this.partes[this.partes.length - 1];
    if (ultimoParte && ultimoParte.requiereMantenimiento()) return false;
    return !this.misiones.some(
      (m) => m.estado !== EstadoMision.Finalizada && m.fechaInicio && m.fechaFin && seSolapan(inicio, fin, m.fechaInicio, m.fechaFin),
    );
  }

  /** Suma lo gastado en mantenimientos (RF-12). */
  calcularCosteMantenimiento(): number {
    return this.mantenimientos.reduce((total, m) => total + m.coste, 0);
  }
}
