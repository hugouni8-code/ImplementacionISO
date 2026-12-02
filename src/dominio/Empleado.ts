import type { Mision } from './Mision';
import type { PermisoExcepcional } from './PermisoExcepcional';
import type { Rango } from './Rango';
import type { Zona } from './Zona';
import { exigirRol } from './ErrorDeNegocio';
import { EstadoEmpleado, EstadoMision, RolEmpleado } from './enumeraciones';
import { seSolapan } from './fechas';

/**
 * Empleado: datos y credenciales de cada persona, su estado y su rol.
 * El rango («tiene») decide a qué zonas entra; el rol decide qué funciones usa (RN-01 v4).
 */
export class Empleado {
  /** «recibe» (rol titular): excepciones a su rango (RF-03). */
  readonly permisos: PermisoExcepcional[] = [];

  /**
   * Referencia inversa de «asigna a» (Misión → Empleado). En el diagrama solo se navega
   * desde Misión; en el código la guardamos también aquí para que estaDisponible()
   * pueda responder sin recorrer todas las misiones.
   */
  readonly misiones: Mision[] = [];

  constructor(
    readonly id: number,
    public nombre: string,
    readonly dni: string,
    public correo: string,
    readonly contrasenaHash: string,
    readonly codigoTarjeta: string,
    public estado: EstadoEmpleado,
    public rol: RolEmpleado,
    /** «tiene» */
    public rango: Rango,
  ) {}

  /**
   * Comprueba la contraseña contra su hash (RF-04). En producción el hash es Argon2id (RNF-01);
   * la demo no implementa el inicio de sesión (CU-01) y usa un hash simple solo ilustrativo.
   */
  verificarContrasena(contrasena: string): boolean {
    return hashDemo(contrasena) === this.contrasenaHash;
  }

  /** Cambia el rango. Cambian sus zonas, no sus funciones (RN-01 v4). Solo RRHH (CU-02). */
  ascender(nuevoRango: Rango, solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.TecnicoRRHH, 'ascender');
    this.rango = nuevoRango;
  }

  /** Da de baja: ya no puede entrar ni ser asignado (RF-01). Solo RRHH (CU-02). */
  darDeBaja(solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.TecnicoRRHH, 'darDeBaja');
    this.estado = EstadoEmpleado.Baja;
  }

  /**
   * Zonas a las que puede entrar en una fecha: las de su rango y niveles inferiores,
   * más los permisos excepcionales que concede y vigentes, menos los que retira y vigentes.
   */
  calcularZonasPermitidas(fecha: Date): Zona[] {
    if (this.estado === EstadoEmpleado.Baja) return [];
    const zonas = new Set<Zona>(this.rango.obtenerZonasPorDefecto());
    for (const p of this.permisos) {
      if (!p.estaVigente(fecha)) continue;
      if (p.concede) zonas.add(p.zona);
      else zonas.delete(p.zona);
    }
    return [...zonas];
  }

  /** Libre en unas fechas: no está de baja ni en otra misión no finalizada que se solape (RN-04). */
  estaDisponible(inicio: Date, fin: Date): boolean {
    if (this.estado === EstadoEmpleado.Baja) return false;
    return !this.misiones.some(
      (m) => m.estado !== EstadoMision.Finalizada && m.fechaInicio && m.fechaFin && seSolapan(inicio, fin, m.fechaInicio, m.fechaFin),
    );
  }

  /** Cambia el puesto. Cambian sus funciones, no sus zonas (RN-01 v4). Solo RRHH (CU-02). */
  cambiarRol(nuevo: RolEmpleado, solicitante: Empleado): void {
    exigirRol(solicitante, RolEmpleado.TecnicoRRHH, 'cambiarRol');
    this.rol = nuevo;
  }
}

/** Hash ilustrativo (FNV-1a). Solo para la demo: en producción, Argon2id (RNF-01). */
export function hashDemo(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `demo$${(h >>> 0).toString(16)}`;
}
