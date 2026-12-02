import {
  AsignacionMaterial, Empleado, Mantenimiento, Material, Mision, ParteIncidencia, PermisoExcepcional,
  Rango, RegistroAcceso, TipoMaterial, Vehiculo, Zona,
  type EstadoAsignacion, type EstadoEmpleado, type EstadoMaterial, type EstadoMision, type EstadoVehiculo,
  type NivelRiesgo, type ResultadoAcceso, type RolEmpleado,
} from '../dominio';

/**
 * Persistencia de la demo. No es una clase del modelo de análisis: es la capa técnica
 * que guarda el grafo de objetos del dominio y lo reconstruye (en el navegador, en
 * localStorage). En el sistema real sería la base de datos.
 */
export class Repositorio {
  rangos: Rango[] = [];
  zonas: Zona[] = [];
  tipos: TipoMaterial[] = [];
  empleados: Empleado[] = [];
  permisos: PermisoExcepcional[] = [];
  vehiculos: Vehiculo[] = [];
  materiales: Material[] = [];
  misiones: Mision[] = [];
  registros: RegistroAcceso[] = [];
  private contadores: Record<string, number> = {};

  /** Próximo identificador libre de un tipo de objeto, sin consumirlo. */
  proximoId(clave: string): number {
    return (this.contadores[clave] ?? this.maximo(clave)) + 1;
  }

  /** Consume y devuelve el siguiente identificador. */
  siguienteId(clave: string): number {
    const id = this.proximoId(clave);
    this.contadores[clave] = id;
    return id;
  }

  private maximo(clave: string): number {
    const lista: { id: number }[] = ({
      mision: this.misiones, registro: this.registros, permiso: this.permisos,
      empleado: this.empleados, material: this.materiales, vehiculo: this.vehiculos,
    } as Record<string, { id: number }[]>)[clave] ?? [];
    return lista.reduce((max, o) => Math.max(max, o.id), 0);
  }

  empleado(id: number): Empleado | undefined { return this.empleados.find((e) => e.id === id); }
  mision(id: number): Mision | undefined { return this.misiones.find((m) => m.id === id); }
  vehiculo(id: number): Vehiculo | undefined { return this.vehiculos.find((v) => v.id === id); }
  material(id: number): Material | undefined { return this.materiales.find((m) => m.id === id); }
  zona(id: number): Zona | undefined { return this.zonas.find((z) => z.id === id); }

  /** Rango mínimo que exige una zona: el que la tiene en «da acceso a». */
  rangoMinimo(zona: Zona): Rango | undefined {
    return this.rangos.find((r) => r.zonas.includes(zona));
  }

  // ---------------------------------------------------------------- serialización

