import type { Empleado } from './Empleado';
import type { ResultadoAcceso } from './enumeraciones';
import type { Zona } from './Zona';

/**
 * Deja constancia de cada intento de entrada (RF-06): quién, en qué zona y puesto,
 * cuándo, qué vigilante lo validó y con qué resultado. No se modifica después:
 * el objeto se congela al crearse.
 */
export class RegistroAcceso {
  constructor(
    readonly id: number,
    readonly fechaHora: Date,
    readonly puesto: string,
    readonly resultado: ResultadoAcceso,
    /** «identifica a» (0..1): una tarjeta no reconocida no identifica a nadie. */
    readonly persona: Empleado | null,
    /** «validado por» */
    readonly vigilante: Empleado,
    /** «en» */
    readonly zona: Zona,
  ) {
    Object.freeze(this);
  }
}
