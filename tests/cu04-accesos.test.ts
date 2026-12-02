/** Pruebas de CU-04 Validar acceso a zona y CU-06 Determinar permisos efectivos. */
import { describe, expect, it } from 'vitest';
import { ResultadoAcceso, ErrorDeNegocio } from '../src/dominio';
import { HOY, montar } from './apoyo';

describe('CU-04 Validar acceso a zona', () => {
  it('RN-02 · sin permiso para la armería, «Acceso denegado», y queda registrado [RF-06]', () => {
    const { accesos, repo, emp, zona } = montar();
    const antes = repo.registros.length;
    const r = accesos.validarAcceso(emp('Raúl').codigoTarjeta, zona('Armería 1'), emp('Ana'), HOY);
    expect(r.registro.resultado).toBe(ResultadoAcceso.Denegado);
    expect(repo.registros).toHaveLength(antes + 1);
    expect(Object.isFrozen(r.registro)).toBe(true); // nadie puede modificarlo
  });

  it('RN-01 · el rango da acceso a sus zonas y a las de los niveles inferiores', () => {
    const { accesos, emp, zona } = montar();
    const sofia = emp('Sofía'); // Teniente
    expect(accesos.validarAcceso(sofia.codigoTarjeta, zona('Investigación 2'), emp('Ana'), HOY).registro.resultado).toBe(ResultadoAcceso.Permitido);
    expect(accesos.validarAcceso(sofia.codigoTarjeta, zona('Hangar C'), emp('Ana'), HOY).registro.resultado).toBe(ResultadoAcceso.Permitido);
    expect(accesos.validarAcceso(sofia.codigoTarjeta, zona('Inteligencia 1'), emp('Ana'), HOY).registro.resultado).toBe(ResultadoAcceso.Denegado);
  });

  it('RF-03 · un permiso excepcional vigente da acceso; uno caducado ya no; uno que retira lo quita', () => {
    const { accesos, emp, zona } = montar();
    const ana = emp('Ana');
    expect(accesos.validarAcceso(emp('Marta').codigoTarjeta, zona('Armería 2'), ana, HOY).registro.resultado).toBe(ResultadoAcceso.Permitido);
    expect(accesos.validarAcceso(emp('Pedro').codigoTarjeta, zona('Investigación 1'), ana, HOY).registro.resultado).toBe(ResultadoAcceso.Denegado);
    expect(accesos.validarAcceso(emp('Diego').codigoTarjeta, zona('Armería 1'), ana, HOY).registro.resultado).toBe(ResultadoAcceso.Denegado);
    expect(accesos.validarAcceso(emp('Diego').codigoTarjeta, zona('Armería 3'), ana, HOY).registro.resultado).toBe(ResultadoAcceso.Permitido);
  });

  it('RF-05 · una tarjeta desconocida da «No reconocida»; un empleado de baja no entra [RF-01]', () => {
    const { accesos, emp, zona } = montar();
    expect(accesos.validarAcceso('AMP-T-9999', zona('Entrada principal'), emp('Ana'), HOY).registro.resultado).toBe(ResultadoAcceso.NoReconocida);
    expect(accesos.validarAcceso(emp('Tomás').codigoTarjeta, zona('Entrada principal'), emp('Ana'), HOY).registro.resultado).toBe(ResultadoAcceso.Denegado);
  });

  it('RN-01 v4 · el rol decide las funciones: solo un vigilante valida accesos, aunque tenga el mismo rango', () => {
    const { accesos, emp, zona } = montar();
    expect(() => accesos.validarAcceso(emp('Raúl').codigoTarjeta, zona('Entrada principal'), emp('Luis'), HOY)).toThrowError(ErrorDeNegocio);
  });
});
