import { Emblema } from '../componentes/Emblema';

const PROBLEMAS = [
  ['P1', 'Toda consulta de disponibilidad pasa por logística, que se convierte en un cuello de botella.'],
  ['P2', 'El acceso a zonas restringidas depende de que el vigilante reconozca a la persona y no deja registro fiable.'],
  ['P3', 'Falta material crítico al salir a misión.'],
  ['P4', 'No se registra quién retira cada equipo ni si lo devuelve, y se pierde material de alto valor.'],
  ['P5', 'Los mandos asignan recursos sin saber si ya están comprometidos en otra misión.'],
  ['P6', 'El estado y los mantenimientos de los vehículos no se registran.'],
];

const SPRINTS = [
  { n: 0, fecha: '30/09/2026', titulo: 'El caso', texto: 'Caso de negocio, alcance del MVP por módulos, primeros requisitos (funcionales, no funcionales y reglas de negocio), backlog con historias y tareas y roles del equipo.' },
  { n: 1, fecha: '14/10/2026', titulo: 'La viabilidad', texto: 'Datos del caso y fuentes, CAPEX y OPEX de dos alternativas, VAN, TIR, payback, escenarios y riesgos. Catálogo de requisitos v2 y matriz de trazabilidad.' },
  { n: 2, fecha: '01/11/2026', titulo: 'Los casos de uso', texto: 'Catálogo v3 con 26 requisitos (17 RF, 4 RN y 5 RNF) y su diagrama; 9 actores y 20 casos de uso; el ciclo de vida de una misión (CU-14, CU-10, CU-11 y CU-15) con fichas y diagramas de actividad.' },
  { n: 3, fecha: '19/11/2026', titulo: 'Las clases', texto: 'Diagrama de clases con 12 clases y 8 enumeraciones: rango y rol separados, AsignaciónMaterial como clase y multiplicidades revisadas con la especificación UML y la profesora. Catálogo v4.' },
  { n: 4, fecha: '02/12/2026', titulo: 'Las interacciones', texto: 'Diagramas de secuencia de CU-14 y CU-11, diseño de pruebas, trazabilidad hasta el código y esta implementación parcial del MVP.' },
];

const CADENA = [
  { id: 'P5', texto: 'Los mandos asignan recursos sin saber si ya están comprometidos' },
  { id: 'RF-14 · RN-04', texto: 'Crear una misión; nadie en dos misiones que coincidan en fechas' },
  { id: 'CU-14', texto: 'Planificar misión, con FA1–FA4 y FE1–FE2' },
  { id: 'Clases', texto: 'Misión, Empleado, Vehículo y Material: estaDisponible(inicio, fin) y confirmarPlanificacion()' },
  { id: 'Secuencia', texto: ':GestorMisiones coordina la vista y las entidades' },
  { id: 'CP-14.1–14.4', texto: 'Pruebas del diseño, ejecutadas como tests automáticos' },
];

const EQUIPO = [
  ['Hugo Villanueva Padilla', 'Coordinador'],
  ['Francisco Javier Sánchez Mota', 'Analista de requisitos'],
  ['Daniel Carretero Correa', 'Investigador'],
  ['Álvaro Molina Martín', 'Gestor de alcance'],
];

