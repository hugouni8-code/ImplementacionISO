import {
  EstadoAsignacion, EstadoMaterial, EstadoMision, RolEmpleado, exigirRol,
  type AsignacionMaterial, type Empleado, type Material, type Mision,
} from '../dominio';
import type { Repositorio } from '../datos/Repositorio';

export interface FiltroMaterial {
  texto?: string;
  estado?: EstadoMaterial | '';
  tipoId?: number | '';
}

export type ResultadoSalida =
  | { ok: true; flujo: 'principal' | 'FA1'; asignacion: AsignacionMaterial; mensaje: string }
  | { ok: false; flujo: 'FE1'; mensaje: string };

/** Clase de control de CU-09 Buscar material y CU-10 Registrar salida de material. */
export class GestorLogistica {
  constructor(private readonly repo: Repositorio) {}

  /** CU-09 (RF-09): búsqueda por estado, tipo o número de serie / etiqueta. */
  buscarMaterial(filtro: FiltroMaterial): Material[] {
    const texto = (filtro.texto ?? '').trim().toLowerCase();
    return this.repo.materiales.filter((m) =>
      (!filtro.estado || m.estado === filtro.estado)
      && (!filtro.tipoId || m.tipo.id === filtro.tipoId)
      && (!texto || m.numeroSerie.toLowerCase().includes(texto) || m.codigoEtiqueta.toLowerCase().includes(texto) || m.tipo.nombre.toLowerCase().includes(texto)));
  }

  /** CU-10 paso 2: material asignado a esa persona en la misión. */
  materialDe(mision: Mision, operativo: Empleado): AsignacionMaterial[] {
    return mision.asignaciones.filter((a) => a.responsable === operativo);
  }

  /** CU-12 Identificar material por etiqueta. */
  identificarPorEtiqueta(codigo: string): Material | null {
    return this.repo.materiales.find((m) => m.codigoEtiqueta.toLowerCase() === codigo.trim().toLowerCase()) ?? null;
  }

  /** CU-10 pasos 3-6, con FA1 (sustitución por un equivalente) y FE1 (no disponible). */
  registrarSalida(mision: Mision, operativo: Empleado, codigoEtiqueta: string, encargado: Empleado): ResultadoSalida {
    exigirRol(encargado, RolEmpleado.EncargadoLogistica, 'registrarSalida');
    if (mision.estado !== EstadoMision.Planificada) {
      return { ok: false, flujo: 'FE1', mensaje: `${mision.nombre} no está «Planificada».` };
    }
    const material = this.identificarPorEtiqueta(codigoEtiqueta);
    if (!material) return { ok: false, flujo: 'FE1', mensaje: `No hay ningún elemento con la etiqueta ${codigoEtiqueta}.` };

    // Paso 4: solo se entrega material «Disponible» (RF-08).
    if (material.estado !== EstadoMaterial.Disponible) {
      return { ok: false, flujo: 'FE1', mensaje: `${material.codigoEtiqueta} está «${etiquetaEstado(material.estado)}»: no se entrega.` };
    }

    // Paso 5: ¿está asignado a esta persona?
    const prevista = mision.asignaciones.find((a) => a.material === material && a.responsable === operativo && a.estado === EstadoAsignacion.Prevista);
    if (prevista) {
      prevista.registrarSalida(encargado);
      return { ok: true, flujo: 'principal', asignacion: prevista, mensaje: `${material.tipo.nombre} ${material.codigoEtiqueta} entregado a ${operativo.nombre}.` };
    }

    // FA1: sustituye a uno previsto del mismo tipo, si está libre en las fechas (RN-04).
    const [inicio, fin] = [mision.fechaInicio!, mision.fechaFin!];
    const sustituible = mision.asignaciones.find((a) => a.responsable === operativo && a.estado === EstadoAsignacion.Prevista
      && material.esEquivalenteA(a.material));
    if (sustituible && material.estaDisponible(inicio, fin)) {
      const anterior = sustituible.material;
      anterior.asignaciones.splice(anterior.asignaciones.indexOf(sustituible), 1);
      sustituible.material = material;
      material.asignaciones.push(sustituible);
      sustituible.registrarSalida(encargado);
      return { ok: true, flujo: 'FA1', asignacion: sustituible, mensaje: `${material.codigoEtiqueta} sustituye a ${anterior.codigoEtiqueta} (mismo tipo) y se entrega a ${operativo.nombre}.` };
    }

    return { ok: false, flujo: 'FE1', mensaje: `${material.codigoEtiqueta} no está asignado a ${operativo.nombre} y no puede sustituir a ninguno de sus elementos previstos.` };
  }
}

export function etiquetaEstado(e: EstadoMaterial): string {
  return ({ Disponible: 'Disponible', Asignado: 'Asignado', EnReparacion: 'En reparación', Baja: 'Baja' } as const)[e];
}
