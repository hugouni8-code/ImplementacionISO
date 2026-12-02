import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EstadoAsignacion, EstadoMision } from '../dominio';
import { Emblema } from './componentes/Emblema';
import { Icono, type NombreIcono } from './componentes/Icono';
import { SelectorPerfil } from './componentes/SelectorPerfil';
import { Accesos } from './paginas/Accesos';
import { Armeria } from './paginas/Armeria';
import { Base } from './paginas/Base';
import { Expediente } from './paginas/Expediente';
import { Hangar } from './paginas/Hangar';
import { Misiones } from './paginas/Misiones';
import { PlanificarMision } from './paginas/PlanificarMision';
import { ir, useRuta, useSistema } from './useSistema';

const MODULOS: { ruta: string; nombre: string; icono: NombreIcono }[] = [
  { ruta: 'base', nombre: 'Base', icono: 'base' },
  { ruta: 'misiones', nombre: 'Misiones', icono: 'mision' },
  { ruta: 'accesos', nombre: 'Accesos', icono: 'acceso' },
  { ruta: 'armeria', nombre: 'Armería', icono: 'armeria' },
  { ruta: 'hangar', nombre: 'Hangar', icono: 'hangar' },
  { ruta: 'expediente', nombre: 'Expediente', icono: 'expediente' },
];

