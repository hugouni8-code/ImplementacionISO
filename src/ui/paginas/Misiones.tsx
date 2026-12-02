import { useMemo, useState } from 'react';
import { EstadoMision, RolEmpleado, formatoPeriodo, inicioDelDia, sumarDias, type Mision } from '../../dominio';
import { Cabecera, RequiereRol } from '../componentes/Cabecera';
import { Estado } from '../componentes/Estado';
import { Icono } from '../componentes/Icono';
import { Avatar } from '../componentes/Tarjeta';
import { ESTADO_ASIGNACION, ESTADO_MISION, RIESGO, codigoMision } from '../etiquetas';
import { ir, parametro, useSistema } from '../useSistema';

export function Misiones() {
  const s = useSistema();
  const [abierta, setAbierta] = useState<number | null>(() => Number(parametro('id')) || null);
  const esComandante = s.perfil.rol === RolEmpleado.Comandante;
  const orden = { [EstadoMision.Borrador]: 0, [EstadoMision.Planificada]: 1, [EstadoMision.Finalizada]: 2 };
  const misiones = [...s.repo.misiones].sort((a, b) => orden[a.estado] - orden[b.estado] || (a.fechaInicio?.getTime() ?? 0) - (b.fechaInicio?.getTime() ?? 0));

  return (
    <>
      <Cabecera titulo="Sala de mando" refs={['CU-14', 'RF-14', 'RN-04', 'RF-17']}
        acciones={esComandante && (
          <button type="button" className="boton-primario h-10 px-4" onClick={() => ir('misiones/planificar')}>
            <Icono nombre="mas" tam={17} /> Planificar misión
          </button>
        )}>
        Las misiones de la agencia y sus recursos. Ningún empleado, vehículo o material puede estar en dos misiones que coincidan en fechas.
      </Cabecera>

      {!esComandante && <div className="mb-6"><RequiereRol rol={RolEmpleado.Comandante} accion="Planificar misiones" /></div>}

      <LineaTemporal misiones={misiones} alElegir={setAbierta} />

      <section className="mt-8">
        <h2 className="titulo-seccion mb-3">Todas las misiones</h2>
        <div className="panel divide-y divide-linea overflow-hidden">
          {misiones.map((m) => (
            <FilaMision key={m.id} m={m} abierta={abierta === m.id} alternar={() => setAbierta(abierta === m.id ? null : m.id)}
              puedeRetomar={esComandante && m.estado === EstadoMision.Borrador && m.comandante.id === s.perfil.id} />
          ))}
        </div>
      </section>
    </>
  );
}

