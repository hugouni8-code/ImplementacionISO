/**
 * Pruebas de CU-14 Planificar misión. Los identificadores CP-14.x son los de
 * «Pruebas que se derivan» de la ficha del CU-14 (Sprint 2) y del diseño de pruebas
 * del Sprint 4; el resto cubre los flujos alternativos y las excepciones de la ficha.
 */
import { describe, expect, it } from 'vitest';
import { GestorMisiones } from '../src/control/GestorMisiones';
import { ServidorCorreoSimulado } from '../src/control/ServidorCorreo';
import { Repositorio } from '../src/datos/Repositorio';
import { semilla } from '../src/datos/semilla';
import { EstadoAsignacion, EstadoMaterial, EstadoMision, ErrorDeNegocio, Material, TipoMaterial } from '../src/dominio';
import { datos, HOY, montar } from './apoyo';

describe('CU-14 Planificar misión', () => {
  it('CP-14.1 · una misión con 3 personas, 1 vehículo y 5 armas queda «Planificada» [RF-14, RN-04]', () => {
    const { gestor, emp, veh, mat } = montar();
    const javier = emp('Javier');
    const { ok, mision } = gestor.crearMision(datos(20, 23), javier);
    expect(ok).toBe(true);
    const [clara, ruben, nerea] = [emp('Clara'), emp('Rubén'), emp('Nerea')];
    const armas = ['AMP-FUS-004', 'AMP-FUS-005'].map(mat);
    const resto = ['AMP-CHA-005', 'AMP-CAS-004', 'AMP-RAD-005'].map(mat);

    const resultado = gestor.confirmarAsignacion(mision!, {
      personal: [clara, ruben, nerea],
      vehiculos: [veh('2468 RST')],
      material: [...armas, ...resto].map((m, i) => ({ material: m, responsable: [clara, ruben, nerea][i % 3] })),
    }, javier);

    expect(resultado.mision.estado).toBe(EstadoMision.Planificada);
    expect(resultado.mision.personalAsignado).toHaveLength(3);
    expect(resultado.mision.vehiculos).toHaveLength(1);
    expect(resultado.mision.asignaciones).toHaveLength(5);
    // Planificar no cambia el estado físico del material: queda «Prevista» hasta que se entrega (CU-10).
    expect(resultado.mision.asignaciones.every((a) => a.estado === EstadoAsignacion.Prevista)).toBe(true);
    expect(armas.every((m) => m.estado === EstadoMaterial.Disponible)).toBe(true);
    expect(resultado.sinNotificar).toHaveLength(0);
  });

  it('CP-14.2 · un vehículo que ya está en otra misión con fechas coincidentes bloquea la confirmación [FA2, RN-04]', () => {
    const { gestor, emp, veh } = montar();
    const javier = emp('Javier');
    // Operación Halcón usa el 4821 KLM del día +2 al +6.
    const { mision } = gestor.crearMision(datos(4, 7), javier);
    const conflictos = gestor.comprobarSeleccion(mision!, { personal: [emp('Clara')], vehiculos: [veh('4821 KLM')], material: [] });

    expect(conflictos).toHaveLength(1);
    expect(conflictos[0].motivo).toContain('Operación Halcón');
    // Propone un equivalente libre del mismo modelo.
    expect(conflictos[0].alternativas.map((a) => a.nombre)).toContain('Todoterreno blindado 5307 KLN');
    // Y aunque se intente confirmar, el dominio no lo permite.
    expect(() => gestor.confirmarAsignacion(mision!, { personal: [emp('Clara')], vehiculos: [veh('4821 KLM')], material: [] }, javier))
      .toThrowError(ErrorDeNegocio);
    expect(mision!.estado).toBe(EstadoMision.Borrador);
  });

  it('CP-14.3 · con el correo caído, tras 3 intentos la misión queda con «Notificación pendiente» [FE2, RF-17]', () => {
    const { gestor, correo, emp } = montar();
    const javier = emp('Javier');
    correo.caido = true;
    const { mision } = gestor.crearMision(datos(20, 22), javier);
    const r = gestor.confirmarAsignacion(mision!, { personal: [emp('Clara'), emp('Rubén')], vehiculos: [], material: [] }, javier);

    expect(r.mision.estado).toBe(EstadoMision.Planificada); // la planificación no se pierde
    expect(r.mision.notificacionPendiente).toBe(true);
    expect(r.sinNotificar.map((e) => e.nombre)).toEqual(['Clara Benítez Ramos', 'Rubén Ortiz Vela']);
    expect(r.intentos.filter((i) => i.operativo === 'Clara Benítez Ramos')).toHaveLength(gestor.maxReintentos);
  });

  it('CP-14.4 · con 50.000 elementos, el recurso desaparece de disponibles en 2 s o menos [RNF-03]', () => {
    const { snapshot } = semilla(HOY);
    const repo = Repositorio.desdeSnapshot(snapshot);
    const tipo = repo.tipos[0] as TipoMaterial;
    for (let i = 0; i < 50_000; i++) {
      repo.materiales.push(new Material(10_000 + i, `CARGA-${i}`, `AMP-CARGA-${i}`, EstadoMaterial.Disponible, tipo));
    }
    const gestor = new GestorMisiones(repo, new ServidorCorreoSimulado());
    const javier = repo.empleados.find((e) => e.nombre.startsWith('Javier'))!;
    const clara = repo.empleados.find((e) => e.nombre.startsWith('Clara'))!;
    const objetivo = repo.materiales[repo.materiales.length - 1];

    const t0 = performance.now();
    const { mision } = gestor.crearMision(datos(20, 22), javier);
    gestor.confirmarAsignacion(mision!, { personal: [clara], vehiculos: [], material: [{ material: objetivo, responsable: clara }] }, javier);
    const { mision: otra } = gestor.crearMision(datos(21, 23, { nombre: 'Operación Solape' }), javier);
    const disponibles = gestor.consultarDisponibles(otra!);
    const ms = performance.now() - t0;

    expect(disponibles.material.find((r) => r.recurso === objetivo)!.disponible).toBe(false);
    expect(ms).toBeLessThan(2000);
  });

  it('FE1 · faltan datos o la fecha de fin no es posterior: no se guarda y señala los campos', () => {
    const { gestor, repo, emp } = montar();
    const antes = repo.misiones.length;
    const r = gestor.crearMision(datos(5, 3, { nombre: '  ', nivelRiesgo: '' }), emp('Javier'));
    expect(r.ok).toBe(false);
    expect(r.errores.map((e) => e.campo).sort()).toEqual(['fechaFin', 'nivelRiesgo', 'nombre']);
    expect(repo.misiones).toHaveLength(antes);
  });

  it('FA1 · si no asigna recursos todavía, la misión queda en «Borrador» y se puede retomar', () => {
    const { gestor, emp } = montar();
    const javier = emp('Javier');
    const { mision } = gestor.crearMision(datos(15, 16), javier);
    expect(mision!.estado).toBe(EstadoMision.Borrador);
    expect(gestor.borradoresDe(javier).map((m) => m.nombre)).toContain('Operación Prueba');
  });

  it('Paso 5 · los recursos ocupados, en mantenimiento o con daños graves no aparecen como disponibles [RN-04, RF-13]', () => {
    const { gestor, emp } = montar();
    const { mision } = gestor.crearMision(datos(3, 5), emp('Javier'));
    const d = gestor.consultarDisponibles(mision!);
    const motivo = (matricula: string) => d.vehiculos.find((r) => r.recurso.matricula === matricula)!.motivo;
    expect(motivo('4821 KLM')).toContain('Operación Halcón');
    expect(motivo('7890 PRS')).toContain('RF-13');
    expect(motivo('3456 NPR')).toBe('En mantenimiento');
    expect(d.personal.find((r) => r.recurso.nombre.startsWith('Tomás'))!.motivo).toContain('baja');
    expect(d.material.find((r) => r.recurso.codigoEtiqueta === 'AMP-GVN-005')!.motivo).toContain('Pendiente de devolver');
  });

  it('FA2 · para material en conflicto propone equivalentes del mismo tipo (esEquivalenteA)', () => {
    const { gestor, emp, mat } = montar();
    const clara = emp('Clara');
    const { mision } = gestor.crearMision(datos(3, 4), emp('Javier'));
    const [c] = gestor.comprobarSeleccion(mision!, { personal: [clara], vehiculos: [], material: [{ material: mat('AMP-FUS-001'), responsable: clara }] });
    expect(c.tipo).toBe('material');
    expect(c.alternativas.length).toBeGreaterThan(0);
    expect(c.alternativas.every((a) => a.nombre.startsWith('Fusil de asalto'))).toBe(true);
    expect(c.alternativas.map((a) => a.nombre).join()).not.toContain('AMP-FUS-006'); // en reparación
  });

  it('FA3 · si el comandante no confirma, no se asigna nada y la misión sigue en «Borrador»', () => {
    const { gestor, emp } = montar();
    const clara = emp('Clara');
    const { mision } = gestor.crearMision(datos(25, 26), emp('Javier'));
    // El comandante cancela en el resumen: no se llama a confirmarAsignacion().
    expect(mision!.estado).toBe(EstadoMision.Borrador);
    expect(mision!.personalAsignado).toHaveLength(0);
    expect(clara.estaDisponible(mision!.fechaInicio!, mision!.fechaFin!)).toBe(true);
  });

  it('RN-01 · solo un empleado con rol Comandante puede planificar, y si falla no queda nada a medias', () => {
    const { gestor, repo, emp } = montar();
    expect(() => gestor.crearMision(datos(20, 21), emp('Luis'))).toThrowError(/Comandante/);

    const { mision } = gestor.crearMision(datos(20, 21), emp('Javier'));
    expect(() => gestor.confirmarAsignacion(mision!, { personal: [emp('Clara')], vehiculos: [], material: [] }, emp('Ana')))
      .toThrowError(ErrorDeNegocio);
    const restaurada = repo.mision(mision!.id)!;
    expect(restaurada.estado).toBe(EstadoMision.Borrador);
    expect(restaurada.personalAsignado).toHaveLength(0);
    expect(repo.empleados.find((e) => e.nombre.startsWith('Clara'))!.misiones).toHaveLength(0);
  });
});
