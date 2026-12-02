import {
  EstadoAsignacion, EstadoEmpleado, EstadoMaterial, EstadoMision, EstadoVehiculo, NivelRiesgo, ResultadoAcceso, RolEmpleado,
} from '../dominio';

export type Tono = 'ok' | 'aviso' | 'alerta' | 'peligro' | 'neutro' | 'senal' | 'oliva';

export const ROL: Record<RolEmpleado, string> = {
  [RolEmpleado.TecnicoRRHH]: 'Técnico de RRHH',
  [RolEmpleado.ResponsableSeguridad]: 'Responsable de seguridad',
  [RolEmpleado.VigilantePuesto]: 'Vigilante de puesto',
  [RolEmpleado.Operativo]: 'Operativo',
  [RolEmpleado.Comandante]: 'Comandante',
  [RolEmpleado.EncargadoLogistica]: 'Encargado de logística',
  [RolEmpleado.JefeHangar]: 'Jefe de hangar',
};

export const ESTADO_MATERIAL: Record<EstadoMaterial, [string, Tono]> = {
  [EstadoMaterial.Disponible]: ['Disponible', 'ok'],
  [EstadoMaterial.Asignado]: ['Asignado', 'aviso'],
  [EstadoMaterial.EnReparacion]: ['En reparación', 'alerta'],
  [EstadoMaterial.Baja]: ['Baja', 'peligro'],
};

export const ESTADO_ASIGNACION: Record<EstadoAsignacion, [string, Tono]> = {
  [EstadoAsignacion.Prevista]: ['Prevista', 'neutro'],
  [EstadoAsignacion.Entregada]: ['Entregada', 'aviso'],
  [EstadoAsignacion.Devuelta]: ['Devuelta', 'ok'],
  [EstadoAsignacion.Pendiente]: ['Pendiente', 'peligro'],
};

export const ESTADO_MISION: Record<EstadoMision, [string, Tono]> = {
  [EstadoMision.Borrador]: ['Borrador', 'neutro'],
  [EstadoMision.Planificada]: ['Planificada', 'senal'],
  [EstadoMision.Finalizada]: ['Finalizada', 'oliva'],
};

export const ESTADO_VEHICULO: Record<EstadoVehiculo, [string, Tono]> = {
  [EstadoVehiculo.Disponible]: ['Disponible', 'ok'],
  [EstadoVehiculo.EnMision]: ['En misión', 'aviso'],
  [EstadoVehiculo.EnMantenimiento]: ['En mantenimiento', 'alerta'],
  [EstadoVehiculo.Baja]: ['Baja', 'peligro'],
};

export const ESTADO_EMPLEADO: Record<EstadoEmpleado, [string, Tono]> = {
  [EstadoEmpleado.Disponible]: ['Disponible', 'ok'],
  [EstadoEmpleado.EnMision]: ['En misión', 'aviso'],
  [EstadoEmpleado.Baja]: ['Baja', 'peligro'],
};

export const RIESGO: Record<NivelRiesgo, [string, Tono]> = {
  [NivelRiesgo.Bajo]: ['Riesgo bajo', 'ok'],
  [NivelRiesgo.Medio]: ['Riesgo medio', 'aviso'],
  [NivelRiesgo.Alto]: ['Riesgo alto', 'peligro'],
};

export const RESULTADO_ACCESO: Record<ResultadoAcceso, [string, Tono]> = {
  [ResultadoAcceso.Permitido]: ['Acceso permitido', 'ok'],
  [ResultadoAcceso.Denegado]: ['Acceso denegado', 'peligro'],
  [ResultadoAcceso.NoReconocida]: ['No reconocida', 'alerta'],
};

export function iniciales(nombre: string): string {
  return nombre.split(' ').slice(0, 2).map((p) => p[0]).join('');
}

export function codigoMision(id: number): string {
  return `MIS-${String(id).padStart(4, '0')}`;
}
