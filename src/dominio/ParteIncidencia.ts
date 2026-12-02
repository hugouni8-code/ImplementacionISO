import type { Mision } from './Mision';

/** Parte que se hace cuando vuelve un vehículo (RF-13). */
export class ParteIncidencia {
  constructor(
    readonly id: number,
    readonly fechaHora: Date,
    readonly descripcion: string,
    readonly danosGraves: boolean,
    /** «pertenece»: misión de la que volvía (0..1). */
    readonly mision: Mision | null = null,
  ) {}

  /** Con daños graves el vehículo debe ir a mantenimiento y no se puede asignar (RF-13). */
  requiereMantenimiento(): boolean {
    return this.danosGraves;
  }
}
