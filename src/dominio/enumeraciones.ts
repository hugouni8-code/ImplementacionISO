/**
 * Enumeraciones del modelo (Figura 5 del Sprint 3).
 * Los valores son los mismos que aparecen en las fichas de los casos de uso.
 */
export enum EstadoEmpleado { Disponible = 'Disponible', EnMision = 'EnMision', Baja = 'Baja' }

export enum RolEmpleado {
  TecnicoRRHH = 'TecnicoRRHH',
  ResponsableSeguridad = 'ResponsableSeguridad',
  VigilantePuesto = 'VigilantePuesto',
  Operativo = 'Operativo',
  Comandante = 'Comandante',
  EncargadoLogistica = 'EncargadoLogistica',
  JefeHangar = 'JefeHangar',
}

export enum ResultadoAcceso { Permitido = 'Permitido', Denegado = 'Denegado', NoReconocida = 'NoReconocida' }

export enum NivelRiesgo { Bajo = 'Bajo', Medio = 'Medio', Alto = 'Alto' }

export enum EstadoMision { Borrador = 'Borrador', Planificada = 'Planificada', Finalizada = 'Finalizada' }

export enum EstadoAsignacion { Prevista = 'Prevista', Entregada = 'Entregada', Devuelta = 'Devuelta', Pendiente = 'Pendiente' }

export enum EstadoMaterial { Disponible = 'Disponible', Asignado = 'Asignado', EnReparacion = 'EnReparacion', Baja = 'Baja' }

export enum EstadoVehiculo { Disponible = 'Disponible', EnMision = 'EnMision', EnMantenimiento = 'EnMantenimiento', Baja = 'Baja' }
