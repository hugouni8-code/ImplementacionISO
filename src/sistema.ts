import { GestorAccesos } from './control/GestorAccesos';
import { GestorLogistica } from './control/GestorLogistica';
import { GestorMisiones } from './control/GestorMisiones';
import { ServidorCorreoSimulado, type AvisoCorreo } from './control/ServidorCorreo';
import { Repositorio, type Snapshot } from './datos/Repositorio';
import { semilla } from './datos/semilla';
import { ErrorDeNegocio } from './dominio';

const CLAVE = 'amp-sgo:v1';

interface Guardado {
  snapshot: Snapshot;
  bandeja: (Omit<AvisoCorreo, 'fechaHora'> & { fechaHora: string })[];
  correoCaido: boolean;
  perfilId: number;
}

/**
 * Punto de entrada de la interfaz a la aplicación: crea el repositorio, el servidor de
 * correo y los tres gestores (control), guarda el estado en el navegador después de
 * cada operación y avisa a React para que repinte.
 */
export class Sistema {
  repo!: Repositorio;
  correo!: ServidorCorreoSimulado;
  misiones!: GestorMisiones;
  accesos!: GestorAccesos;
  logistica!: GestorLogistica;
  perfilId = 1;
  private version = 0;
  private readonly oyentes = new Set<() => void>();

  constructor() {
    const guardado = leer();
    if (guardado) this.montar(guardado.snapshot, guardado.bandeja.map((a) => ({ ...a, fechaHora: new Date(a.fechaHora) })), guardado.correoCaido, guardado.perfilId);
    else this.reiniciar(false);
  }

  private montar(snapshot: Snapshot, bandeja: AvisoCorreo[], caido: boolean, perfilId: number): void {
    this.repo = Repositorio.desdeSnapshot(snapshot);
    this.correo = new ServidorCorreoSimulado();
    this.correo.bandeja.push(...bandeja);
    this.correo.caido = caido;
    this.misiones = new GestorMisiones(this.repo, this.correo);
    this.accesos = new GestorAccesos(this.repo);
    this.logistica = new GestorLogistica(this.repo);
    this.perfilId = this.repo.empleado(perfilId) ? perfilId : 1;
  }

  /** Vuelve a los datos de prueba iniciales. */
  reiniciar(avisar = true): void {
    const { snapshot, bandeja } = semilla();
    this.montar(snapshot, bandeja, false, 1);
    if (avisar) this.cambio();
  }

  get perfil() {
    return this.repo.empleado(this.perfilId)!;
  }

  cambiarPerfil(id: number): void {
    this.perfilId = id;
    this.cambio();
  }

  /**
   * Ejecuta una operación del dominio, guarda y repinta. Si el dominio la rechaza
   * (ErrorDeNegocio) el error sube a la interfaz, que lo muestra con su regla.
   */
  ejecutar<T>(operacion: () => T): T {
    try {
      return operacion();
    } finally {
      this.cambio();
    }
  }

  private cambio(): void {
    this.version++;
    guardar({
      snapshot: this.repo.aSnapshot(),
      bandeja: this.correo.bandeja.map((a) => ({ ...a, fechaHora: a.fechaHora.toISOString() })),
      correoCaido: this.correo.caido,
      perfilId: this.perfilId,
    });
    this.oyentes.forEach((f) => f());
  }

  suscribir = (f: () => void) => {
    this.oyentes.add(f);
    return () => this.oyentes.delete(f);
  };

  leerVersion = () => this.version;
}

/** Mensaje legible de un error lanzado por el dominio, con la regla que lo ha impedido. */
export function mensajeDeError(e: unknown): { regla: string | null; mensaje: string } {
  if (e instanceof ErrorDeNegocio) return { regla: e.regla, mensaje: e.message };
  return { regla: null, mensaje: e instanceof Error ? e.message : String(e) };
}

function leer(): Guardado | null {
  try {
    const texto = window.localStorage.getItem(CLAVE);
    if (!texto) return null;
    const g = JSON.parse(texto) as Guardado;
    return g.snapshot?.version === 1 ? g : null;
  } catch {
    return null;
  }
}

function guardar(g: Guardado): void {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(g));
  } catch {
    // Sin almacenamiento (modo privado o bloqueado): la demo sigue funcionando en memoria.
  }
}

export const sistema = new Sistema();
