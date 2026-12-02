import { useEffect, useMemo, useRef, useState } from 'react';
import type { Conflicto, DatosFormulario, IntentoAviso } from '../../control/GestorMisiones';
import {
  EstadoMision, NivelRiesgo, RolEmpleado, formatoPeriodo, inicioDelDia, sumarDias,
  type Empleado, type ErrorCampo, type Material, type Mision, type Vehiculo,
} from '../../dominio';
import { mensajeDeError } from '../../sistema';
import { Cabecera, RequiereRol } from '../componentes/Cabecera';
import { Aviso, Estado, Ref } from '../componentes/Estado';
import { Icono } from '../componentes/Icono';
import { PiezaKit } from '../componentes/Kit';
import { Avatar, Galones } from '../componentes/Tarjeta';
import { RIESGO, codigoMision } from '../etiquetas';
import { ir, parametro, useSistema } from '../useSistema';

type Paso = 'datos' | 'decidir' | 'recursos' | 'resumen' | 'resultado' | 'borrador' | 'cancelada' | 'sinRecursos';

/** Una línea de la traza: los mensajes son los del diagrama de secuencia del CU-14. */
interface Linea { de?: string; a?: string; msg: string; tipo: 'llamada' | 'respuesta' | 'fragmento' }

const PASOS: { id: Paso[]; titulo: string; refs: string }[] = [
  { id: ['datos'], titulo: 'Datos de la misión', refs: 'Pasos 1–4 · FE1' },
  { id: ['decidir', 'borrador'], titulo: '¿Asignar recursos ahora?', refs: 'FA1' },
  { id: ['recursos', 'sinRecursos'], titulo: 'Recursos disponibles', refs: 'Pasos 5–7 · FA2 · FA4' },
  { id: ['resumen', 'cancelada'], titulo: 'Resumen y confirmación', refs: 'Pasos 8–10 · FA3' },
  { id: ['resultado'], titulo: 'Aviso a los operativos', refs: 'Pasos 11–12 · FE2' },
];

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const F = ':FormularioMision', G = ':GestorMisiones', M = ':Misión';

