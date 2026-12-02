import type { Empleado, Material, Mision } from '../dominio';

/** Aviso de asignación que el sistema manda al servidor de correo corporativo (RF-17). */
export interface AvisoCorreo {
  id: number;
  para: string;
  destinatario: string;
  misionId: number;
  asunto: string;
  cuerpo: string;
  fechaHora: Date;
  intento: number;
  entregado: boolean;
}

/**
 * Actor secundario de CU-14 (sistema externo). La aplicación solo conoce esta interfaz;
 * en producción la implementaría un cliente SMTP del correo corporativo.
 */
export interface ServidorCorreo {
  enviarAviso(operativo: Empleado, mision: Mision, material: Material[]): boolean;
}

/**
 * Servidor de correo simulado para la demo. Con `caido = true` no responde,
 * lo que permite enseñar la excepción FE2 de CU-14.
 */
export class ServidorCorreoSimulado implements ServidorCorreo {
  caido = false;
  readonly bandeja: AvisoCorreo[] = [];

  enviarAviso(operativo: Empleado, mision: Mision, material: Material[]): boolean {
    const intento = this.bandeja.filter((a) => a.misionId === mision.id && a.para === operativo.correo).length + 1;
    const entregado = !this.caido;
    const lista = material.length
      ? material.map((m) => `  · ${m.tipo.nombre} ${m.codigoEtiqueta}`).join('\n')
      : '  · (sin material asignado)';
    this.bandeja.push({
      id: this.bandeja.length + 1,
      para: operativo.correo,
      destinatario: operativo.nombre,
      misionId: mision.id,
      asunto: `Asignación a ${mision.nombre}`,
      cuerpo: `Has sido asignado a ${mision.nombre}.\nMaterial que debes recoger en la armería:\n${lista}`,
      fechaHora: new Date(),
      intento,
      entregado,
    });
    return entregado;
  }
}
