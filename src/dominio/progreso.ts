import { ALERTAS } from '../config/constantes';
import { unoRMEpley } from './entrenamiento/unoRM';
import { semanaDe } from './fechas';
import { macrosDe } from './nutricion/diario';
import type { Alimento, Musculo, RegistroComida } from './tipos';

export interface Punto {
  fecha?: string;
  semana?: string;
  valor: number;
}

/** Lunes de la semana de `fecha` (YYYY-MM-DD). Sirve como clave de semana. */
export const semanaClave = (fecha: string) => semanaDe(fecha)[0];

/** Promedio de los valores de cada semana. Entrada: puntos con fecha. */
export function promedioPorSemana(puntos: { fecha: string; valor: number }[]): { semana: string; valor: number }[] {
  const grupos = new Map<string, number[]>();
  for (const p of puntos) {
    const s = semanaClave(p.fecha);
    grupos.set(s, [...(grupos.get(s) ?? []), p.valor]);
  }
  return [...grupos]
    .map(([semana, v]) => ({ semana, valor: v.reduce((a, b) => a + b, 0) / v.length }))
    .sort((a, b) => a.semana.localeCompare(b.semana));
}

/** Total por día de kcal o proteína de los registros de comida. */
export function totalesPorDia(
  registros: Pick<RegistroComida, 'fecha' | 'alimentoId' | 'gramos'>[],
  alimentos: Pick<Alimento, 'id' | 'kcal' | 'proteinaG' | 'carbohidratoG' | 'grasaG'>[],
  campo: 'kcal' | 'proteinaG',
): { fecha: string; valor: number }[] {
  const porId = new Map(alimentos.map((a) => [a.id, a]));
  const dias = new Map<string, number>();
  for (const r of registros) {
    const a = porId.get(r.alimentoId);
    if (!a) continue;
    dias.set(r.fecha, (dias.get(r.fecha) ?? 0) + macrosDe(a, r.gramos)[campo]);
  }
  return [...dias].map(([fecha, valor]) => ({ fecha, valor }));
}

/** Mejor 1RM estimado por día para un ejercicio, de más antigua a más reciente. */
export function e1rmHistorial(
  series: { ejercicioId: string; fecha: string; pesoKg: number; reps: number; rir?: number }[],
  ejercicioId: string,
): { fecha: string; valor: number }[] {
  const dias = new Map<string, number>();
  for (const s of series) {
    if (s.ejercicioId !== ejercicioId) continue;
    const e = unoRMEpley(s.pesoKg, s.reps, s.rir ?? 0);
    if (e === null) continue;
    dias.set(s.fecha, Math.max(dias.get(s.fecha) ?? 0, e));
  }
  return [...dias]
    .map(([fecha, valor]) => ({ fecha, valor }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Series hechas por grupo muscular principal en una semana. */
export function seriesDeSemana(
  series: { ejercicioId: string; fecha: string }[],
  ejercicios: { id: string; principales: Musculo[] }[],
  semana: string,
): { musculo: Musculo; series: number }[] {
  const porId = new Map(ejercicios.map((e) => [e.id, e]));
  const cuenta = new Map<Musculo, number>();
  for (const s of series) {
    if (semanaClave(s.fecha) !== semana) continue;
    const e = porId.get(s.ejercicioId);
    if (!e) continue;
    for (const m of e.principales) cuenta.set(m, (cuenta.get(m) ?? 0) + 1);
  }
  return [...cuenta].map(([musculo, series]) => ({ musculo, series })).sort((a, b) => b.series - a.series);
}

/** Porcentaje de días registrados de la semana con proteína suficiente (≥ porcentaje de la meta). */
export function cumplimientoProteinaPorSemana(
  diario: { fecha: string; valor: number }[],
  metaG: number,
  porcentaje = ALERTAS.porcentajeProteinaBaja,
): { semana: string; valor: number }[] {
  const umbral = (metaG * porcentaje) / 100;
  const grupos = new Map<string, { total: number; cumplidos: number }>();
  for (const d of diario) {
    const s = semanaClave(d.fecha);
    const g = grupos.get(s) ?? { total: 0, cumplidos: 0 };
    g.total++;
    if (d.valor >= umbral) g.cumplidos++;
    grupos.set(s, g);
  }
  return [...grupos]
    .map(([semana, g]) => ({ semana, valor: (g.cumplidos / g.total) * 100 }))
    .sort((a, b) => a.semana.localeCompare(b.semana));
}

/** Adherencia: días con entreno frente a días previstos por semana, en %, tope 100. */
export function adherenciaSemanal(
  entrenamientos: { fecha: string }[],
  diasPorSemana: number,
  semanas: string[],
): { semana: string; valor: number }[] {
  return semanas.map((semana) => {
    const dias = new Set(entrenamientos.filter((e) => semanaClave(e.fecha) === semana).map((e) => e.fecha));
    return { semana, valor: Math.min(100, (dias.size / Math.max(1, diasPorSemana)) * 100) };
  });
}