export function PlanificarMision() {
  const s = useSistema();
  const idRetomar = Number(parametro('id')) || null;
  const hoy = inicioDelDia(new Date());

  const [paso, setPaso] = useState<Paso>(idRetomar ? 'recursos' : 'datos');
  const [misionId, setMisionId] = useState<number | null>(idRetomar);
  const [form, setForm] = useState<DatosFormulario>({ nombre: '', objetivo: '', nivelRiesgo: '', fechaInicio: iso(sumarDias(hoy, 3)), fechaFin: iso(sumarDias(hoy, 5)) });
  const [errores, setErrores] = useState<ErrorCampo[]>([]);
  const [selPersonal, setSelPersonal] = useState<number[]>([]);
  const [selVehiculos, setSelVehiculos] = useState<number[]>([]);
  const [selMaterial, setSelMaterial] = useState<{ materialId: number; responsableId: number }[]>([]);
  const [conflictos, setConflictos] = useState<Conflicto[] | null>(null);
  const [resultado, setResultado] = useState<{ intentos: IntentoAviso[]; sinNotificar: string[] } | null>(null);
  const [fallo, setFallo] = useState<{ regla: string | null; mensaje: string } | null>(null);
  const [traza, setTraza] = useState<Linea[]>(() => idRetomar ? [{ tipo: 'fragmento', msg: `Se retoma el borrador ${codigoMision(idRetomar)} desde el paso 5 (FA1)` }] : []);
  const anotar = (...l: Linea[]) => setTraza((t) => [...t, ...l]);

  const mision = misionId ? s.repo.mision(misionId) ?? null : null;
  const esComandante = s.perfil.rol === RolEmpleado.Comandante;

  if (!esComandante && (paso === 'datos' || paso === 'decidir')) {
    return (
      <>
        <Cabecera titulo="Planificar misión" refs={['CU-14', 'RN-01']} />
        <RequiereRol rol={RolEmpleado.Comandante} accion="Planificar una misión" />
      </>
    );
  }
  if (idRetomar && (!mision || (mision.estado !== EstadoMision.Borrador && paso === 'recursos'))) {
    return (
      <>
        <Cabecera titulo="Planificar misión" />
        <Aviso tono="alerta" titulo="Esa misión ya no está en borrador">Solo se puede retomar la planificación de una misión en «Borrador».</Aviso>
        <button type="button" className="boton-secundario mt-4" onClick={() => ir('misiones')}><Icono nombre="atras" tam={16} /> Volver a la sala de mando</button>
      </>
    );
  }

  // ------------------------------------------------------------------ pasos 3-4 (FE1)
  function enviarDatos(ev: React.FormEvent) {
    ev.preventDefault();
    const r = s.ejecutar(() => s.misiones.crearMision(form, s.perfil));
    const lineas: Linea[] = [
      { de: 'Comandante', a: F, msg: 'introducirDatos(nombre, objetivo, nivelRiesgo, inicio, fin)', tipo: 'llamada' },
      { de: F, a: G, msg: 'crearMision(datos)', tipo: 'llamada' },
      { de: G, a: M, msg: '«create»(datos)', tipo: 'llamada' },
      { de: G, a: M, msg: 'validarDatos()', tipo: 'llamada' },
      { de: M, a: G, msg: `válidos = ${r.ok}`, tipo: 'respuesta' },
    ];
    if (!r.ok) {
      lineas.push({ tipo: 'fragmento', msg: 'opt [datos incompletos o fechas incoherentes] (FE1)' }, { de: G, a: M, msg: '«destroy»', tipo: 'llamada' }, { de: F, a: 'Comandante', msg: 'señala los campos erróneos', tipo: 'respuesta' });
      setErrores(r.errores);
    } else {
      lineas.push({ de: G, a: F, msg: `misión ${codigoMision(r.mision!.id)} en «Borrador» [RF-14]`, tipo: 'respuesta' }, { de: F, a: 'Comandante', msg: '¿asignar recursos ahora?', tipo: 'respuesta' });
      setErrores([]);
      setMisionId(r.mision!.id);
      setPaso('decidir');
    }
    anotar(...lineas);
  }

  // ------------------------------------------------------------------ FA1 / paso 5 / FA4
  function decidir(asignarAhora: boolean) {
    anotar({ de: 'Comandante', a: F, msg: `responder(asignarAhora = ${asignarAhora})`, tipo: 'llamada' });
    if (!asignarAhora) {
      anotar({ tipo: 'fragmento', msg: 'break [no asigna recursos ahora] (FA1)' }, { de: F, a: 'Comandante', msg: 'misión guardada como «Borrador»', tipo: 'respuesta' });
      setPaso('borrador');
      return;
    }
    const d = s.misiones.consultarDisponibles(mision!);
    anotar(...trazaDisponibles(d.material.length, d.personal.length, d.vehiculos.length));
    if (!s.misiones.hayRecursosDisponibles(d)) {
      anotar({ tipo: 'fragmento', msg: 'break [no hay recursos disponibles] (FA4)' });
      setPaso('sinRecursos');
    } else setPaso('recursos');
  }

  // ------------------------------------------------------------------ selección
  const seleccion = () => ({
    personal: selPersonal.map((id) => s.repo.empleado(id)!).filter(Boolean),
    vehiculos: selVehiculos.map((id) => s.repo.vehiculo(id)!).filter(Boolean),
    material: selMaterial.map(({ materialId, responsableId }) => ({ material: s.repo.material(materialId)!, responsable: s.repo.empleado(responsableId)! })),
  });

  function alternarPersonal(id: number) {
    setConflictos(null);
    if (selPersonal.includes(id)) {
      const resto = selPersonal.filter((x) => x !== id);
      setSelPersonal(resto);
      setSelMaterial((ms) => ms.flatMap((m) => m.responsableId !== id ? [m] : resto.length ? [{ ...m, responsableId: resto[0] }] : []));
    } else setSelPersonal([...selPersonal, id]);
  }
  function alternarVehiculo(id: number) {
    setConflictos(null);
    setSelVehiculos((vs) => vs.includes(id) ? vs.filter((x) => x !== id) : [...vs, id]);
  }
  function alternarMaterial(id: number) {
    setConflictos(null);
    setSelMaterial((ms) => ms.some((m) => m.materialId === id) ? ms.filter((m) => m.materialId !== id) : [...ms, { materialId: id, responsableId: selPersonal[0] }]);
  }

  function comprobar() {
    const sel = seleccion();
    const c = s.misiones.comprobarSeleccion(mision!, sel);
    anotar(
      { de: 'Comandante', a: F, msg: `seleccionarRecursos(${sel.personal.length} pers., ${sel.vehiculos.length} veh., ${sel.material.length} mat.)`, tipo: 'llamada' },
      { de: F, a: G, msg: 'comprobarSeleccion(recursos)', tipo: 'llamada' },
      { tipo: 'fragmento', msg: `loop [para cada recurso seleccionado] ×${sel.personal.length + sel.vehiculos.length + sel.material.length}` },
      { de: G, a: ':Material / :Empleado / :Vehículo', msg: 'estaDisponible(inicio, fin)', tipo: 'llamada' },
    );
    if (c.length) {
      anotar({ tipo: 'fragmento', msg: `opt [hay conflictos] (FA2) · ${c.length}` }, { de: G, a: ':Material', msg: 'esEquivalenteA(enConflicto)', tipo: 'llamada' }, { de: G, a: F, msg: 'conflictos + alternativas', tipo: 'respuesta' });
      setConflictos(c);
      return;
    }
    anotar({ de: G, a: F, msg: 'sin conflictos', tipo: 'respuesta' }, { de: F, a: 'Comandante', msg: 'resumen de la misión', tipo: 'respuesta' });
    setConflictos([]);
    setPaso('resumen');
  }

  function sustituir(c: Conflicto, idNuevo: number) {
    if (c.tipo === 'personal') {
      setSelPersonal((ps) => ps.map((x) => x === c.id ? idNuevo : x));
      setSelMaterial((ms) => ms.map((m) => m.responsableId === c.id ? { ...m, responsableId: idNuevo } : m));
    } else if (c.tipo === 'vehiculo') setSelVehiculos((vs) => vs.map((x) => x === c.id ? idNuevo : x));
    else setSelMaterial((ms) => ms.map((m) => m.materialId === c.id ? { ...m, materialId: idNuevo } : m));
    setConflictos((cs) => cs && cs.filter((x) => x !== c));
    anotar({ de: 'Comandante', a: F, msg: `cambia ${c.nombre} por una alternativa (FA2 vuelve al paso 6)`, tipo: 'llamada' });
  }

  // ------------------------------------------------------------------ pasos 9-12 (FA3, FE2)
  function confirmar() {
    const sel = seleccion();
    anotar({ de: 'Comandante', a: F, msg: 'confirmar(acepta = true)', tipo: 'llamada' }, { de: F, a: G, msg: 'confirmarAsignacion(recursos)', tipo: 'llamada' });
    try {
      const r = s.ejecutar(() => s.misiones.confirmarAsignacion(mision!, sel, s.perfil));
      const porOperativo = sel.personal.map((e) => r.intentos.filter((i) => i.operativo === e.nombre));
      anotar(
        { tipo: 'fragmento', msg: `loop [para cada empleado seleccionado] ×${sel.personal.length}` }, { de: G, a: M, msg: 'asignarPersonal(e)', tipo: 'llamada' },
        { tipo: 'fragmento', msg: `loop [para cada vehículo seleccionado] ×${sel.vehiculos.length}` }, { de: G, a: M, msg: 'asignarVehiculo(v)', tipo: 'llamada' },
        { tipo: 'fragmento', msg: `loop [para cada material seleccionado] ×${sel.material.length}` }, { de: G, a: M, msg: 'asignarMaterial(m, e)', tipo: 'llamada' }, { de: M, a: ':AsignaciónMaterial', msg: '«create»(m, e) · «Prevista»', tipo: 'llamada' },
        { de: G, a: M, msg: `confirmarPlanificacion(${s.perfil.nombre.split(' ')[0]}) · RN-01 → «Planificada»`, tipo: 'llamada' },
        { tipo: 'fragmento', msg: `loop [para cada operativo asignado] ×${sel.personal.length}` },
        ...porOperativo.flatMap((intentos) => intentos.map((i): Linea => ({ de: G, a: 'ServidorCorreo', msg: `enviarAviso(${i.operativo.split(' ')[0]}) · intento ${i.intento} → ${i.entregado ? 'entregado' : 'sin respuesta'}`, tipo: 'llamada' }))),
      );
      if (r.sinNotificar.length) anotar({ tipo: 'fragmento', msg: 'opt [hay operativos sin notificar] (FE2)' }, { de: G, a: M, msg: 'marcarNotificacionPendiente()', tipo: 'llamada' });
      anotar({ de: G, a: F, msg: 'resultado (+ operativos sin notificar)', tipo: 'respuesta' }, { de: F, a: 'Comandante', msg: '«Misión planificada»', tipo: 'respuesta' });
      setResultado({ intentos: r.intentos, sinNotificar: r.sinNotificar.map((e) => e.nombre) });
      setFallo(null);
      setPaso('resultado');
    } catch (e) {
      const err = mensajeDeError(e);
      anotar({ tipo: 'fragmento', msg: `rechazado por ${err.regla ?? 'el sistema'}: se deshace todo, la misión sigue en «Borrador»` });
      setFallo(err);
    }
  }

  function noConfirmar() {
    anotar({ de: 'Comandante', a: F, msg: 'confirmar(acepta = false)', tipo: 'llamada' }, { tipo: 'fragmento', msg: 'break [no confirma] (FA3)' }, { de: F, a: 'Comandante', msg: 'asignación cancelada; misión en «Borrador»', tipo: 'respuesta' });
    setPaso('cancelada');
  }

  const indice = PASOS.findIndex((p) => p.id.includes(paso));

  return (
    <>
      <Cabecera titulo="Planificar misión" refs={['CU-14', 'RF-14', 'RN-04', 'RF-13', 'RF-17', 'RNF-03']}
        acciones={<button type="button" className="boton-fantasma" onClick={() => ir('misiones')}><Icono nombre="atras" tam={16} /> Sala de mando</button>}>
        El asistente sigue el diagrama de secuencia del caso de uso. A la derecha ves los mensajes que se intercambian los objetos en cada paso.
      </Cabecera>

      <div className="grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)_360px]">
        <ol className="flex gap-2 overflow-x-auto xl:flex-col xl:gap-0" aria-label="Pasos">
          {PASOS.map((p, i) => {
            const estado = i < indice ? 'hecho' : i === indice ? 'actual' : 'pendiente';
            return (
              <li key={p.titulo} className={`flex min-w-[170px] gap-3 py-2 xl:min-w-0 xl:py-3 ${estado === 'pendiente' ? 'opacity-50' : ''}`}>
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[0.72rem] ${estado === 'actual' ? 'border-senal bg-senal text-carbon' : estado === 'hecho' ? 'border-oliva-claro text-oliva-claro' : 'border-linea-fuerte text-hueso-2'}`}>
                  {estado === 'hecho' ? <Icono nombre="check" tam={13} /> : i + 1}
                </span>
                <span>
                  <span className={`block text-sm ${estado === 'actual' ? 'font-medium text-hueso' : 'text-hueso-2'}`}>{p.titulo}</span>
                  <span className="block font-mono text-[0.68rem] text-hueso-2">{p.refs}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <section className="min-w-0">
          {mision && paso !== 'datos' && <ResumenMision m={mision} />}

          {paso === 'datos' && <FormularioDatos form={form} setForm={setForm} errores={errores} onSubmit={enviarDatos} hoy={hoy} />}

          {paso === 'decidir' && (
            <div className="panel p-5">
              <h2 className="titulo-seccion">¿Asignas los recursos ahora?</h2>
              <p className="mt-2 max-w-[60ch] text-sm text-hueso-2">La misión ya está guardada en borrador. Si aún no sabes quién va, puedes dejarla así y retomarla más tarde desde el paso 5.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" className="boton-primario h-10 px-4" onClick={() => decidir(true)}>Asignar recursos ahora <Icono nombre="flecha" tam={16} /></button>
                <button type="button" className="boton-secundario h-10 px-4" onClick={() => decidir(false)}>Guardar como borrador</button>
              </div>
            </div>
          )}

          {paso === 'recursos' && mision && (
            <SeleccionRecursos mision={mision} selPersonal={selPersonal} selVehiculos={selVehiculos} selMaterial={selMaterial}
              alternarPersonal={alternarPersonal} alternarVehiculo={alternarVehiculo} alternarMaterial={alternarMaterial}
              cambiarResponsable={(mid, rid) => setSelMaterial((ms) => ms.map((m) => m.materialId === mid ? { ...m, responsableId: rid } : m))}
              conflictos={conflictos} sustituir={sustituir} comprobar={comprobar}
              guardarBorrador={() => { anotar({ tipo: 'fragmento', msg: 'El comandante sale: la misión queda en «Borrador» (FA1)' }); setPaso('borrador'); }} />
          )}

          {paso === 'resumen' && mision && (
            <div className="space-y-5">
              <ResumenSeleccion sel={seleccion()} />
              <div className="panel flex flex-wrap items-center justify-between gap-4 p-4">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" className="size-4 accent-[var(--senal)]" checked={s.correo.caido}
                    onChange={(e) => s.ejecutar(() => { s.correo.caido = e.target.checked; })} />
                  <span><span className="text-hueso">Simular caída del servidor de correo</span> <span className="text-hueso-2">· para ver la excepción FE2</span></span>
                </label>
                <span className="flex items-center gap-2 text-[0.8rem] text-hueso-2"><span className={`size-2 rounded-full ${s.correo.caido ? 'bg-peligro' : 'bg-ok'}`} />{s.correo.caido ? 'No responde' : 'En línea'}</span>
              </div>
              {fallo && <Aviso tono="peligro" titulo={`No se ha podido planificar${fallo.regla ? ` (${fallo.regla})` : ''}`}>{fallo.mensaje} No se ha guardado ninguna asignación: la misión sigue en «Borrador».</Aviso>}
              <div className="flex flex-wrap gap-3">
                <button type="button" className="boton-primario h-10 px-4" onClick={confirmar}><Icono nombre="check" tam={16} /> Confirmar la asignación</button>
                <button type="button" className="boton-secundario h-10 px-4" onClick={noConfirmar}>No confirmar</button>
                <button type="button" className="boton-fantasma h-10" onClick={() => setPaso('recursos')}><Icono nombre="atras" tam={16} /> Cambiar recursos</button>
              </div>
            </div>
          )}

          {paso === 'resultado' && resultado && mision && <Resultado m={mision} intentos={resultado.intentos} sinNotificar={resultado.sinNotificar} />}

          {(paso === 'borrador' || paso === 'cancelada' || paso === 'sinRecursos') && mision && (
            <div className="space-y-4">
              <Aviso tono={paso === 'sinRecursos' ? 'alerta' : 'neutro'}
                titulo={paso === 'borrador' ? 'Misión guardada como borrador (FA1)' : paso === 'cancelada' ? 'Asignación cancelada (FA3)' : 'No hay recursos disponibles en esas fechas (FA4)'}>
                {paso === 'cancelada' ? 'No se ha asignado nada. ' : ''}{mision.nombre} queda en «Borrador». Puedes retomarla desde la sala de mando con «Continuar la planificación».
              </Aviso>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="boton-primario" onClick={() => ir(`misiones?id=${mision.id}`)}>Ver en la sala de mando</button>
                <button type="button" className="boton-secundario" onClick={() => ir(`misiones/planificar?nueva=${Date.now()}`)}>Planificar otra misión</button>
              </div>
            </div>
          )}
        </section>

        <Traza lineas={traza} />
      </div>
    </>
  );
}

function trazaDisponibles(nm: number, np: number, nv: number): Linea[] {
  return [
    { de: F, a: G, msg: 'consultarDisponibles(inicio, fin)', tipo: 'llamada' },
    { tipo: 'fragmento', msg: `loop [para cada material] ×${nm}` }, { de: G, a: ':Material', msg: 'estaDisponible(inicio, fin)', tipo: 'llamada' },
    { tipo: 'fragmento', msg: `loop [para cada empleado] ×${np}` }, { de: G, a: ':Empleado', msg: 'estaDisponible(inicio, fin)', tipo: 'llamada' },
    { tipo: 'fragmento', msg: `loop [para cada vehículo] ×${nv}` }, { de: G, a: ':Vehículo', msg: 'estaDisponible(inicio, fin)', tipo: 'llamada' },
    { de: G, a: F, msg: 'recursos disponibles [RNF-03]', tipo: 'respuesta' },
  ];
}

/** Panel lateral con los mensajes en el orden del diagrama de secuencia. */
function Traza({ lineas }: { lineas: Linea[] }) {
  const lista = useRef<HTMLOListElement>(null);
  useEffect(() => { lista.current?.scrollTo({ top: lista.current.scrollHeight }); }, [lineas.length]);
  return (
    <aside className="xl:sticky xl:top-[84px] xl:self-start" aria-label="Traza de la secuencia">
      <div className="panel overflow-hidden">
        <div className="border-b border-linea px-4 py-3">
          <h2 className="titulo-seccion">Traza de la secuencia</h2>
          <p className="mt-1 text-[0.78rem] text-hueso-2">Mensajes del diagrama de secuencia del CU-14, en el orden en que se ejecutan.</p>
        </div>
        <ol ref={lista} className="max-h-[60vh] space-y-1 overflow-y-auto scroll-smooth px-4 py-3 font-mono text-[0.72rem] leading-relaxed">
          {lineas.length === 0 && <li className="text-hueso-2">Aún no se ha enviado ningún mensaje.</li>}
          {lineas.map((l, i) => l.tipo === 'fragmento' ? (
            <li key={i} className="mt-2 rounded-sm border border-senal/30 bg-senal/[0.06] px-2 py-1 text-senal">{l.msg}</li>
          ) : (
            <li key={i} className={l.tipo === 'respuesta' ? 'text-hueso-2' : 'text-hueso'}>
              <span className="text-oliva-claro">{l.de}</span> {l.tipo === 'respuesta' ? '⇢' : '→'} <span className="text-oliva-claro">{l.a}</span>
              <span className="block pl-3">{l.msg}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

function ResumenMision({ m }: { m: Mision }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded border border-linea bg-carbon-3/70 px-4 py-3 text-sm">
      <span className="codigo">{codigoMision(m.id)}</span>
      <span className="font-medium text-hueso">{m.nombre}</span>
      <span className="tabular text-hueso-2">{m.fechaInicio && m.fechaFin ? formatoPeriodo(m.fechaInicio, m.fechaFin) : ''}</span>
      {m.nivelRiesgo && <Estado texto={RIESGO[m.nivelRiesgo][0]} tono={RIESGO[m.nivelRiesgo][1]} />}
      <Estado texto={m.estado === EstadoMision.Planificada ? 'Planificada' : 'Borrador'} tono={m.estado === EstadoMision.Planificada ? 'senal' : 'neutro'} />
    </div>
  );
}

function FormularioDatos({ form, setForm, errores, onSubmit, hoy }: {
  form: DatosFormulario; setForm: (f: DatosFormulario) => void; errores: ErrorCampo[]; onSubmit: (e: React.FormEvent) => void; hoy: Date;
}) {
  const err = (c: ErrorCampo['campo']) => errores.filter((e) => e.campo === c).map((e) => e.mensaje).join(' ');
  const campo = (c: ErrorCampo['campo']) => `campo ${err(c) ? 'campo-error' : ''}`;
  return (
    <form onSubmit={onSubmit} noValidate className="panel p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="titulo-seccion">Datos de la misión</h2>
        <button type="button" className="boton-fantasma h-8 text-[0.8rem]"
          onClick={() => setForm({ ...form, nombre: 'Operación Tramontana', objetivo: 'Proteger el traslado de unas pruebas al juzgado central.', nivelRiesgo: NivelRiesgo.Medio })}>
          Rellenar con un ejemplo
        </button>
      </div>
      {errores.length > 0 && <div className="mt-4"><Aviso tono="peligro" titulo={`Revisa ${errores.length === 1 ? 'un campo' : `${errores.length} campos`} (FE1)`}>No se ha guardado nada. Corrige lo marcado y vuelve a enviar.</Aviso></div>}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="etiqueta" htmlFor="nombre">Nombre</label>
          <input id="nombre" className={campo('nombre')} value={form.nombre} placeholder="Operación…" onChange={(e) => setForm({ ...form, nombre: e.target.value })} aria-invalid={!!err('nombre')} />
          {err('nombre') && <p className="mt-1 text-[0.8rem] text-peligro">{err('nombre')}</p>}
        </div>
        <div className="md:col-span-2">
          <label className="etiqueta" htmlFor="objetivo">Objetivo</label>
          <textarea id="objetivo" rows={2} className={`${campo('objetivo')} h-auto py-2`} value={form.objetivo} onChange={(e) => setForm({ ...form, objetivo: e.target.value })} aria-invalid={!!err('objetivo')} />
          {err('objetivo') && <p className="mt-1 text-[0.8rem] text-peligro">{err('objetivo')}</p>}
        </div>
        <fieldset className="md:col-span-2">
          <legend className="etiqueta">Nivel de riesgo</legend>
          <div className="flex flex-wrap gap-2">
            {[NivelRiesgo.Bajo, NivelRiesgo.Medio, NivelRiesgo.Alto].map((n) => (
              <label key={n} className={`flex h-10 cursor-pointer items-center gap-2 rounded border px-4 text-sm transition-colors ${form.nivelRiesgo === n ? 'border-senal bg-senal/10 text-hueso' : 'border-linea text-hueso-2 hover:border-oliva-claro'}`}>
                <input type="radio" name="riesgo" className="sr-only" checked={form.nivelRiesgo === n} onChange={() => setForm({ ...form, nivelRiesgo: n })} />
                {n}
              </label>
            ))}
          </div>
          {err('nivelRiesgo') && <p className="mt-1 text-[0.8rem] text-peligro">{err('nivelRiesgo')}</p>}
        </fieldset>
        <div>
          <label className="etiqueta" htmlFor="inicio">Fecha de inicio</label>
          <input id="inicio" type="date" className={campo('fechaInicio')} value={form.fechaInicio} min={iso(hoy)} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} />
          {err('fechaInicio') && <p className="mt-1 text-[0.8rem] text-peligro">{err('fechaInicio')}</p>}
        </div>
        <div>
          <label className="etiqueta" htmlFor="fin">Fecha de fin</label>
          <input id="fin" type="date" className={campo('fechaFin')} value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} />
          {err('fechaFin') && <p className="mt-1 text-[0.8rem] text-peligro">{err('fechaFin')}</p>}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <button type="submit" className="boton-primario h-10 px-4">Guardar y continuar <Icono nombre="flecha" tam={16} /></button>
        <span className="text-[0.8rem] text-hueso-2">Se guarda en «Borrador» (RF-14).</span>
      </div>
    </form>
  );
}

function SeleccionRecursos(p: {
  mision: Mision; selPersonal: number[]; selVehiculos: number[]; selMaterial: { materialId: number; responsableId: number }[];
  alternarPersonal: (id: number) => void; alternarVehiculo: (id: number) => void; alternarMaterial: (id: number) => void;
  cambiarResponsable: (materialId: number, responsableId: number) => void;
  conflictos: Conflicto[] | null; sustituir: (c: Conflicto, id: number) => void; comprobar: () => void; guardarBorrador: () => void;
}) {
  const s = useSistema();
  const d = useMemo(() => s.misiones.consultarDisponibles(p.mision), [s, p.mision]);
  const elegidosPersonal = p.selPersonal.map((id) => s.repo.empleado(id)!).filter(Boolean);
  const total = p.selPersonal.length + p.selVehiculos.length + p.selMaterial.length;
  const porTipo = new Map<string, typeof d.material>();
  for (const r of d.material) porTipo.set(r.recurso.tipo.nombre, [...(porTipo.get(r.recurso.tipo.nombre) ?? []), r]);

  return (
    <div className="space-y-5">
      {p.conflictos && p.conflictos.length > 0 && (
        <div className="rounded border border-peligro/50 bg-peligro/[0.07] p-4" role="alert">
          <p className="font-medium text-peligro">Hay {p.conflictos.length === 1 ? 'un recurso' : `${p.conflictos.length} recursos`} en conflicto: no se puede confirmar (FA2 · RN-04)</p>
          <ul className="mt-3 space-y-3">
            {p.conflictos.map((c) => (
              <li key={`${c.tipo}-${c.id}`} className="text-sm">
                <p className="text-hueso">{c.nombre} <span className="text-hueso-2">· {c.motivo}</span></p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {c.alternativas.length === 0 && <span className="text-hueso-2">No hay alternativas equivalentes libres: quítalo de la selección.</span>}
                  {c.alternativas.slice(0, 4).map((a) => (
                    <button key={a.id} type="button" className="boton-secundario h-8 text-[0.8rem]" onClick={() => p.sustituir(c, a.id)}>Cambiar por {a.nombre}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 2xl:grid-cols-2">
        <Bloque titulo="Personal" icono="persona" n={d.personal.filter((r) => r.disponible).length} de={d.personal.length}>
          {d.personal.map(({ recurso: e, disponible, motivo }) => (
            <Opcion key={e.id} marcado={p.selPersonal.includes(e.id)} disponible={disponible} motivo={motivo} alCambiar={() => p.alternarPersonal(e.id)} bloqueado={e.estado === 'Baja'}>
              <Avatar nombre={e.nombre} tam={26} /> <span className="min-w-0 truncate">{e.nombre}</span>
              <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[0.75rem] text-hueso-2"><Galones nivel={e.rango.nivel} />{e.rango.nombre}</span>
            </Opcion>
          ))}
        </Bloque>
        <Bloque titulo="Vehículos" icono="vehiculo" n={d.vehiculos.filter((r) => r.disponible).length} de={d.vehiculos.length}>
          {d.vehiculos.map(({ recurso: v, disponible, motivo }) => (
            <Opcion key={v.id} marcado={p.selVehiculos.includes(v.id)} disponible={disponible} motivo={motivo} alCambiar={() => p.alternarVehiculo(v.id)}
              bloqueado={!!motivo && !motivo.includes('RN-04')}>
              <span className="min-w-0 truncate">{v.modelo}</span><span className="codigo ml-auto shrink-0">{v.matricula}</span>
            </Opcion>
          ))}
        </Bloque>
      </div>

      <Bloque titulo="Material" icono="caja" n={d.material.filter((r) => r.disponible).length} de={d.material.length}
        nota={elegidosPersonal.length === 0 ? 'Elige primero el personal: cada elemento se reserva para una persona de la misión (RF-10).' : undefined}>
        <div className="grid gap-x-6 gap-y-4 md:grid-cols-2 2xl:grid-cols-3">
          {[...porTipo.entries()].map(([tipo, lista]) => (
            <div key={tipo}>
              <p className="mb-1.5 flex items-center gap-2 text-[0.8rem] text-hueso-2"><PiezaKit tipo={tipo} tam={20} /> {tipo}</p>
              <div className="space-y-1">
                {lista.map(({ recurso: m, disponible, motivo }) => {
                  const sel = p.selMaterial.find((x) => x.materialId === m.id);
                  return (
                    <Opcion key={m.id} marcado={!!sel} disponible={disponible} motivo={motivo} alCambiar={() => p.alternarMaterial(m.id)}
                      bloqueado={elegidosPersonal.length === 0 || (!!motivo && !motivo.includes('RN-04'))}>
                      <span className="codigo text-hueso">{m.codigoEtiqueta}</span>
                      {sel && (
                        <select className="ml-auto h-7 rounded border border-linea bg-carbon px-1.5 text-[0.75rem] text-hueso" value={sel.responsableId}
                          onClick={(e) => e.stopPropagation()} onChange={(e) => p.cambiarResponsable(m.id, Number(e.target.value))} aria-label={`Quién lleva ${m.codigoEtiqueta}`}>
                          {elegidosPersonal.map((e) => <option key={e.id} value={e.id}>{e.nombre.split(' ')[0]}</option>)}
                        </select>
                      )}
                    </Opcion>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Bloque>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded border border-linea-fuerte bg-carbon-2/95 p-3 shadow-[var(--sombra-panel)]">
        <span className="text-sm text-hueso-2"><span className="tabular text-hueso">{p.selPersonal.length}</span> personas · <span className="tabular text-hueso">{p.selVehiculos.length}</span> vehículos · <span className="tabular text-hueso">{p.selMaterial.length}</span> elementos</span>
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" className="boton-fantasma" onClick={p.guardarBorrador}>Dejar en borrador</button>
          <button type="button" className="boton-primario" disabled={total === 0 || p.selPersonal.length === 0} onClick={p.comprobar}>
            Comprobar y continuar <Icono nombre="flecha" tam={16} />
          </button>
        </span>
      </div>
    </div>
  );
}

function Bloque({ titulo, icono, n, de, nota, children }: { titulo: string; icono: 'persona' | 'vehiculo' | 'caja'; n: number; de: number; nota?: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icono nombre={icono} tam={18} className="text-oliva-claro" />
        <h3 className="titulo-seccion">{titulo}</h3>
        <span className="ml-auto text-[0.8rem] text-hueso-2"><span className="tabular text-hueso">{n}</span> de {de} libres en esas fechas</span>
      </div>
      {nota && <p className="mb-3 text-[0.8rem] text-aviso">{nota}</p>}
      <div className="space-y-1">{children}</div>
    </section>
  );
}

/**
 * Un recurso seleccionable. Los no disponibles salen tachados con su motivo; los que están
 * en otra misión se pueden marcar igualmente, para ver cómo se bloquea la confirmación (FA2).
 */
function Opcion({ marcado, disponible, motivo, bloqueado = false, alCambiar, children }: {
  marcado: boolean; disponible: boolean; motivo: string | null; bloqueado?: boolean; alCambiar: () => void; children: React.ReactNode;
}) {
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 rounded border px-2.5 py-1.5 text-sm transition-colors ${marcado ? (disponible ? 'border-senal/70 bg-senal/[0.08]' : 'border-peligro/60 bg-peligro/[0.08]') : 'border-transparent hover:border-linea hover:bg-carbon-3'} ${bloqueado && !marcado ? 'cursor-not-allowed opacity-50' : ''}`}
      style={{ transitionDuration: 'var(--dur)' }}>
      <input type="checkbox" className="size-4 shrink-0 accent-[var(--senal)]" checked={marcado} disabled={bloqueado && !marcado} onChange={alCambiar} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={`flex min-w-0 items-center gap-2 ${disponible ? 'text-hueso' : 'text-hueso-2 line-through decoration-peligro/70'}`}>{children}</span>
        {!disponible && motivo && <span className="text-[0.72rem] text-peligro no-underline">{motivo}</span>}
      </span>
    </label>
  );
}

function ResumenSeleccion({ sel }: { sel: { personal: Empleado[]; vehiculos: Vehiculo[]; material: { material: Material; responsable: Empleado }[] } }) {
  return (
    <div className="panel p-5">
      <h2 className="titulo-seccion">Resumen de la misión</h2>
      <p className="mt-1 text-sm text-hueso-2">Ningún recurso está en otra misión que coincida en fechas. Al confirmar, la misión pasa a «Planificada» y se avisa a cada operativo por correo.</p>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        <div>
          <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Personal ({sel.personal.length})</h3>
          <ul className="space-y-1.5 text-sm">{sel.personal.map((e) => <li key={e.id} className="flex items-center gap-2"><Avatar nombre={e.nombre} tam={22} />{e.nombre}</li>)}</ul>
        </div>
        <div>
          <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Vehículos ({sel.vehiculos.length})</h3>
          <ul className="space-y-1.5 text-sm">{sel.vehiculos.length ? sel.vehiculos.map((v) => <li key={v.id}>{v.modelo} <span className="codigo">{v.matricula}</span></li>) : <li className="text-hueso-2">Ninguno</li>}</ul>
        </div>
        <div>
          <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Material ({sel.material.length})</h3>
          <ul className="space-y-1.5 text-sm">{sel.material.length ? sel.material.map(({ material: m, responsable }) => <li key={m.id}><span className="codigo text-hueso">{m.codigoEtiqueta}</span> <span className="text-hueso-2">→ {responsable.nombre.split(' ')[0]}</span></li>) : <li className="text-hueso-2">Ninguno</li>}</ul>
        </div>
      </div>
    </div>
  );
}

function Resultado({ m, intentos, sinNotificar }: { m: Mision; intentos: IntentoAviso[]; sinNotificar: string[] }) {
  const s = useSistema();
  const avisos = s.correo.bandeja.filter((a) => a.misionId === m.id);
  // Un aviso por destinatario, con el resultado de su último intento.
  const bandeja = [...new Map(avisos.map((a) => [a.para, a])).values()];
  return (
    <div className="space-y-5">
      <div className="panel relative overflow-hidden p-6">
        <span className="pointer-events-none absolute right-5 top-5 hidden rotate-[-8deg] sm:block rounded border-2 border-senal px-3 py-1 font-estarcido text-2xl tracking-wider text-senal opacity-80">PLANIFICADA</span>
        <h2 className="font-titulo text-4xl font-extrabold uppercase leading-none">Misión planificada</h2>
        <p className="mt-2 max-w-[60ch] text-hueso-2">{m.nombre} queda «Planificada» con {plural(m.personalAsignado.length, 'persona', 'personas')}, {plural(m.vehiculos.length, 'vehículo', 'vehículos')} y {plural(m.asignaciones.length, 'elemento reservado', 'elementos reservados')}. Los recursos ya no aparecen como disponibles en esas fechas.</p>
        <div className="mt-3 flex flex-wrap gap-1.5"><Ref>Paso 10</Ref><Ref>RN-04</Ref><Ref>RN-01</Ref><Ref>RNF-03</Ref></div>
      </div>

      {sinNotificar.length > 0 ? (
        <Aviso tono="peligro" titulo="Notificación pendiente (FE2)">
          El servidor de correo no ha respondido tras {Math.max(...intentos.map((i) => i.intento))} intentos. La misión sigue planificada y queda marcada con «Notificación pendiente». Avisa por otro canal a: {sinNotificar.join(', ')}.
        </Aviso>
      ) : (
        <Aviso tono="ok" titulo="Todos los operativos han recibido el aviso (RF-17)" />
      )}

      <section className="panel p-5">
        <h3 className="titulo-seccion mb-3 flex items-center gap-2"><Icono nombre="correo" tam={18} className="text-oliva-claro" /> Bandeja de salida</h3>
        <ul className="divide-y divide-linea rounded border border-linea">
          {bandeja.map((a) => (
            <li key={a.id} className="grid gap-1 px-3 py-2.5 text-sm md:grid-cols-[1fr_auto]">
              <span className="min-w-0">
                <span className="text-hueso">{a.destinatario}</span> <span className="codigo">{a.para}</span>
                <span className="mt-0.5 block whitespace-pre-line text-[0.78rem] text-hueso-2">{a.cuerpo}</span>
              </span>
              <span className="flex items-start gap-2">
                <span className="font-mono text-[0.72rem] text-hueso-2">{a.intento === 1 ? '1 intento' : `${a.intento} intentos`}</span>
                <Estado texto={a.entregado ? 'Entregado' : 'Sin respuesta'} tono={a.entregado ? 'ok' : 'peligro'} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="button" className="boton-primario" onClick={() => ir(`misiones?id=${m.id}`)}>Ver en la sala de mando</button>
        <button type="button" className="boton-secundario" onClick={() => ir('armeria?vista=recoger')}>Ir a la armería a entregar el material</button>
      </div>
    </div>
  );
}
