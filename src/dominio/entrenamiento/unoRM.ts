import { UNO_RM } from '../../config/constantes';

/**
 * 1RM estimado con Epley: peso × (1 + reps / 30).
 * Se suman las repeticiones en reserva (RIR) porque Epley supone una serie al fallo.
 * Devuelve null si la serie tiene más reps (reps + RIR) que el límite, o datos inválidos.
 */
export function unoRMEpley(pesoKg: number, reps: number, rir = 0): number | null {
  const repsEfectivas = reps + Math.max(0, rir);
  if (pesoKg <= 0 || reps < 1 || repsEfectivas > UNO_RM.repsMaximasEpley) return null;
  if (repsEfectivas === 1) return pesoKg;
  return pesoKg * (1 + repsEfectivas / 30);
}

/** Mejor 1RM estimado de una lista de series. */
export function mejorUnoRM(series: { pesoKg: number; reps: number; rir?: number }[]): number | null {
  let mejor: number | null = null;
  for (const s of series) {
    const e = unoRMEpley(s.pesoKg, s.reps, s.rir);
    if (e !== null && (mejor === null || e > mejor)) mejor = e;
  }
  return mejor;
}

/** Peso para hacer `reps` con `rir` en reserva, a partir de un 1RM (Epley invertido). */
export function pesoParaReps(unoRM: number, reps: number, rir = 0): number {
  const repsEfectivas = reps + rir;
  if (repsEfectivas <= 1) return unoRM;
  return unoRM / (1 + repsEfectivas / 30);
}
