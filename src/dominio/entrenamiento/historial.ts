import type { SerieRegistrada } from '../tipos';
import { mejorUnoRM } from './unoRM';

/** Agrupa series por entrenamiento, en orden. */
function porEntrenamiento(series: readonly SerieRegistrada[]) {
  const mapa = new Map<string, SerieRegistrada[]>();
  for (const s of series) {
    const lista = mapa.get(s.entrenamientoId) ?? [];
    lista.push(s);
    mapa.set(s.entrenamientoId, lista);
  }
  for (const lista of mapa.values()) lista.sort((a, b) => a.orden - b.orden);
  return mapa;
}

/**
 * Series de la última sesión anterior en que se hizo el ejercicio
 * (excluye el entrenamiento actual). `series` = todas las series de ese ejercicio.
 */
export function ultimaVez(series: readonly SerieRegistrada[], excluirEntrenamiento?: string): SerieRegistrada[] {
  return sesionesAnteriores(series, excluirEntrenamiento)[0] ?? [];
}

/** 1RM estimado por fecha (el mejor de cada día), del más antiguo al más reciente. */
export function historialUnoRM(series: readonly SerieRegistrada[]): { fecha: string; unoRM: number }[] {
  const porFecha = new Map<string, SerieRegistrada[]>();
  for (const s of series) porFecha.set(s.fecha, [...(porFecha.get(s.fecha) ?? []), s]);
  return [...porFecha.entries()]
    .map(([fecha, lista]) => ({ fecha, unoRM: mejorUnoRM(lista) }))
    .filter((x): x is { fecha: string; unoRM: number } => x.unoRM !== null)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Volumen (peso × reps) de un conjunto de series, en kg. */
export const volumen = (series: readonly Pick<SerieRegistrada, 'pesoKg' | 'reps'>[]) =>
  series.reduce((t, s) => t + s.pesoKg * s.reps, 0);

/**
 * Sesiones anteriores del ejercicio (sin la actual), de la más reciente a la más antigua,
 * cada una con sus series en orden.
 */
export function sesionesAnteriores(series: readonly SerieRegistrada[], excluirEntrenamiento?: string): SerieRegistrada[][] {
  return [...porEntrenamiento(series.filter((s) => s.entrenamientoId !== excluirEntrenamiento)).values()].sort(
    (a, b) => b[0].fecha.localeCompare(a[0].fecha) || b[0].actualizadoEn - a[0].actualizadoEn,
  );
}
