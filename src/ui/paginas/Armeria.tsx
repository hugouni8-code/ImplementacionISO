import { useMemo, useState } from 'react';
import { etiquetaEstado, type ResultadoSalida } from '../../control/GestorLogistica';
import { EstadoAsignacion, EstadoMaterial, EstadoMision, RolEmpleado, formatoPeriodo, type Material } from '../../dominio';
import { mensajeDeError } from '../../sistema';
import { Cabecera, RequiereRol } from '../componentes/Cabecera';
import { Aviso, Estado } from '../componentes/Estado';
import { Icono } from '../componentes/Icono';
import { PiezaKit, TIPOS_KIT } from '../componentes/Kit';
import { Avatar } from '../componentes/Tarjeta';
import { ESTADO_ASIGNACION, ESTADO_MATERIAL, ESTADO_MISION } from '../etiquetas';
import { ir, parametro, useSistema } from '../useSistema';

export function Armeria() {
  const vista = parametro('vista') === 'recoger' ? 'recoger' : 'stock';
  return (
    <>
      <Cabecera titulo="Armería" refs={vista === 'stock' ? ['CU-09', 'RF-09', 'RF-08', 'CU-16'] : ['CU-10', 'CU-12', 'RF-10', 'RF-08', 'RN-04']}>
        {vista === 'stock'
          ? 'Todo el material de la base y a qué misión está reservado. Busca por estado, tipo o número de serie sin tener que llamar a logística.'
          : 'El encargado entrega el material previsto a cada operativo escaneando su etiqueta. Cada pieza encaja en el kit cuando queda «Asignada».'}
      </Cabecera>
      <div className="mb-6 flex gap-1 border-b border-linea" role="tablist">
        {[['stock', 'Stock por misiones'], ['recoger', 'Recoger material']].map(([id, nombre]) => (
          <a key={id} href={`#/armeria?vista=${id}`} role="tab" aria-selected={vista === id}
            className={`relative px-4 py-2.5 text-sm transition-colors ${vista === id ? 'text-hueso' : 'text-hueso-2 hover:text-hueso'}`}>
            {nombre}{vista === id && <span className="absolute inset-x-3 -bottom-px h-[2px] bg-senal" />}
          </a>
        ))}
      </div>
      {vista === 'stock' ? <Stock /> : <Recoger />}
    </>
  );
}

// ---------------------------------------------------------------------------------- CU-09

