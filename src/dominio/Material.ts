import type { AsignacionMaterial } from './AsignacionMaterial';
import type { Empleado } from './Empleado';
import type { TipoMaterial } from './TipoMaterial';
import { exigirRol } from './ErrorDeNegocio';
import { EstadoAsignacion, EstadoMaterial, EstadoMision, RolEmpleado } from './enumeraciones';
import { seSolapan } from './fechas';

/** Elemento de equipamiento con número de serie y etiqueta (RF-07, RF-08). */
export class Material {
  /**
   * Referencia inversa de «incluye» (AsignaciónMaterial → Material): las asignaciones
   * de este elemento en distintas misiones. La usa estaDisponible().
   */
  readonly asignaciones: AsignacionMaterial[] = [];

  constructor(
    readonly id: number,
    readonly numeroSerie: string,
    readonly codigoEtiqueta: string,
    public estado: EstadoMaterial,
    /** «es de tipo» */
    readonly tipo: TipoMaterial,
  ) {}

  /**
   * Se puede asignar en unas fechas si no está en reparación ni de baja, no está pendiente
   * de devolver en ninguna misión y no está reservado en otra misión que se solape (RN-04).
   */
  estaDisponible(inicio: Date, fin: Date): boolean {
    if (this.estado === EstadoMaterial.EnReparacion || this.estado === EstadoMaterial.Baja) return false;
    return !this.asignaciones.some((a) => {
      if (a.estado === EstadoAsignacion.Pendiente) return true;
      if (a.estado === EstadoAsignacion.Devuelta) return false;
      const m = a.mision;
      return m.estado !== EstadoMision.Finalizada && m.fechaInicio !== null && m.fechaFin !== null
        && seSolapan(inicio, fin, m.fechaInicio, m.fechaFin);
    });
  }

  /** Puede sustituir a otro si es del mismo tipo (CU-10 FA1, CU-14 FA2). */
  esEquivalenteA(otro: Material): boolean {
    return otro !== this && otro.tipo.id === this.tipo.id;
  }

  /** Cambia el estado físico y deja constancia de quién lo hizo (RF-08). Solo logística. */
  cambiarEstado(nuevo: EstadoMaterial, autor: Empleado): void {
    exigirRol(autor, RolEmpleado.EncargadoLogistica, 'cambiarEstado');
    this.estado = nuevo;
    this.ultimoCambio = { autor: autor.nombre, fechaHora: new Date(), estado: nuevo };
  }

  /** Último cambio de estado registrado (quién y cuándo, RF-08). */
  ultimoCambio: { autor: string; fechaHora: Date; estado: EstadoMaterial } | null = null;

  /** Contenido de la etiqueta que se imprime (CU-13). */
  imprimirEtiqueta(): string {
    return `${this.codigoEtiqueta} · ${this.tipo.nombre} · N/S ${this.numeroSerie}`;
  }
}
