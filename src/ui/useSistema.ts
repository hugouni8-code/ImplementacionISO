import { useEffect, useState, useSyncExternalStore } from 'react';
import { sistema } from '../sistema';

/** Da acceso al sistema y repinta el componente cada vez que cambia el estado. */
export function useSistema() {
  useSyncExternalStore(sistema.suscribir, sistema.leerVersion);
  return sistema;
}

/** Enrutado por hash (#/misiones/planificar): funciona igual en local y en la demo publicada. */
export function useRuta(): string[] {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const f = () => setHash(window.location.hash);
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const limpio = hash.replace(/^#\/?/, '').split('?')[0];
  return limpio ? limpio.split('/') : ['base'];
}

export function parametro(nombre: string): string | null {
  const q = window.location.hash.split('?')[1];
  return q ? new URLSearchParams(q).get(nombre) : null;
}

export function ir(ruta: string): void {
  window.location.hash = `/${ruta}`;
  window.scrollTo({ top: 0 });
}