function Stock() {
  const s = useSistema();
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState<EstadoMaterial | ''>('');
  const [tipoId, setTipoId] = useState<number | ''>('');
  const encontrados = new Set(s.logistica.buscarMaterial({ texto, estado, tipoId }));

  const grupos = s.repo.misiones
    .filter((m) => m.estado !== EstadoMision.Borrador)
    .map((m) => ({
      m,
      filas: m.asignaciones.filter((a) => encontrados.has(a.material) && (m.estado === EstadoMision.Planificada || a.estado === EstadoAsignacion.Pendiente)),
    }))
    .filter((g) => g.filas.length > 0);
  const libres = [...encontrados].filter((mat) => !mat.asignaciones.some((a) => a.estado !== EstadoAsignacion.Devuelta && (a.mision.estado === EstadoMision.Planificada || a.estado === EstadoAsignacion.Pendiente)));
  const recuento = Object.values(EstadoMaterial).map((e) => [e, s.repo.materiales.filter((m) => m.estado === e).length] as const);

  return (
    <div className="space-y-6">
      <div className="panel grid gap-3 p-4 md:grid-cols-[minmax(0,1.6fr)_1fr_1fr]">
        <div className="relative">
          <Icono nombre="buscar" tam={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-hueso-2" />
          <input className="campo pl-9" placeholder="Número de serie, etiqueta o tipo" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar material" />
        </div>
        <select className="campo" value={estado} onChange={(e) => setEstado(e.target.value as EstadoMaterial | '')} aria-label="Estado">
          <option value="">Todos los estados</option>
          {Object.values(EstadoMaterial).map((e) => <option key={e} value={e}>{etiquetaEstado(e)}</option>)}
        </select>
        <select className="campo" value={tipoId} onChange={(e) => setTipoId(e.target.value ? Number(e.target.value) : '')} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          {s.repo.tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8rem] text-hueso-2 md:col-span-3">
          <span><span className="tabular text-hueso">{encontrados.size}</span> de {s.repo.materiales.length} elementos</span>
          {recuento.map(([e, n]) => <span key={e}>{ESTADO_MATERIAL[e][0]}: <span className="tabular text-hueso">{n}</span></span>)}
        </div>
      </div>

      {grupos.map(({ m, filas }) => (
        <section key={m.id} className="panel overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-linea px-4 py-3">
            <h3 className="font-medium text-hueso">{m.nombre}</h3>
            <Estado texto={ESTADO_MISION[m.estado][0]} tono={ESTADO_MISION[m.estado][1]} />
            <span className="tabular text-sm text-hueso-2">{formatoPeriodo(m.fechaInicio!, m.fechaFin!)}</span>
            {m.estado === EstadoMision.Finalizada && <span className="text-[0.8rem] text-peligro">Material pendiente de devolver (CU-16)</span>}
            <span className="ml-auto text-[0.8rem] text-hueso-2">{filas.length} {filas.length === 1 ? 'elemento' : 'elementos'}</span>
          </div>
          <FilasMaterial filas={filas.map((a) => ({ mat: a.material, asignacion: a.estado, quien: a.responsable.nombre }))} />
        </section>
      ))}

      <section className="panel overflow-hidden">
        <div className="flex items-center gap-4 border-b border-linea px-4 py-3">
          <h3 className="font-medium text-hueso">En el almacén, sin reservar</h3>
          <span className="ml-auto text-[0.8rem] text-hueso-2">{libres.length} {libres.length === 1 ? 'elemento' : 'elementos'}</span>
        </div>
        {libres.length ? <FilasMaterial filas={libres.map((mat) => ({ mat }))} /> : <p className="px-4 py-4 text-sm text-hueso-2">Ningún elemento sin reservar cumple la búsqueda.</p>}
      </section>
    </div>
  );
}

function FilasMaterial({ filas }: { filas: { mat: Material; asignacion?: EstadoAsignacion; quien?: string }[] }) {
  return (
    <ul className="divide-y divide-linea">
      {filas.map(({ mat, asignacion, quien }) => (
        <li key={mat.id} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 text-sm md:grid-cols-[28px_minmax(0,1.3fr)_140px_minmax(0,1fr)_auto]">
          <PiezaKit tipo={mat.tipo.nombre} tam={24} className="text-oliva-claro" />
          <span className="min-w-0 truncate">{mat.tipo.nombre} <span className="codigo text-hueso">{mat.codigoEtiqueta}</span></span>
          <span className="codigo hidden md:block">N/S {mat.numeroSerie}</span>
          <span className="hidden truncate text-hueso-2 md:block">{quien ?? '—'}</span>
          <span className="flex justify-end gap-1.5">
            {asignacion && <Estado texto={ESTADO_ASIGNACION[asignacion][0]} tono={ESTADO_ASIGNACION[asignacion][1]} />}
            <Estado texto={ESTADO_MATERIAL[mat.estado][0]} tono={ESTADO_MATERIAL[mat.estado][1]} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------------- CU-10

const POSICION: Record<string, string> = {
  'Casco balístico': 'left-[37%] top-0',
  'Gafas de visión nocturna': 'right-0 top-[6%]',
  'Radio táctica': 'left-0 top-[6%]',
  'Chaleco balístico': 'left-[37%] top-[36%]',
  'Fusil de asalto': 'left-0 top-[58%]',
  'Botiquín de combate': 'right-0 top-[58%]',
};

function Recoger() {
  const s = useSistema();
  const planificadas = s.repo.misiones.filter((m) => m.estado === EstadoMision.Planificada);
  const [misionId, setMisionId] = useState<number>(planificadas[0]?.id ?? 0);
  const mision = s.repo.mision(misionId) ?? planificadas[0];
  const [operativoId, setOperativoId] = useState<number>(mision?.personalAsignado[0]?.id ?? 0);
  const operativo = mision?.personalAsignado.find((e) => e.id === operativoId) ?? mision?.personalAsignado[0];
  const [etiqueta, setEtiqueta] = useState('');
  const [registro, setRegistro] = useState<(ResultadoSalida & { codigo: string })[]>([]);
  const [recienEntregado, setRecienEntregado] = useState<number | null>(null);
  const esEncargado = s.perfil.rol === RolEmpleado.EncargadoLogistica;

  const asignaciones = mision && operativo ? s.logistica.materialDe(mision, operativo) : [];
  const sugerencias = useMemo(() => {
    if (!mision || !operativo) return [];
    const previstas = asignaciones.filter((a) => a.estado === EstadoAsignacion.Prevista).map((a) => ({ codigo: a.material.codigoEtiqueta, nota: 'prevista' }));
    const tipoPrevisto = asignaciones.find((a) => a.estado === EstadoAsignacion.Prevista)?.material;
    const equivalente = tipoPrevisto && s.repo.materiales.find((m) => m.esEquivalenteA(tipoPrevisto) && m.estado === EstadoMaterial.Disponible
      && !asignaciones.some((a) => a.material === m) && m.estaDisponible(mision.fechaInicio!, mision.fechaFin!));
    const reparacion = s.repo.materiales.find((m) => m.estado === EstadoMaterial.EnReparacion);
    return [...previstas, ...(equivalente ? [{ codigo: equivalente.codigoEtiqueta, nota: 'equivalente · FA1' }] : []), ...(reparacion ? [{ codigo: reparacion.codigoEtiqueta, nota: 'en reparación · FE1' }] : [])];
  }, [s, mision, operativo, asignaciones]);

  if (!mision) return <Aviso tono="neutro" titulo="No hay misiones planificadas">Planifica una misión en la sala de mando para poder entregar su material.</Aviso>;

  function escanear(codigo: string) {
    if (!codigo.trim() || !operativo) return;
    try {
      const r = s.ejecutar(() => s.logistica.registrarSalida(mision!, operativo, codigo, s.perfil));
      setRegistro((l) => [{ ...r, codigo }, ...l].slice(0, 8));
      if (r.ok) setRecienEntregado(r.asignacion.id);
      setEtiqueta('');
    } catch (e) {
      setRegistro((l) => [{ ok: false as const, flujo: 'FE1' as const, mensaje: mensajeDeError(e).mensaje, codigo }, ...l]);
    }
  }

  const entregadas = asignaciones.filter((a) => a.estado === EstadoAsignacion.Entregada).length;

  return (
    <div className="space-y-5">
      {!esEncargado && <RequiereRol rol={RolEmpleado.EncargadoLogistica} accion="Registrar la salida de material" />}

      <div className="panel grid gap-4 p-4 md:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="mision">Misión</label>
          <select id="mision" className="campo" value={mision.id} onChange={(e) => { const m = s.repo.mision(Number(e.target.value))!; setMisionId(m.id); setOperativoId(m.personalAsignado[0]?.id ?? 0); setRegistro([]); }}>
            {planificadas.map((m) => <option key={m.id} value={m.id}>{m.nombre} · {formatoPeriodo(m.fechaInicio!, m.fechaFin!)}</option>)}
          </select>
        </div>
        <div>
          <span className="etiqueta">Operativo que recoge</span>
          <div className="flex flex-wrap gap-2">
            {mision.personalAsignado.map((e) => (
              <button key={e.id} type="button" onClick={() => { setOperativoId(e.id); setRegistro([]); }} aria-pressed={operativo?.id === e.id}
                className={`flex h-10 items-center gap-2 rounded border px-2.5 text-sm transition-colors ${operativo?.id === e.id ? 'border-senal bg-senal/10 text-hueso' : 'border-linea text-hueso-2 hover:border-oliva-claro'}`}>
                <Avatar nombre={e.nombre} tam={24} tono={operativo?.id === e.id ? 'senal' : 'oliva'} /> {e.nombre.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="panel p-4 sm:p-6" aria-label="Kit del operativo">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="titulo-seccion">Kit de {operativo?.nombre.split(' ')[0]}</h2>
            <span className="text-sm text-hueso-2"><span className="tabular text-hueso">{entregadas}</span> de {asignaciones.length} entregados</span>
          </div>
          <div className="relative mx-auto mt-4 aspect-[4/5] max-w-[440px]">
            <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <g fill="none" stroke="var(--linea-fuerte)" strokeWidth="1.6" strokeLinejoin="round">
                <circle cx="100" cy="38" r="20" />
                <path d="M74 66h52l14 10 10 64-12 4-10-48v70l-6 76h-16l-6-62-6 62h-16l-6-76v-70l-10 48-12-4 10-64Z" />
              </g>
              <g stroke="var(--linea)" strokeWidth="1" strokeDasharray="3 4">
                <path d="M100 18V10" /><path d="M40 38h40" /><path d="M120 38h40" /><path d="M100 96v14" /><path d="M40 162h30" /><path d="M130 162h30" />
              </g>
            </svg>
            {TIPOS_KIT.map((tipo) => {
              const a = asignaciones.find((x) => x.material.tipo.nombre === tipo);
              const entregada = a?.estado === EstadoAsignacion.Entregada;
              return (
                <div key={tipo} className={`absolute w-[26%] ${POSICION[tipo]}`}>
                  <div key={entregada ? `e-${a?.material.id}` : 'p'} className={`flex flex-col items-center rounded border p-2 text-center transition-colors ${!a ? 'border-dashed border-linea opacity-40' : entregada ? `border-oliva-claro bg-oliva/40 ${recienEntregado === a.id ? 'encaja' : ''}` : 'border-dashed border-hueso-2/50 bg-carbon/80'}`}>
                    <PiezaKit tipo={tipo} tam={40} className={entregada ? 'text-hueso' : 'text-hueso-2'} />
                    <span className="mt-1 text-[0.66rem] leading-tight text-hueso-2">{tipo}</span>
                    <span className={`codigo mt-0.5 text-[0.66rem] ${entregada ? 'text-hueso' : ''}`}>{a ? a.material.codigoEtiqueta : 'No previsto'}</span>
                    {entregada && <Icono nombre="check" tam={14} className="mt-0.5 text-ok" />}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <form className="panel p-4" onSubmit={(e) => { e.preventDefault(); escanear(etiqueta); }}>
            <label className="etiqueta" htmlFor="etiqueta">Etiqueta escaneada</label>
            <div className="flex gap-2">
              <input id="etiqueta" className="campo font-mono" placeholder="AMP-FUS-001" value={etiqueta} onChange={(e) => setEtiqueta(e.target.value.toUpperCase())} disabled={!esEncargado} autoComplete="off" />
              <button type="submit" className="boton-primario h-10 shrink-0" disabled={!esEncargado || !etiqueta.trim()}><Icono nombre="escaner" tam={17} /> Escanear</button>
            </div>
            <p className="mt-3 text-[0.78rem] text-hueso-2">Para simular el lector, toca una etiqueta:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sugerencias.map((g) => (
                <button key={g.codigo} type="button" disabled={!esEncargado} onClick={() => escanear(g.codigo)}
                  className="rounded-sm border border-linea px-2 py-1 font-mono text-[0.72rem] text-hueso transition-colors hover:border-senal disabled:opacity-40">
                  {g.codigo} <span className="text-hueso-2">· {g.nota}</span>
                </button>
              ))}
              {sugerencias.length === 0 && <span className="text-[0.8rem] text-ok">Todo el material de {operativo?.nombre.split(' ')[0]} está entregado.</span>}
            </div>
          </form>

          <div className="space-y-2" aria-live="polite">
            {registro.map((r, i) => (
              <Aviso key={i} tono={r.ok ? (r.flujo === 'FA1' ? 'aviso' : 'ok') : 'peligro'} titulo={r.ok ? (r.flujo === 'FA1' ? 'Sustituido por un equivalente (FA1)' : 'Entregado') : 'No se entrega (FE1)'}>
                {r.mensaje}
              </Aviso>
            ))}
          </div>

          {entregadas === asignaciones.length && asignaciones.length > 0 && (
            <Aviso tono="ok" titulo="Entrega completa (paso 8)">Todo el material previsto de {operativo?.nombre} ha quedado «Asignado» a {mision.nombre}, con fecha, hora y encargado.</Aviso>
          )}
          <button type="button" className="boton-fantasma" onClick={() => ir('armeria?vista=stock')}>Ver el stock <Icono nombre="flecha" tam={16} /></button>
        </section>
      </div>
    </div>
  );
}
