/** Fecha local en formato YYYY-MM-DD. */
export function aISO(fecha: Date): string {
  const d = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
}

/** Los 7 días (lunes a domingo) de la semana que contiene `fecha` (YYYY-MM-DD). */
export function semanaDe(fecha: string): string[] {
  const d = new Date(`${fecha}T12:00:00`);
  const dia = (d.getDay() + 6) % 7; // lunes = 0
  d.setDate(d.getDate() - dia);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return aISO(x);
  });
}