  aSnapshot(): Snapshot {
    const f = (d: Date | null) => (d ? d.toISOString() : null);
    return {
      version: 1,
      rangos: this.rangos.map((r) => ({ id: r.id, nombre: r.nombre, nivel: r.nivel, zonas: r.zonas.map((z) => z.id) })),
      zonas: this.zonas.map((z) => ({ id: z.id, nombre: z.nombre, tipo: z.tipo })),
      tipos: this.tipos.map((t) => ({ id: t.id, nombre: t.nombre, categoria: t.categoria })),
      empleados: this.empleados.map((e) => ({
        id: e.id, nombre: e.nombre, dni: e.dni, correo: e.correo, contrasenaHash: e.contrasenaHash,
        codigoTarjeta: e.codigoTarjeta, estado: e.estado, rol: e.rol, rango: e.rango.id,
      })),
      permisos: this.permisos.map((p) => ({
        id: p.id, concede: p.concede, motivo: p.motivo, fechaInicio: f(p.fechaInicio)!, fechaFin: f(p.fechaFin)!,
        titular: p.titular.id, responsableSeguridad: p.responsableSeguridad.id, zona: p.zona.id,
      })),
      materiales: this.materiales.map((m) => ({
        id: m.id, numeroSerie: m.numeroSerie, codigoEtiqueta: m.codigoEtiqueta, estado: m.estado, tipo: m.tipo.id,
        ultimoCambio: m.ultimoCambio ? { ...m.ultimoCambio, fechaHora: f(m.ultimoCambio.fechaHora)! } : null,
      })),
      vehiculos: this.vehiculos.map((v) => ({
        id: v.id, matricula: v.matricula, modelo: v.modelo, estado: v.estado,
        mantenimientos: v.mantenimientos.map((m) => ({ id: m.id, fecha: f(m.fecha)!, coste: m.coste, piezas: m.piezas })),
        partes: v.partes.map((p) => ({ id: p.id, fechaHora: f(p.fechaHora)!, descripcion: p.descripcion, danosGraves: p.danosGraves, mision: p.mision?.id ?? null })),
      })),
      misiones: this.misiones.map((m) => ({
        id: m.id, nombre: m.nombre, objetivo: m.objetivo, nivelRiesgo: m.nivelRiesgo, fechaInicio: f(m.fechaInicio), fechaFin: f(m.fechaFin),
        comandante: m.comandante.id, estado: m.estado, notificacionPendiente: m.notificacionPendiente,
        personal: m.personalAsignado.map((e) => e.id), vehiculos: m.vehiculos.map((v) => v.id),
        asignaciones: m.asignaciones.map((a) => ({
          id: a.id, material: a.material.id, responsable: a.responsable.id, estado: a.estado,
          fechaHoraSalida: f(a.fechaHoraSalida), fechaHoraDevolucion: f(a.fechaHoraDevolucion),
          observaciones: a.observaciones, entregadoPor: a.entregadoPor,
        })),
      })),
      registros: this.registros.map((r) => ({
        id: r.id, fechaHora: f(r.fechaHora)!, puesto: r.puesto, resultado: r.resultado,
        persona: r.persona?.id ?? null, vigilante: r.vigilante.id, zona: r.zona.id,
      })),
      contadores: { ...this.contadores },
    };
  }

  static desdeSnapshot(s: Snapshot): Repositorio {
    const repo = new Repositorio();
    repo.cargar(s);
    return repo;
  }

  /** Sustituye todo el contenido por el de una copia (deshacer una operación que ha fallado a medias). */
  restaurar(s: Snapshot): void {
    this.cargar(s);
  }

