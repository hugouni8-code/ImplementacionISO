/** Pruebas de CU-10 Registrar salida de material (CP-10.x de la ficha del Sprint 2). */
import { describe, expect, it } from 'vitest';
import { EstadoAsignacion, EstadoMaterial, ErrorDeNegocio } from '../src/dominio';
import { montar } from './apoyo';

describe('CU-10 Registrar salida de material', () => {
  it('CP-10.1 · entregar 3 elementos previstos los deja «Asignado» con su misión y su persona [RF-10, RF-08]', () => {
    const { repo, logistica, emp } = montar();
    const halcon = repo.misiones.find((m) => m.nombre === 'Operación Halcón')!;
    const raul = emp('Raúl');
    for (const codigo of ['AMP-CAS-001', 'AMP-CHA-001', 'AMP-FUS-001']) {
      const r = logistica.registrarSalida(halcon, raul, codigo, emp('Luis'));
      expect(r.ok).toBe(true);
    }
    const entregadas = logistica.materialDe(halcon, raul).filter((a) => a.estado === EstadoAsignacion.Entregada);
    expect(entregadas).toHaveLength(3);
    expect(entregadas.every((a) => a.material.estado === EstadoMaterial.Asignado && a.mision === halcon && a.responsable === raul)).toBe(true);
    expect(entregadas[0].entregadoPor).toBe('Luis Herrera Campos');
    expect(entregadas[0].fechaHoraSalida).toBeInstanceOf(Date);
  });

  it('CP-10.2 · un elemento «En reparación» no se entrega [FE1]', () => {
    const { repo, logistica, emp } = montar();
    const halcon = repo.misiones.find((m) => m.nombre === 'Operación Halcón')!;
    const r = logistica.registrarSalida(halcon, emp('Raúl'), 'AMP-FUS-006', emp('Luis'));
    expect(r.ok).toBe(false);
    expect(r.flujo).toBe('FE1');
  });

  it('CP-10.3 · sustituir un fusil previsto por otro equivalente actualiza la asignación de la misión [FA1, RN-04]', () => {
    const { repo, logistica, emp, mat } = montar();
    const halcon = repo.misiones.find((m) => m.nombre === 'Operación Halcón')!;
    const raul = emp('Raúl');
    const r = logistica.registrarSalida(halcon, raul, 'AMP-FUS-004', emp('Luis'));
    expect(r.ok && r.flujo).toBe('FA1');
    const fusil = logistica.materialDe(halcon, raul).find((a) => a.material.tipo.nombre === 'Fusil de asalto')!;
    expect(fusil.material).toBe(mat('AMP-FUS-004'));
    expect(mat('AMP-FUS-001').asignaciones.some((a) => a.mision === halcon)).toBe(false);
  });

  it('RN-01 · solo el encargado de logística registra salidas', () => {
    const { repo, logistica, emp } = montar();
    const halcon = repo.misiones.find((m) => m.nombre === 'Operación Halcón')!;
    expect(() => logistica.registrarSalida(halcon, emp('Raúl'), 'AMP-CAS-001', emp('Ana'))).toThrowError(ErrorDeNegocio);
  });

  it('CU-09 · busca material por estado, tipo o número de serie [RF-09]', () => {
    const { logistica, repo } = montar();
    expect(logistica.buscarMaterial({ estado: EstadoMaterial.EnReparacion }).map((m) => m.codigoEtiqueta)).toEqual(['AMP-FUS-006']);
    expect(logistica.buscarMaterial({ tipoId: repo.tipos.find((t) => t.nombre === 'Radio táctica')!.id })).toHaveLength(6);
    const serie = repo.materiales[0].numeroSerie;
    expect(logistica.buscarMaterial({ texto: serie })).toHaveLength(1);
  });
});
