import { useState } from 'react';
import { Cabecera } from '../componentes/Cabecera';
import { Icono } from '../componentes/Icono';
import { PlanoBase } from '../componentes/PlanoBase';
import { TarjetaId } from '../componentes/Tarjeta';
import { EDIFICIOS } from '../plano';
import { ir, useSistema } from '../useSistema';

/** Inicio: el plano de la base. Cada edificio con módulo abre su pantalla. */
export function Base() {
  const s = useSistema();
  const [foco, setFoco] = useState<string | null>(null);
  const hoy = new Date();
  const permitidas = s.perfil.calcularZonasPermitidas(hoy);
  const modulos = EDIFICIOS.filter((e) => e.modulo);

  return (
    <>
      <Cabecera titulo="La base" refs={['RN-01', 'RN-02', 'RF-03']}>
        Inteligencia, investigación, armerías y hangares, con 12 accesos controlados. Las zonas rayadas son las que tu tarjeta no abre hoy. Elige un edificio para entrar en su módulo.
      </Cabecera>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="panel relative overflow-hidden p-3 sm:p-6">
          <PlanoBase modo="modulos" seleccion={foco} alElegir={(e) => e.modulo && ir(e.modulo.ruta)}
            estadoZona={(z) => (permitidas.some((p) => p.id === z) ? 'permitido' : 'denegado')} />
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem] text-hueso-2">
            <span className="flex items-center gap-2"><span className="inline-block h-3 w-4 rounded-sm border border-ok" /> Tu tarjeta abre esta zona</span>
            <span className="flex items-center gap-2"><span className="inline-block h-3 w-4 rounded-sm border border-peligro bg-[repeating-linear-gradient(45deg,rgb(var(--c-peligro)/0.5)_0_1.5px,transparent_1.5px_5px)]" /> Acceso restringido</span>
          </div>
        </div>

        <div className="space-y-5">
          <section>
            <h2 className="mb-2 text-[0.8rem] font-medium text-hueso-2">Tu tarjeta</h2>
            <TarjetaId e={s.perfil} activa />
            <p className="mt-3 text-sm text-hueso-2">
              Hoy entras en <span className="tabular text-hueso">{permitidas.length}</span> de {s.repo.zonas.length} zonas: las de tu rango ({s.perfil.rango.nombre}) y las de rangos inferiores
              {s.perfil.permisos.some((p) => p.estaVigente(hoy)) ? ', con tus permisos excepcionales vigentes' : ''}.
            </p>
          </section>

          <nav aria-label="Módulos de la base" className="panel divide-y divide-linea">
            {modulos.map((e) => (
              <a key={e.id} href={`#/${e.modulo!.ruta}`} onMouseEnter={() => setFoco(e.id)} onMouseLeave={() => setFoco(null)} onFocus={() => setFoco(e.id)} onBlur={() => setFoco(null)}
                className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-carbon-3" style={{ transitionDuration: 'var(--dur)' }}>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-hueso">{e.modulo!.nombre}</span>
                  <span className="block text-[0.82rem] text-hueso-2">{e.modulo!.texto}</span>
                </span>
                <Icono nombre="flecha" tam={16} className="mt-1 text-hueso-2 transition-transform group-hover:translate-x-0.5 group-hover:text-senal" />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