  private cargar(s: Snapshot): void {
    const d = (x: string | null) => (x ? new Date(x) : null);
    this.zonas = s.zonas.map((z) => new Zona(z.id, z.nombre, z.tipo));
    const zona = (id: number) => this.zonas.find((z) => z.id === id)!;
    const listaFija: Rango[] = [];
    for (const r of s.rangos) {
      const rango = new Rango(r.id, r.nombre, r.nivel, listaFija);
      rango.zonas.push(...r.zonas.map(zona));
      listaFija.push(rango);
    }
    this.rangos = listaFija;
    this.tipos = s.tipos.map((t) => new TipoMaterial(t.id, t.nombre, t.categoria));
    this.empleados = s.empleados.map((e) => new Empleado(
      e.id, e.nombre, e.dni, e.correo, e.contrasenaHash, e.codigoTarjeta,
      e.estado as EstadoEmpleado, e.rol as RolEmpleado, this.rangos.find((r) => r.id === e.rango)!,
    ));
    const emp = (id: number) => this.empleados.find((e) => e.id === id)!;
    this.permisos = s.permisos.map((p) => {
      const permiso = new PermisoExcepcional(p.id, p.concede, p.motivo, new Date(p.fechaInicio), new Date(p.fechaFin), emp(p.titular), emp(p.responsableSeguridad), zona(p.zona));
      permiso.titular.permisos.push(permiso);
      return permiso;
    });
    this.materiales = s.materiales.map((m) => {
      const mat = new Material(m.id, m.numeroSerie, m.codigoEtiqueta, m.estado as EstadoMaterial, this.tipos.find((t) => t.id === m.tipo)!);
      mat.ultimoCambio = m.ultimoCambio ? { autor: m.ultimoCambio.autor, estado: m.ultimoCambio.estado as EstadoMaterial, fechaHora: new Date(m.ultimoCambio.fechaHora) } : null;
      return mat;
    });
    this.vehiculos = s.vehiculos.map((v) => {
      const veh = new Vehiculo(v.id, v.matricula, v.modelo, v.estado as EstadoVehiculo);
      veh.mantenimientos.push(...v.mantenimientos.map((m) => new Mantenimiento(m.id, new Date(m.fecha), m.coste, m.piezas)));
      return veh;
    });
    this.misiones = s.misiones.map((m) => {
      const mision = new Mision(m.id, m.nombre, m.objetivo, m.nivelRiesgo as NivelRiesgo | null, d(m.fechaInicio), d(m.fechaFin), emp(m.comandante));
      mision.estado = m.estado as EstadoMision;
      mision.notificacionPendiente = m.notificacionPendiente;
      for (const id of m.personal) { const e = emp(id); mision.personalAsignado.push(e); e.misiones.push(mision); }
      for (const id of m.vehiculos) { const v = this.vehiculos.find((x) => x.id === id)!; mision.vehiculos.push(v); v.misiones.push(mision); }
      for (const a of m.asignaciones) {
        const mat = this.materiales.find((x) => x.id === a.material)!;
        const asig = new AsignacionMaterial(a.id, mision, mat, emp(a.responsable), a.estado as EstadoAsignacion);
        asig.fechaHoraSalida = d(a.fechaHoraSalida);
        asig.fechaHoraDevolucion = d(a.fechaHoraDevolucion);
        asig.observaciones = a.observaciones;
        asig.entregadoPor = a.entregadoPor;
        mision.asignaciones.push(asig);
        mat.asignaciones.push(asig);
      }
      return mision;
    });
    s.vehiculos.forEach((v, i) => {
      this.vehiculos[i].partes.push(...v.partes.map((p) => new ParteIncidencia(p.id, new Date(p.fechaHora), p.descripcion, p.danosGraves, p.mision ? this.misiones.find((m) => m.id === p.mision) ?? null : null)));
    });
    this.registros = s.registros.map((r) => new RegistroAcceso(r.id, new Date(r.fechaHora), r.puesto, r.resultado as ResultadoAcceso, r.persona ? emp(r.persona) : null, emp(r.vigilante), zona(r.zona)));
    this.contadores = { ...s.contadores };
  }
}

/** Copia serializable (JSON) de todo el estado. */
export interface Snapshot {
  version: 1;
  rangos: { id: number; nombre: string; nivel: number; zonas: number[] }[];
  zonas: { id: number; nombre: string; tipo: string }[];
  tipos: { id: number; nombre: string; categoria: string }[];
  empleados: { id: number; nombre: string; dni: string; correo: string; contrasenaHash: string; codigoTarjeta: string; estado: string; rol: string; rango: number }[];
  permisos: { id: number; concede: boolean; motivo: string; fechaInicio: string; fechaFin: string; titular: number; responsableSeguridad: number; zona: number }[];
  materiales: { id: number; numeroSerie: string; codigoEtiqueta: string; estado: string; tipo: number; ultimoCambio: { autor: string; fechaHora: string; estado: string } | null }[];
  vehiculos: { id: number; matricula: string; modelo: string; estado: string; mantenimientos: { id: number; fecha: string; coste: number; piezas: string }[]; partes: { id: number; fechaHora: string; descripcion: string; danosGraves: boolean; mision: number | null }[] }[];
  misiones: {
    id: number; nombre: string; objetivo: string; nivelRiesgo: string | null; fechaInicio: string | null; fechaFin: string | null;
    comandante: number; estado: string; notificacionPendiente: boolean; personal: number[]; vehiculos: number[];
    asignaciones: { id: number; material: number; responsable: number; estado: string; fechaHoraSalida: string | null; fechaHoraDevolucion: string | null; observaciones: string; entregadoPor: string | null }[];
  }[];
  registros: { id: number; fechaHora: string; puesto: string; resultado: string; persona: number | null; vigilante: number; zona: number }[];
  contadores: Record<string, number>;
}
