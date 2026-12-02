import { useState } from 'react';
import type { ResultadoValidacion } from '../../control/GestorAccesos';
import { ResultadoAcceso, RolEmpleado, formatoFechaHora } from '../../dominio';
import { mensajeDeError } from '../../sistema';
import { Cabecera, RequiereRol } from '../componentes/Cabecera';
import { Aviso, Estado, Ref } from '../componentes/Estado';
import { Icono } from '../componentes/Icono';
import { PlanoBase } from '../componentes/PlanoBase';
import { Avatar, Galones, QR } from '../componentes/Tarjeta';
import { RESULTADO_ACCESO } from '../etiquetas';
import { EDIFICIOS } from '../plano';
import { useSistema } from '../useSistema';

const DESCONOCIDA = 'AMP-T-9999';

/** CU-04 Validar acceso a zona (con CU-06) y CU-05 Consultar registro de accesos. */
export function Accesos() {
  const s = useSistema();
  const [edificio, setEdificio] = useState('arm1');
  const [tarjeta, setTarjeta] = useState<string>('AMP-T-0009');
  const [resultado, setResultado] = useState<ResultadoValidacion | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);

  const ed = EDIFICIOS.find((e) => e.id === edificio)!;
  const zona = s.repo.zona(ed.zonaId!)!;
  const minimo = s.repo.rangoMinimo(zona);
  const esVigilante = s.perfil.rol === RolEmpleado.VigilantePuesto;
  const persona = s.repo.empleados.find((e) => e.codigoTarjeta === tarjeta);

  function escanear() {
    try {
      const r = s.ejecutar(() => s.accesos.validarAcceso(tarjeta, zona, s.perfil));
      setResultado(r);
      setFallo(null);
    } catch (e) {
      setFallo(mensajeDeError(e).mensaje);
    }
  }

  const tono = resultado ? RESULTADO_ACCESO[resultado.registro.resultado][1] : 'neutro';
  const colorResultado = { ok: 'border-ok text-ok', peligro: 'border-peligro text-peligro', alerta: 'border-alerta text-alerta' }[tono as 'ok'] ?? 'border-linea text-hueso';

  return (
    <>
      <Cabecera titulo="Entrada y puestos" refs={['CU-04', 'CU-05', 'CU-06', 'RF-05', 'RF-06', 'RN-02']}>
        El vigilante escanea el código QR de la tarjeta y el sistema decide según el rango de la persona y sus permisos excepcionales vigentes. Cada intento queda registrado y no se puede modificar.
      </Cabecera>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="panel p-3 sm:p-5">
          <p className="mb-2 text-sm text-hueso-2">Elige el puesto en el plano: <span className="text-hueso">{ed.nombre}</span></p>
          <PlanoBase modo="accesos" seleccion={edificio} alElegir={(e) => { setEdificio(e.id); setResultado(null); }}
            estadoZona={(z) => resultado && resultado.registro.zona.id === z ? (resultado.registro.resultado === ResultadoAcceso.Permitido ? 'permitido' : 'denegado') : null} />
        </div>

        <div className="space-y-5">
          <section className="panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="titulo-seccion">Puesto {zona.nombre}</h2>
                <p className="mt-1 text-sm text-hueso-2">Exige rango {minimo?.nombre ?? '—'} o superior</p>
              </div>
              <Ref>RN-01</Ref>
            </div>

            {!esVigilante ? <div className="mt-4"><RequiereRol rol={RolEmpleado.VigilantePuesto} accion="Validar accesos" /></div> : (
              <>
                <p className="mt-4 flex items-center gap-2 text-sm text-hueso-2"><Avatar nombre={s.perfil.nombre} tam={22} tono="senal" /> De guardia: <span className="text-hueso">{s.perfil.nombre}</span></p>

                <label className="etiqueta mt-5" htmlFor="quien">¿Quién se presenta?</label>
                <select id="quien" className="campo" value={tarjeta} onChange={(e) => { setTarjeta(e.target.value); setResultado(null); }}>
                  {s.repo.empleados.map((e) => <option key={e.id} value={e.codigoTarjeta}>{e.nombre} · {e.rango.nombre}{e.estado === 'Baja' ? ' · de baja' : ''}</option>)}
                  <option value={DESCONOCIDA}>Tarjeta desconocida</option>
                </select>

                <div className="mt-4 flex items-center gap-4 rounded border border-linea bg-carbon-3 p-3">
                  <QR texto={tarjeta} tam={72} />
                  <div className="min-w-0 text-sm">
                    <p className="font-mono text-[0.75rem] text-hueso-2">{tarjeta}</p>
                    {persona ? (
                      <>
                        <p className="truncate font-medium text-hueso">{persona.nombre}</p>
                        <p className="flex items-center gap-2 text-hueso-2"><Galones nivel={persona.rango.nivel} /> {persona.rango.nombre}</p>
                      </>
                    ) : <p className="text-hueso-2">Tarjeta sin titular en el sistema</p>}
                  </div>
                </div>

                <button type="button" className="boton-primario mt-4 h-11 w-full text-[0.95rem]" onClick={escanear}>
                  <Icono nombre="escaner" tam={18} /> Escanear tarjeta
                </button>
              </>
            )}
            {fallo && <div className="mt-4"><Aviso tono="peligro" titulo="No se ha podido validar">{fallo}</Aviso></div>}
          </section>

          {resultado && (
            <section className={`rounded border-2 bg-carbon-2 p-5 ${colorResultado}`} aria-live="polite">
              <p className="font-titulo text-4xl font-extrabold uppercase leading-none">{RESULTADO_ACCESO[resultado.registro.resultado][0]}</p>
              <p className="mt-2 text-sm text-hueso">{resultado.motivo}</p>
              <p className="mt-3 font-mono text-[0.72rem] text-hueso-2">Registro nº {resultado.registro.id} · {formatoFechaHora(resultado.registro.fechaHora)} · {resultado.registro.puesto}</p>
            </section>
          )}
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="titulo-seccion">Registro de accesos</h2>
          <p className="flex items-center gap-2 text-[0.8rem] text-hueso-2"><Icono nombre="candado" tam={14} /> Solo lectura: nadie puede modificar un intento (RF-06)</p>
        </div>
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-linea text-[0.78rem] text-hueso-2">
              <tr><th className="px-4 py-2.5 font-medium">Fecha y hora</th><th className="px-4 py-2.5 font-medium">Puesto</th><th className="px-4 py-2.5 font-medium">Persona</th><th className="px-4 py-2.5 font-medium">Vigilante</th><th className="px-4 py-2.5 font-medium">Resultado</th></tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {s.accesos.consultarRegistro().slice(0, 12).map((r) => (
                <tr key={r.id} className={resultado?.registro.id === r.id ? 'bg-senal/[0.06]' : ''}>
                  <td className="tabular whitespace-nowrap px-4 py-2.5 font-mono text-[0.8rem] text-hueso-2">{formatoFechaHora(r.fechaHora)}</td>
                  <td className="px-4 py-2.5">{r.zona.nombre}</td>
                  <td className="px-4 py-2.5">{r.persona?.nombre ?? <span className="text-hueso-2">Desconocida</span>}</td>
                  <td className="px-4 py-2.5 text-hueso-2">{r.vigilante.nombre}</td>
                  <td className="px-4 py-2.5"><Estado texto={RESULTADO_ACCESO[r.resultado][0]} tono={RESULTADO_ACCESO[r.resultado][1]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