/** Página de la empresa: el expediente del proyecto en papel, con lo hecho en cada sprint. */
export function Expediente() {
  return (
    <article className="mx-auto max-w-[1100px] bg-papel text-tinta shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)] [&_::selection]:bg-tinta [&_::selection]:text-papel">
      <header className="relative overflow-hidden border-b-2 border-tinta px-6 pb-10 pt-12 sm:px-12">
        <div className="absolute right-6 top-8 rotate-[-9deg] border-[3px] border-[#c2410c] px-3 py-1 font-estarcido text-xl tracking-[0.12em] text-[#c2410c] opacity-85 sm:right-12 sm:text-2xl">IMPLEMENTADO · SPRINT 4</div>
        <Emblema tam={64} />
        <h1 className="mt-6 max-w-[14ch] font-titulo text-[clamp(2.8rem,7vw,5.4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.01em]">Agencia Militar Privada</h1>
        <p className="mt-5 max-w-[60ch] text-[1.05rem] text-tinta-suave">
          Sistema de Gestión Operativa: asignar personal, armamento y vehículos con la disponibilidad al día, trazar cada salida y devolución de material y controlar los accesos a las zonas de la base.
        </p>
        <p className="mt-6 font-mono text-[0.8rem] text-tinta-suave">Ingeniería del Software I · Grupo L2 · UCLM, Facultad de Talavera de la Reina · Curso 2026/27</p>
      </header>

      <section className="grid gap-10 border-b border-tinta/25 px-6 py-12 sm:px-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">El problema</h2>
          <p className="mt-4 text-tinta-suave">No existe un sistema centralizado: las órdenes son verbales y los registros están en papel o fragmentados. No hacer nada cuesta unos</p>
          <p className="tabular mt-2 font-titulo text-5xl font-extrabold leading-none">177.940 €</p>
          <p className="mt-1 text-tinta-suave">al año, 711.760 € en cuatro años, sin contar las sanciones por armas extraviadas.</p>
        </div>
        <ol className="space-y-3">
          {PROBLEMAS.map(([id, texto]) => (
            <li key={id} className="grid grid-cols-[44px_1fr] gap-2 border-t border-tinta/20 pt-3">
              <span className="font-mono text-sm font-medium">{id}</span><span>{texto}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-b border-tinta/25 px-6 py-12 sm:px-12">
        <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">La viabilidad</h2>
        <p className="mt-3 max-w-[66ch] text-tinta-suave">Se compararon dos formas de conseguir el sistema con los mismos beneficios y horizonte. La alternativa B crea más valor y sigue siendo rentable en el escenario conservador.</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead><tr className="border-b-2 border-tinta text-sm"><th className="py-2 pr-4 font-medium">Alternativa</th><th className="py-2 pr-4 text-right font-medium">VAN (10 %)</th><th className="py-2 pr-4 text-right font-medium">TIR</th><th className="py-2 text-right font-medium">Payback</th></tr></thead>
            <tbody className="tabular">
              <tr className="border-b border-tinta/20"><td className="py-3 pr-4">A · Desarrollo a medida</td><td className="py-3 pr-4 text-right">50.375,67 €</td><td className="py-3 pr-4 text-right">28,19 %</td><td className="py-3 text-right">2,36 años</td></tr>
              <tr className="border-b border-tinta/20 bg-[#c2410c]/[0.07] font-medium"><td className="py-3 pr-4">B · Programa comprado y ampliado <span className="ml-2 font-mono text-[0.72rem] uppercase tracking-wider text-[#c2410c]">recomendada</span></td><td className="py-3 pr-4 text-right">60.425,88 €</td><td className="py-3 pr-4 text-right">44,01 %</td><td className="py-3 text-right">2,01 años</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-b border-tinta/25 px-6 py-12 sm:px-12">
        <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">Cinco sprints</h2>
        <ol className="mt-8 grid gap-0 md:grid-cols-5">
          {SPRINTS.map((sp) => (
            <li key={sp.n} className={`relative border-tinta/25 pb-8 md:border-l md:px-4 md:pb-0 ${sp.n === 4 ? 'md:bg-[#c2410c]/[0.06]' : ''}`}>
              <span className="font-estarcido text-6xl leading-none text-tinta/90">{sp.n}</span>
              <p className="mt-2 font-mono text-[0.75rem] text-tinta-suave">{sp.fecha}</p>
              <h3 className="mt-1 font-titulo text-xl font-extrabold uppercase leading-tight">{sp.titulo}</h3>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-tinta-suave">{sp.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-b border-tinta/25 px-6 py-12 sm:px-12">
        <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">De la necesidad al código</h2>
        <p className="mt-3 max-w-[66ch] text-tinta-suave">La trazabilidad no se queda en la memoria: cada eslabón del CU-14 tiene su sitio en esta aplicación, y las pruebas del diseño se ejecutan solas con <span className="font-mono text-[0.85em]">npm test</span>.</p>
        <ol className="mt-8 grid gap-3 md:grid-cols-6">
          {CADENA.map((c, i) => (
            <li key={c.id} className="relative border-2 border-tinta bg-papel-2/60 p-3">
              <p className="font-mono text-[0.78rem] font-medium">{c.id}</p>
              <p className="mt-1.5 text-[0.85rem] leading-snug text-tinta-suave [overflow-wrap:anywhere]">{c.texto}</p>
              {i < CADENA.length - 1 && <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 font-mono text-lg md:block" aria-hidden="true">›</span>}
            </li>
          ))}
        </ol>
        <p className="mt-4 font-mono text-[0.8rem] text-tinta-suave">tests/cu14-planificar-mision.test.ts · tests/cu10-salida-material.test.ts · tests/cu04-accesos.test.ts</p>
      </section>

      <section className="grid gap-10 border-b border-tinta/25 px-6 py-12 sm:px-12 lg:grid-cols-2">
        <div>
          <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">Cómo está construida</h2>
          <dl className="mt-6 space-y-4">
            {[
              ['Interfaz', 'Las pantallas (React). Son las clases «boundary» del modelo de análisis, como :FormularioMision.'],
              ['Control', 'GestorMisiones, GestorAccesos y GestorLogistica: hacen lo que hace el gestor en los diagramas de secuencia.'],
              ['Dominio', 'Las 12 clases y 8 enumeraciones del Sprint 3, con los mismos atributos y operaciones, más marcarNotificacionPendiente(), que añadió el Sprint 4.'],
              ['Persistencia', 'Un repositorio que guarda el estado en el navegador. En el sistema real sería la base de datos.'],
              ['Servidor de correo', 'Actor externo: una interfaz con una versión simulada que se puede «caer» para ver la excepción FE2.'],
            ].map(([t, d]) => (
              <div key={t} className="grid grid-cols-[150px_1fr] gap-3 border-t border-tinta/20 pt-3">
                <dt className="font-medium">{t}</dt><dd className="text-tinta-suave">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">Qué cubre</h2>
          <ul className="mt-6 space-y-2.5">
            {['CU-14 Planificar misión, completo', 'CU-04, CU-05 y CU-06: accesos, registro y permisos efectivos', 'CU-09 Buscar material, agrupado por misiones', 'CU-10 Registrar salida de material, con CU-12', 'Consulta de la flota (RF-11 a RF-13, RN-03)'].map((t) => (
              <li key={t} className="flex gap-3"><span className="mt-2 size-2 shrink-0 bg-[#c2410c]" />{t}</li>
            ))}
          </ul>
          <p className="mt-6 text-[0.92rem] text-tinta-suave">Fuera de esta entrega: el inicio de sesión (CU-01), que se sustituye por el selector de tarjeta; la gestión de empleados y permisos (CU-02, CU-03); la devolución y el cierre (CU-11, CU-15, CU-16) y el resto de la flota (CU-17 a CU-20).</p>
        </div>
      </section>

      <section className="px-6 py-12 sm:px-12">
        <h2 className="font-titulo text-3xl font-extrabold uppercase leading-none">El equipo</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EQUIPO.map(([nombre, rol]) => (
            <li key={nombre} className="border-t-2 border-tinta pt-3">
              <p className="font-medium">{nombre}</p>
              <p className="text-sm text-tinta-suave">{rol}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 font-mono text-[0.75rem] text-tinta-suave">Profesores: Ariel Lunardello (teoría) y Ana Díaz Muñoz (laboratorio). Los datos de esta aplicación son de prueba, coherentes con el caso.</p>
      </section>
    </article>
  );
}
