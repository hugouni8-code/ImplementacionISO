/** Cada intervención en un vehículo con su fecha, coste y piezas; forma su historial (RF-12). */
export class Mantenimiento {
  constructor(
    readonly id: number,
    readonly fecha: Date,
    readonly coste: number,
    readonly piezas: string,
  ) {}
}
