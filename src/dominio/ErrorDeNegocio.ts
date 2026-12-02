import type { Empleado } from './Empleado';
import type { RolEmpleado } from './enumeraciones';

/**
 * Error que lanza una operación del dominio cuando no se cumple una regla.
 * `regla` es el identificador del catálogo (RN-04, RN-01, RF-08…), para que
 * la interfaz y los tests puedan decir qué regla lo ha impedido.
 */
export class ErrorDeNegocio extends Error {
  constructor(readonly regla: string, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorDeNegocio';
  }
}

/**
 * Control de permisos en las operaciones (apartado 4.3 del Sprint 3):
 * la operación recibe al empleado que la ejecuta y comprueba su rol
 * antes de cambiar nada (RN-01 v4: el rol decide las funciones).
 */
export function exigirRol(solicitante: Empleado, rol: RolEmpleado, operacion: string): void {
  if (solicitante.rol !== rol) {
    throw new ErrorDeNegocio('RN-01', `${operacion}() solo la puede ejecutar un empleado con rol ${rol}; ${solicitante.nombre} es ${solicitante.rol}.`);
  }
}
