import { useEffect, useRef, useState } from 'react';
import { RolEmpleado } from '../../dominio';
import { ROL } from '../etiquetas';
import { useSistema } from '../useSistema';
import { Icono } from './Icono';
import { Avatar, Galones, TarjetaId } from './Tarjeta';

const ORDEN: RolEmpleado[] = [
  RolEmpleado.Comandante, RolEmpleado.EncargadoLogistica, RolEmpleado.VigilantePuesto, RolEmpleado.Operativo,
  RolEmpleado.ResponsableSeguridad, RolEmpleado.JefeHangar, RolEmpleado.TecnicoRRHH,
];

/**
 * Selector de perfil con forma de tarjeta de identificación. La aplicación aplica el rol
 * (qué funciones puede usar) y el rango (a qué zonas entra) del perfil activo (RN-01 v4).
 */
export function SelectorPerfil() {
  const s = useSistema();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const p = s.perfil;

  useEffect(() => {
    if (!abierto) return;
    const fuera = (ev: MouseEvent) => { if (!caja.current?.contains(ev.target as Node)) setAbierto(false); };
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  return (
    <div ref={caja} className="relative">
      <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} aria-haspopup="dialog"
        className="flex items-center gap-2.5 rounded border border-linea bg-carbon-3 py-1 pl-1 pr-3 transition-colors hover:border-oliva-claro"
        style={{ transitionDuration: 'var(--dur)' }}>
        <Avatar nombre={p.nombre} tam={30} tono="senal" />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-[0.85rem] font-medium text-hueso">{p.nombre.split(' ').slice(0, 2).join(' ')}</span>
          <span className="flex items-center gap-1.5 text-[0.72rem] text-hueso-2"><Galones nivel={p.rango.nivel} />{ROL[p.rol]}</span>
        </span>
        <Icono nombre="usuario" tam={16} className="text-hueso-2 sm:hidden" />
      </button>

      {abierto && (
        <div role="dialog" aria-label="Elegir perfil"
          className="fixed right-3 top-[64px] z-50 max-h-[calc(100vh-80px)] w-[min(440px,calc(100vw-24px))] overflow-y-auto rounded border border-linea-fuerte bg-carbon-2 p-4 shadow-[var(--sombra-panel)]">
          <p className="titulo-seccion">Elige tu tarjeta</p>
          <p className="mt-1 text-sm text-hueso-2">El rol decide qué puedes hacer y el rango, a qué zonas entras.</p>
          <div className="mt-4 space-y-4">
            {ORDEN.map((rol) => {
              const lista = s.repo.empleados.filter((e) => e.rol === rol);
              return (
                <section key={rol}>
                  <h3 className="mb-2 text-[0.8rem] font-medium text-hueso-2">{ROL[rol]}</h3>
                  <div className="grid gap-2">
                    {lista.map((e) => (
                      <button key={e.id} type="button" className="block w-full text-left"
                        onClick={() => { s.cambiarPerfil(e.id); setAbierto(false); }}>
                        <TarjetaId e={e} activa={e.id === p.id} compacta />
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
