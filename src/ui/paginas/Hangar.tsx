import { motivoVehiculo } from '../../control/motivos';
import { EstadoMision, formatoDia, formatoPeriodo, inicioDelDia, sumarDias } from '../../dominio';
import { Cabecera } from '../componentes/Cabecera';
import { Estado } from '../componentes/Estado';
import { Icono } from '../componentes/Icono';
import { ESTADO_VEHICULO } from '../etiquetas';
import { useSistema } from '../useSistema';

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** Flota en consulta: estado, mantenimientos (RF-12) y partes (RF-13); por qué uno no se puede asignar. */
export function Hangar() {
  const s = useSistema();
  const hoy = inicioDelDia(new Date());
  const semana = sumarDias(hoy, 7);

  return (
    <>
      <Cabecera titulo="Hangar" refs={['RF-11', 'RF-12', 'RF-13', 'RN-03', 'RN-04']}>
        Los 8 vehículos de la flota de prueba. Un vehículo con daños graves en su último parte va a mantenimiento y no se puede asignar; uno en misión no puede pasar a mantenimiento.
      </Cabecera>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-linea text-[0.78rem] text-hueso-2">
            <tr>
              <th className="px-4 py-2.5 font-medium">Vehículo</th>
              <th className="px-4 py-2.5 font-medium">Estado</th>
              <th className="px-4 py-2.5 font-medium">Misiones previstas</th>
              <th className="px-4 py-2.5 font-medium">¿Asignable esta semana?</th>
              <th className="px-4 py-2.5 text-right font-medium">Mantenimiento</th>
              <th className="px-4 py-2.5 font-medium">Último parte</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linea">
            {s.repo.vehiculos.map((v) => {
              const previstas = v.misiones.filter((m) => m.estado === EstadoMision.Planificada);
              const motivo = motivoVehiculo(v, hoy, semana);
              const parte = v.partes[v.partes.length - 1];
              return (
                <tr key={v.id} className="align-top">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2"><Icono nombre="vehiculo" tam={18} className="text-oliva-claro" /> {v.modelo}</span>
                    <span className="codigo ml-[26px]">{v.matricula}</span>
                  </td>
                  <td className="px-4 py-3"><Estado texto={ESTADO_VEHICULO[v.estado][0]} tono={ESTADO_VEHICULO[v.estado][1]} /></td>
                  <td className="px-4 py-3 text-hueso-2">{previstas.length ? previstas.map((m) => <span key={m.id} className="block">{m.nombre} · {formatoPeriodo(m.fechaInicio!, m.fechaFin!)}</span>) : '—'}</td>
                  <td className="px-4 py-3">{motivo ? <span className="text-peligro">No · {motivo}</span> : <span className="text-ok">Sí</span>}</td>
                  <td className="tabular px-4 py-3 text-right">
                    {euros.format(v.calcularCosteMantenimiento())}
                    <span className="block text-[0.75rem] text-hueso-2">{v.mantenimientos.length} intervenciones</span>
                  </td>
                  <td className="px-4 py-3 text-hueso-2">
                    {parte ? <>
                      <span className={parte.requiereMantenimiento() ? 'text-peligro' : ''}>{parte.descripcion}</span>
                      <span className="block text-[0.75rem]">{formatoDia(parte.fechaHora)}{parte.mision ? ` · ${parte.mision.nombre}` : ''}{parte.requiereMantenimiento() ? ' · daños graves' : ''}</span>
                    </> : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