/** Calendario de las próximas semanas: cada misión es una barra entre sus fechas. */
function LineaTemporal({ misiones, alElegir }: { misiones: Mision[]; alElegir: (id: number) => void }) {
  const hoy = inicioDelDia(new Date());
  const desde = sumarDias(hoy, -3);
  const dias = 31;
  const dia = 24 * 3600 * 1000;
  const visibles = useMemo(() => misiones.filter((m) => m.fechaInicio && m.fechaFin && m.fechaFin >= desde && m.fechaInicio <= sumarDias(desde, dias)), [misiones, desde]);
  const pos = (d: Date) => Math.min(Math.max((d.getTime() - desde.getTime()) / (dias * dia), 0), 1) * 100;

  return (
    <section className="panel p-4 sm:p-5" aria-label="Calendario de misiones">
      <div className="flex items-baseline justify-between">
        <h2 className="titulo-seccion">Próximas semanas</h2>
        <p className="text-[0.8rem] text-hueso-2">Del {desde.getDate()}/{desde.getMonth() + 1} al {sumarDias(desde, dias - 1).getDate()}/{sumarDias(desde, dias - 1).getMonth() + 1}</p>
      </div>
      <div className="relative mt-4 overflow-x-auto">
        <div className="relative min-w-[720px]">
          <div className="flex border-b border-linea pb-1">
            {Array.from({ length: dias }, (_, i) => {
              const d = sumarDias(desde, i);
              const esHoy = d.getTime() === hoy.getTime();
              return (
                <span key={i} className={`flex-1 text-center font-mono text-[0.65rem] ${esHoy ? 'text-senal' : d.getDay() === 0 || d.getDay() === 6 ? 'text-hueso-2/50' : 'text-hueso-2'}`}>
                  {d.getDate()}
                </span>
              );
            })}
          </div>
          <div className="relative" style={{ height: Math.max(visibles.length, 1) * 40 + 12 }}>
            <span className="absolute inset-y-0 w-px bg-senal/70" style={{ left: `${pos(hoy)}%` }} aria-hidden="true" />
            {visibles.map((m, i) => {
              const izq = pos(m.fechaInicio!);
              const ancho = Math.max(pos(m.fechaFin!) - izq, 2);
              const estilo = m.estado === EstadoMision.Planificada ? 'bg-senal/15 border-senal text-hueso'
                : m.estado === EstadoMision.Borrador ? 'border-dashed border-hueso-2/60 text-hueso-2' : 'border-oliva-claro/50 bg-oliva/20 text-hueso-2';
              return (
                <button key={m.id} type="button" onClick={() => alElegir(m.id)}
                  className={`absolute flex h-8 items-center gap-2 overflow-hidden rounded border px-2 text-left text-[0.8rem] transition-colors hover:bg-senal/25 ${estilo}`}
                  style={{ left: `${izq}%`, width: `${ancho}%`, top: 8 + i * 40, transitionDuration: 'var(--dur)' }}
                  title={`${m.nombre} · ${formatoPeriodo(m.fechaInicio!, m.fechaFin!)}`}>
                  {ancho >= 12 && <span className="truncate font-medium">{m.nombre}</span>}
                  {ancho >= 12 && <span className="hidden shrink-0 font-mono text-[0.7rem] opacity-80 sm:inline">{m.personalAsignado.length} pers.</span>}
                </button>
              );
            })}
            {visibles.map((m, i) => {
              const izq = pos(m.fechaInicio!);
              const ancho = Math.max(pos(m.fechaFin!) - izq, 2);
              return ancho < 12 ? (
                <span key={`e-${m.id}`} className="pointer-events-none absolute flex h-8 items-center whitespace-nowrap pl-2 text-[0.8rem] text-hueso-2" style={{ left: `${izq + ancho}%`, top: 8 + i * 40 }}>
                  {m.nombre} <span className="ml-2 font-mono text-[0.7rem] opacity-80">{m.estado === EstadoMision.Borrador ? 'borrador' : `${m.personalAsignado.length} pers.`}</span>
                </span>
              ) : null;
            })}
            {visibles.length === 0 && <p className="pt-3 text-sm text-hueso-2">No hay misiones en estas fechas.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function FilaMision({ m, abierta, alternar, puedeRetomar }: { m: Mision; abierta: boolean; alternar: () => void; puedeRetomar: boolean }) {
  const [estado, tono] = ESTADO_MISION[m.estado];
  return (
    <article className={abierta ? 'bg-carbon-3/60' : ''}>
      <button type="button" onClick={alternar} aria-expanded={abierta}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 text-left transition-colors hover:bg-carbon-3 md:grid-cols-[110px_minmax(0,1.4fr)_150px_130px_minmax(0,1fr)_24px]"
        style={{ transitionDuration: 'var(--dur)' }}>
        <span className="codigo hidden md:block">{codigoMision(m.id)}</span>
        <span className="min-w-0">
          <span className="block truncate font-medium text-hueso">{m.nombre}</span>
          <span className="block truncate text-[0.8rem] text-hueso-2">{m.objetivo}</span>
        </span>
        <span className="flex flex-wrap items-center gap-1.5">
          <Estado texto={estado} tono={tono} />
          {m.notificacionPendiente && <Estado texto="Aviso pendiente" tono="peligro" />}
        </span>
        <span className="tabular text-sm text-hueso-2">{m.fechaInicio && m.fechaFin ? formatoPeriodo(m.fechaInicio, m.fechaFin) : '—'}</span>
        <span className="hidden truncate text-sm text-hueso-2 md:block">{m.comandante.nombre}</span>
        <Icono nombre="flecha" tam={16} className={`hidden text-hueso-2 transition-transform md:block ${abierta ? 'rotate-90' : ''}`} />
      </button>

      {abierta && (
        <div className="grid gap-6 border-t border-linea px-4 py-5 lg:grid-cols-[1fr_1fr_1.4fr]">
          <div>
            <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Datos</h3>
            <dl className="space-y-1.5 text-sm">
              <div className="flex gap-2"><dt className="w-28 text-hueso-2">Riesgo</dt><dd>{m.nivelRiesgo ? <Estado texto={RIESGO[m.nivelRiesgo][0]} tono={RIESGO[m.nivelRiesgo][1]} /> : '—'}</dd></div>
              <div className="flex gap-2"><dt className="w-28 text-hueso-2">Comandante</dt><dd>{m.comandante.nombre}</dd></div>
              <div className="flex gap-2"><dt className="w-28 text-hueso-2">Vehículos</dt><dd>{m.vehiculos.map((v) => `${v.modelo} ${v.matricula}`).join(', ') || 'Ninguno'}</dd></div>
              {m.notificacionPendiente && <div className="flex gap-2"><dt className="w-28 text-hueso-2">Avisos</dt><dd className="text-peligro">Algún operativo no ha recibido el correo (FE2): avisar por otro canal.</dd></div>}
            </dl>
            {puedeRetomar && (
              <button type="button" className="boton-primario mt-4" onClick={() => ir(`misiones/planificar?id=${m.id}`)}>
                Continuar la planificación <Icono nombre="flecha" tam={16} />
              </button>
            )}
          </div>
          <div>
            <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Personal ({m.personalAsignado.length})</h3>
            {m.personalAsignado.length === 0 ? <p className="text-sm text-hueso-2">Sin personal todavía: la misión está en borrador (FA1).</p> : (
              <ul className="space-y-2">
                {m.personalAsignado.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-sm"><Avatar nombre={e.nombre} tam={24} /> {e.nombre} <span className="text-hueso-2">· {e.rango.nombre}</span></li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Material ({m.asignaciones.length})</h3>
            {m.asignaciones.length === 0 ? <p className="text-sm text-hueso-2">Sin material asignado.</p> : (
              <ul className="divide-y divide-linea rounded border border-linea">
                {m.asignaciones.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="min-w-0 truncate">{a.material.tipo.nombre} <span className="codigo">{a.material.codigoEtiqueta}</span></span>
                    <span className="flex shrink-0 items-center gap-2 text-[0.8rem] text-hueso-2">{a.responsable.nombre.split(' ')[0]} <Estado texto={ESTADO_ASIGNACION[a.estado][0]} tono={ESTADO_ASIGNACION[a.estado][1]} /></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
