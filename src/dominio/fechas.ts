/** Utilidades de fechas del dominio. Las misiones trabajan con días completos. */

/** Dos periodos [i1, f1] y [i2, f2] se solapan si comparten al menos un instante (RN-04). */
export function seSolapan(i1: Date, f1: Date, i2: Date, f2: Date): boolean {
  return i1.getTime() <= f2.getTime() && i2.getTime() <= f1.getTime();
}

/** Devuelve la fecha a las 00:00 del mismo día. */
export function inicioDelDia(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Suma días naturales a una fecha. */
export function sumarDias(d: Date, dias: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + dias);
  return r;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «12 dic» */
export function formatoDia(d: Date): string {
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

/** «12–15 dic» o «30 nov – 2 dic» */
export function formatoPeriodo(i: Date, f: Date): string {
  if (i.getMonth() === f.getMonth() && i.getFullYear() === f.getFullYear()) {
    return `${i.getDate()}–${f.getDate()} ${MESES[f.getMonth()]}`;
  }
  return `${formatoDia(i)} – ${formatoDia(f)}`;
}

/** «24/11/2026 18:32» */
export function formatoFechaHora(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
