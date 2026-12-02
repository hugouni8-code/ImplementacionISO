import {
  EstadoEmpleado, ResultadoAcceso, RolEmpleado, exigirRol, formatoDia,
  RegistroAcceso, type Empleado, type Zona,
} from '../dominio';
import type { Repositorio } from '../datos/Repositorio';

export interface ResultadoValidacion {
  registro: RegistroAcceso;
  motivo: string;
}

/**
 * Clase de control de CU-04 Validar acceso a zona (con el «include» CU-06 Determinar
 * permisos efectivos, que hace Empleado.calcularZonasPermitidas) y de CU-05.
 */
export class GestorAccesos {
  constructor(private readonly repo: Repositorio) {}

  /** El vigilante escanea el QR de la tarjeta (RF-05) y el sistema decide (RN-02) y lo registra (RF-06). */
  validarAcceso(codigoTarjeta: string, zona: Zona, vigilante: Empleado, fecha: Date = new Date()): ResultadoValidacion {
    exigirRol(vigilante, RolEmpleado.VigilantePuesto, 'validarAcceso');
    const persona = this.repo.empleados.find((e) => e.codigoTarjeta === codigoTarjeta.trim()) ?? null;
    let resultado: ResultadoAcceso;
    let motivo: string;
    if (!persona) {
      resultado = ResultadoAcceso.NoReconocida;
      motivo = 'Tarjeta no reconocida (RF-05).';
    } else {
      const permitido = persona.calcularZonasPermitidas(fecha).includes(zona);
      resultado = permitido ? ResultadoAcceso.Permitido : ResultadoAcceso.Denegado;
      motivo = this.explicar(persona, zona, fecha, permitido);
    }
    const registro = new RegistroAcceso(this.repo.siguienteId('registro'), fecha, `Puesto ${zona.nombre}`, resultado, persona, vigilante, zona);
    this.repo.registros.push(registro);
    return { registro, motivo };
  }

  /** CU-05: el registro completo, del más reciente al más antiguo. No se puede modificar. */
  consultarRegistro(): readonly RegistroAcceso[] {
    return [...this.repo.registros].reverse();
  }

  /** Por qué entra o no entra: rango frente a rango mínimo y permisos excepcionales. */
  explicar(persona: Empleado, zona: Zona, fecha: Date, permitido: boolean): string {
    if (persona.estado === EstadoEmpleado.Baja) return `${persona.nombre} está de baja (RF-01).`;
    const minimo = this.repo.rangoMinimo(zona);
    const porRango = !!minimo && persona.rango.nivel >= minimo.nivel;
    const permisos = persona.permisos.filter((p) => p.zona === zona);
    const vigente = permisos.find((p) => p.estaVigente(fecha));
    const caducado = permisos.find((p) => !p.estaVigente(fecha));
    if (vigente && vigente.concede && !porRango) {
      return `Permiso excepcional vigente hasta el ${formatoDia(vigente.fechaFin)}: «${vigente.motivo}» (RF-03).`;
    }
    if (vigente && !vigente.concede) {
      return `Su rango le da acceso, pero tiene el acceso retirado hasta el ${formatoDia(vigente.fechaFin)}: «${vigente.motivo}» (RF-03).`;
    }
    const base = `Rango ${persona.rango.nombre}; la zona exige ${minimo?.nombre ?? '—'} o superior (RN-01).`;
    if (!permitido && caducado && caducado.concede) {
      return `${base} Tuvo un permiso excepcional que caducó el ${formatoDia(caducado.fechaFin)} (RN-02).`;
    }
    return permitido ? base : `${base} Acceso denegado (RN-02).`;
  }
}
