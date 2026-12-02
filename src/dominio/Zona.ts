/**
 * Zona: área de la base con acceso controlado (armería, hangar, inteligencia…).
 * Su rango mínimo es el Rango que la tiene en «da acceso a».
 * Como en el diagrama de clases, no tiene operaciones propias.
 */
export class Zona {
  constructor(
    readonly id: number,
    readonly nombre: string,
    readonly tipo: string,
  ) {}
}
