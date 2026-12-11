import { PROGRESION } from '../../config/constantes';
import { redondearAIncremento } from '../unidades';
import type { TipoCarga } from '../tipos';

export interface SerieHecha {
  pesoKg: number;
  reps: number;
  rir?: number;
}

export type Decision =
  | { accion: 'subir_peso'; pesoKg: number }
  | { accion: 'subir_reps'; repsObjetivo: number }
  | { accion: 'mantener' }
  | { accion: 'bajar_peso'; pesoKg: number }
  | { accion: 'cambiar_variante' };

export interface EntradaProgresion {
  /** Series de la última sesión en este ejercicio. */
  series: SerieHecha[];
  repsObjetivo: { min: number; max: number };
  rirObjetivo: number;
  /** Doble progresión: primero subir reps hasta el tope, luego subir peso. */
  doble: boolean;
  zona: 'torso' | 'pierna' | 'core';
  carga: TipoCarga;
  /** Sesiones seguidas en que no se cumplió (antes de esta). */
  fallosSeguidos: number;
  unidad: 'kg' | 'lb';
}

const cumple = (s: SerieHecha, reps: number, rirObjetivo: number) =>
  s.reps >= reps && (s.rir === undefined || s.rir >= rirObjetivo);

/** Reglas de progresión automática (3.6), en orden. */
export function decidirProgresion(e: EntradaProgresion): Decision {
  if (e.series.length === 0) return { accion: 'mantener' };
  const pesoActual = Math.max(...e.series.map((s) => s.pesoKg));
  const todas = e.series.every((s) => cumple(s, e.repsObjetivo.min, e.rirObjetivo));

  if (todas) {
    if (e.doble) {
      const topeEnTodas = e.series.every((s) => s.reps >= e.repsObjetivo.max);
      if (!topeEnTodas) return { accion: 'subir_reps', repsObjetivo: Math.min(...e.series.map((s) => s.reps)) + 1 };
    }
    const minimoKg = e.zona === 'pierna' ? PROGRESION.subidaMinimaKgPierna.min : PROGRESION.subidaMinimaKgTorso.min;
    const porcentaje = pesoActual * (1 + PROGRESION.subidaPorcentaje.min / 100);
    const minimo = pesoActual + (e.unidad === 'kg' ? minimoKg : minimoKg * 2.20462);
    const nuevo = redondearAIncremento(Math.max(porcentaje, minimo), e.carga, e.unidad, 'arriba');
    return { accion: 'subir_peso', pesoKg: nuevo };
  }

  // No se cumplió: se mantiene. A la segunda sesión seguida, baja peso o cambia de variante.
  if (e.fallosSeguidos >= 1) {
    if (e.carga === 'corporal' || e.carga === 'bandas') return { accion: 'cambiar_variante' };
    const medio = (PROGRESION.bajadaTrasDosFallos.min + PROGRESION.bajadaTrasDosFallos.max) / 2;
    const nuevo = redondearAIncremento(pesoActual * (1 - medio / 100), e.carga, e.unidad, 'abajo');
    return { accion: 'bajar_peso', pesoKg: nuevo };
  }
  return { accion: 'mantener' };
}

/** ¿Conviene adelantar la semana de descarga? (varios ejercicios estancados a la vez). */
export function convieneDescarga(estancados: number): boolean {
  return estancados >= PROGRESION.ejerciciosEstancadosParaDescarga;
}

export const REDUCCION_DESCARGA = {
  volumen: PROGRESION.descarga.reduccionVolumen,
};

/**
 * Cuántas sesiones seguidas (desde la más reciente) no se cumplió el mínimo de reps en alguna serie.
 * `sesiones` va de la más reciente a la más antigua.
 */
export function fallosSeguidos(sesiones: SerieHecha[][], repsMin: number, rirObjetivo: number): number {
  let n = 0;
  for (const ses of sesiones) {
    if (ses.length === 0) break;
    if (ses.every((x) => cumple(x, repsMin, rirObjetivo))) break;
    n++;
  }
  return n;
}

/** Texto corto de la sugerencia para hoy. */
export function textoDecision(d: Decision, formato: (kg: number) => string, repsTexto: string): string {
  switch (d.accion) {
    case 'subir_peso': return `Sube a ${formato(d.pesoKg)}`;
    case 'subir_reps': return `Mismo peso, apunta a ${d.repsObjetivo} reps`;
    case 'mantener': return `Mantén el peso (${repsTexto})`;
    case 'bajar_peso': return `Baja a ${formato(d.pesoKg)}`;
    case 'cambiar_variante': return 'Cambia de variante: no cumpliste dos sesiones seguidas';
  }
}
