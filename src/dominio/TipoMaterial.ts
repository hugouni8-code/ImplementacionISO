/** Clasifica el material (fusil, radio, chaleco…) para buscar por tipo y decidir sustituciones. */
export class TipoMaterial {
  constructor(
    readonly id: number,
    readonly nombre: string,
    readonly categoria: string,
  ) {}
}
