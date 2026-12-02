import { GestorAccesos } from '../src/control/GestorAccesos';
import { GestorLogistica } from '../src/control/GestorLogistica';
import { GestorMisiones, type DatosFormulario } from '../src/control/GestorMisiones';
import { ServidorCorreoSimulado } from '../src/control/ServidorCorreo';
import { Repositorio } from '../src/datos/Repositorio';
import { semilla } from '../src/datos/semilla';
import { NivelRiesgo } from '../src/dominio';

/** Día fijo para que los tests no dependan de la fecha en que se ejecutan. */
export const HOY = new Date(2026, 11, 1, 9, 0);

export function montar() {
  const { snapshot } = semilla(HOY);
  const repo = Repositorio.desdeSnapshot(snapshot);
  const correo = new ServidorCorreoSimulado();
  const gestor = new GestorMisiones(repo, correo);
  const emp = (nombre: string) => repo.empleados.find((e) => e.nombre.startsWith(nombre))!;
  const veh = (matricula: string) => repo.vehiculos.find((v) => v.matricula === matricula)!;
  const mat = (codigo: string) => repo.materiales.find((m) => m.codigoEtiqueta === codigo)!;
  const zona = (nombre: string) => repo.zonas.find((z) => z.nombre === nombre)!;
  return {
    repo, correo, gestor, emp, veh, mat, zona,
    accesos: new GestorAccesos(repo),
    logistica: new GestorLogistica(repo),
  };
}

/** aaaa-mm-dd de HOY + n días, como lo escribe el formulario. */
export function diaISO(n: number): string {
  const d = new Date(HOY);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function datos(desde: number, hasta: number, extra: Partial<DatosFormulario> = {}): DatosFormulario {
  return {
    nombre: 'Operación Prueba', objetivo: 'Objetivo de prueba', nivelRiesgo: NivelRiesgo.Medio,
    fechaInicio: diaISO(desde), fechaFin: diaISO(hasta), ...extra,
  };
}
