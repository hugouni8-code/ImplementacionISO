import {
  EstadoAsignacion, EstadoEmpleado, EstadoMaterial, EstadoMision, EstadoVehiculo,
  formatoPeriodo, seSolapan,
  type Empleado, type Material, type Mision, type Vehiculo,
} from '../dominio';

/**
 * Explica por qué un recurso no está disponible en unas fechas. Lo usa la interfaz
 * para tachar cada recurso con su motivo (CU-14 paso 5) y para el aviso de FA2.
 */
function misionQueSolapa(misiones: Mision[], inicio: Date, fin: Date, excluir?: Mision): Mision | undefined {
  return misiones.find((m) => m !== excluir && m.estado !== EstadoMision.Finalizada && m.fechaInicio && m.fechaFin
    && seSolapan(inicio, fin, m.fechaInicio, m.fechaFin));
}

function enMision(m: Mision): string {
  return `En ${m.nombre} (${formatoPeriodo(m.fechaInicio!, m.fechaFin!)})`;
}

export function motivoEmpleado(e: Empleado, inicio: Date, fin: Date, excluir?: Mision): string | null {
  if (e.estado === EstadoEmpleado.Baja) return 'De baja (RF-01)';
  const m = misionQueSolapa(e.misiones, inicio, fin, excluir);
  return m ? `${enMision(m)} · RN-04` : null;
}

export function motivoVehiculo(v: Vehiculo, inicio: Date, fin: Date, excluir?: Mision): string | null {
  const ultimo = v.partes[v.partes.length - 1];
  if (ultimo && ultimo.requiereMantenimiento()) return 'Daños graves en el último parte (RF-13)';
  if (v.estado === EstadoVehiculo.EnMantenimiento) return 'En mantenimiento';
  if (v.estado === EstadoVehiculo.Baja) return 'De baja';
  const m = misionQueSolapa(v.misiones, inicio, fin, excluir);
  return m ? `${enMision(m)} · RN-04` : null;
}

export function motivoMaterial(mat: Material, inicio: Date, fin: Date, excluir?: Mision): string | null {
  if (mat.estado === EstadoMaterial.EnReparacion) return 'En reparación';
  if (mat.estado === EstadoMaterial.Baja) return 'De baja';
  const pendiente = mat.asignaciones.find((a) => a.estado === EstadoAsignacion.Pendiente);
  if (pendiente) return `Pendiente de devolver en ${pendiente.mision.nombre} (CU-16)`;
  const reservas = mat.asignaciones.filter((a) => a.estado !== EstadoAsignacion.Devuelta).map((a) => a.mision);
  const m = misionQueSolapa(reservas, inicio, fin, excluir);
  return m ? `${enMision(m)} · RN-04` : null;
}
