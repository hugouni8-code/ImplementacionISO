import type { ReactNode } from 'react';
import { RolEmpleado } from '../../dominio';
import { ROL } from '../etiquetas';
import { useSistema } from '../useSistema';
import { Ref } from './Estado';
import { Avatar } from './Tarjeta';

/** Cabecera de cada pantalla: título del lugar de la base, qué se hace aquí y sus referencias. */
export function Cabecera({ titulo, children, refs = [], acciones }: { titulo: string; children?: ReactNode; refs?: string[]; acciones?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-3xl">
        <h1 className="titulo-pagina">{titulo}</h1>
        {children && <p className="mt-3 max-w-[68ch] text-hueso-2">{children}</p>}
        {refs.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{refs.map((r) => <Ref key={r}>{r}</Ref>)}</div>}
      </div>
      {acciones && <div className="flex flex-wrap items-center gap-2">{acciones}</div>}
    </div>
  );
}

/**
 * Cuando la tarjeta activa no tiene el rol que exige una función (RN-01 v4), se explica
 * y se ofrece cambiar a una tarjeta que sí lo tiene.
 */
export function RequiereRol({ rol, accion }: { rol: RolEmpleado; accion: string }) {
  const s = useSistema();
  const candidatos = s.repo.empleados.filter((e) => e.rol === rol && e.estado !== 'Baja');
  return (
    <div className="panel flex flex-wrap items-center gap-4 p-4">
      <p className="min-w-0 flex-1 text-sm text-hueso-2">
        <span className="font-medium text-hueso">{accion}</span> solo lo puede hacer un empleado con rol <span className="text-hueso">{ROL[rol]}</span> (RN-01).
        Tu tarjeta es de {ROL[s.perfil.rol].toLowerCase()}.
      </p>
      <div className="flex flex-wrap gap-2">
        {candidatos.slice(0, 2).map((e) => (
          <button key={e.id} type="button" className="boton-secundario" onClick={() => s.cambiarPerfil(e.id)}>
            <Avatar nombre={e.nombre} tam={20} /> Usar la tarjeta de {e.nombre.split(' ')[0]}
          </button>
        ))}
      </div>
    </div>
  );
}
