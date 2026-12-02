import type { Zona } from './Zona';

/**
 * Rango: nivel jerárquico de una lista fija (RF-02), incluido «Civil», el de nivel más bajo.
 * Cada zona exige un rango mínimo; un rango da acceso por defecto a sus zonas
 * y a las de los rangos de nivel inferior (RN-01 v4).
 */
export class Rango {
  /** «da acceso a»: zonas cuyo rango mínimo es este rango. */
  readonly zonas: Zona[] = [];

  /**
   * @param listaFija la lista fija de rangos a la que pertenece (RF-02). La necesita
   *        obtenerZonasPorDefecto() para sumar las zonas de los niveles inferiores.
   */
  constructor(
    readonly id: number,
    readonly nombre: string,
    readonly nivel: number,
    private readonly listaFija: Rango[],
  ) {}

  /** Zonas a las que da acceso por defecto: las de su nivel y las de los niveles inferiores. */
  obtenerZonasPorDefecto(): Zona[] {
    return this.listaFija.filter((r) => r.nivel <= this.nivel).flatMap((r) => r.zonas);
  }
}