export function App() {
  const ruta = useRuta();
  const emblemaCabecera = useRef<HTMLSpanElement>(null);
  const [intro, setIntro] = useState(() => {
    try { return !sessionStorage.getItem('amp-intro'); } catch { return false; }
  });

  let pagina: JSX.Element;
  switch (ruta[0]) {
    case 'misiones': pagina = ruta[1] === 'planificar' ? <PlanificarMision key={window.location.hash} /> : <Misiones key={window.location.hash} />; break;
    case 'accesos': pagina = <Accesos />; break;
    case 'armeria': pagina = <Armeria />; break;
    case 'hangar': pagina = <Hangar />; break;
    case 'expediente': pagina = <Expediente />; break;
    default: pagina = <Base />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-linea bg-carbon/95 backdrop-blur-[2px]">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center gap-4 px-4 lg:px-6">
          <button type="button" onClick={() => ir('base')} className="flex items-center gap-2.5" aria-label="Ir a la base">
            <span ref={emblemaCabecera} className={intro ? 'opacity-0' : ''}><Emblema tam={30} /></span>
            <span className="hidden leading-none md:block">
              <span className="block font-estarcido text-[1.15rem] tracking-wide text-hueso">AGENCIA MILITAR PRIVADA</span>
              <span className="block text-[0.7rem] text-hueso-2">Sistema de Gestión Operativa</span>
            </span>
          </button>
          <nav aria-label="Módulos" className="-mx-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 md:justify-center">
            {MODULOS.map((m) => {
              const activo = ruta[0] === m.ruta;
              return (
                <a key={m.ruta} href={`#/${m.ruta}`} aria-current={activo ? 'page' : undefined}
                  className={`relative flex h-[60px] shrink-0 items-center gap-2 px-3 text-sm transition-colors ${activo ? 'text-hueso' : 'text-hueso-2 hover:text-hueso'}`}
                  style={{ transitionDuration: 'var(--dur)' }}>
                  <Icono nombre={m.icono} tam={17} />
                  <span>{m.nombre}</span>
                  {activo && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-senal" />}
                </a>
              );
            })}
          </nav>
          <SelectorPerfil />
        </div>
      </header>

      <main className="reticula flex-1">
        <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">{pagina}</div>
      </main>

      <BarraEstado />
      {intro && <Intro destino={emblemaCabecera} alTerminar={() => { setIntro(false); try { sessionStorage.setItem('amp-intro', '1'); } catch { /* sin almacenamiento */ } }} />}
    </div>
  );
}

/** Franja inferior: hora, estado del sistema y del servidor de correo. */
function BarraEstado() {
  const s = useSistema();
  const [ahora, setAhora] = useState(() => new Date());
  const [confirmando, setConfirmando] = useState(false);
  useEffect(() => { const t = setInterval(() => setAhora(new Date()), 30_000); return () => clearInterval(t); }, []);
  const planificadas = s.repo.misiones.filter((m) => m.estado === EstadoMision.Planificada).length;
  const reservado = s.repo.misiones.flatMap((m) => m.asignaciones).filter((a) => a.estado === EstadoAsignacion.Prevista || a.estado === EstadoAsignacion.Entregada).length;
  const p2 = (n: number) => String(n).padStart(2, '0');
  return (
    <footer className="border-t border-linea bg-carbon-2">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 text-[0.78rem] text-hueso-2 lg:px-6">
        <span className="tabular font-mono text-hueso">{p2(ahora.getDate())}/{p2(ahora.getMonth() + 1)}/{ahora.getFullYear()} · {p2(ahora.getHours())}:{p2(ahora.getMinutes())}</span>
        <span><span className="tabular text-hueso">{planificadas}</span> misiones planificadas</span>
        <span><span className="tabular text-hueso">{reservado}</span> elementos de material reservados</span>
        <span className="flex items-center gap-2">
          <span className={`inline-block size-2 rounded-full ${s.correo.caido ? 'bg-peligro' : 'bg-ok'}`} />
          Servidor de correo {s.correo.caido ? 'caído (simulado)' : 'en línea'}
        </span>
        <span className="ml-auto flex items-center gap-3">
          <span className="hidden sm:inline">Datos de prueba guardados en este navegador</span>
          {confirmando ? (
            <span className="flex items-center gap-2">
              <span className="text-hueso">¿Volver a los datos iniciales?</span>
              <button type="button" className="boton-secundario h-7 px-2 text-[0.78rem]" onClick={() => { s.reiniciar(); setConfirmando(false); }}>Sí, reiniciar</button>
              <button type="button" className="boton-fantasma h-7 px-2 text-[0.78rem]" onClick={() => setConfirmando(false)}>No</button>
            </span>
          ) : (
            <button type="button" className="boton-fantasma h-7 px-2 text-[0.78rem]" onClick={() => setConfirmando(true)}>
              <Icono nombre="reiniciar" tam={15} /> Reiniciar demo
            </button>
          )}
        </span>
      </div>
    </footer>
  );
}

/**
 * Primer impacto: el emblema se dibuja trazo a trazo en el centro y luego vuela a la
 * barra superior, donde se queda fijo. Solo la primera vez por sesión; se salta con un clic.
 */
function Intro({ destino, alTerminar }: { destino: React.RefObject<HTMLSpanElement>; alTerminar: () => void }) {
  const grande = useRef<HTMLDivElement>(null);
  const [fase, setFase] = useState<'trazo' | 'vuelo' | 'fin'>('trazo');

  useEffect(() => {
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = setTimeout(() => setFase('vuelo'), reducido ? 0 : 1500);
    return () => clearTimeout(t1);
  }, []);

  useLayoutEffect(() => {
    if (fase !== 'vuelo' || !grande.current || !destino.current) return;
    const a = grande.current.getBoundingClientRect();
    const b = destino.current.getBoundingClientRect();
    const escala = b.width / a.width;
    grande.current.style.transform = `translate(${b.left - a.left - (a.width - b.width) / 2}px, ${b.top - a.top - (a.height - b.height) / 2}px) scale(${escala})`;
    const t = setTimeout(() => { setFase('fin'); alTerminar(); }, 650);
    return () => clearTimeout(t);
  }, [fase, destino, alTerminar]);

  return (
    <div className={`fixed inset-0 z-[60] grid place-items-center transition-[background-color] duration-500 ${fase === 'vuelo' ? 'bg-carbon/0' : 'bg-carbon reticula'}`}
      onClick={() => setFase('vuelo')} role="presentation">
      <div className="flex flex-col items-center">
        <div ref={grande} className="transition-transform duration-[650ms]" style={{ transitionTimingFunction: 'var(--ease-salida)' }}>
          <Emblema tam={168} trazar />
        </div>
        <p className={`mt-6 text-center font-estarcido text-[clamp(1.6rem,4vw,2.6rem)] leading-none tracking-wide text-hueso transition-opacity duration-300 ${fase === 'vuelo' ? 'opacity-0' : 'emblema-texto'}`}>
          AGENCIA MILITAR PRIVADA
        </p>
        <p className={`mt-2 text-sm text-hueso-2 transition-opacity duration-300 ${fase === 'vuelo' ? 'opacity-0' : 'emblema-texto'}`}>Sistema de Gestión Operativa</p>
      </div>
    </div>
  );
}
