import { NUTRICION } from '../../config/constantes';
import type { Alimento, Macros, Momento, RegistroComida } from '../tipos';

export const ORDEN_MOMENTOS: Momento[] = ['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno'];

/** Macros de una cantidad de un alimento (valores por 100 g). */
export function macrosDe(alimento: Pick<Alimento, 'kcal' | 'proteinaG' | 'carbohidratoG' | 'grasaG'>, gramos: number): Macros {
  const f = gramos / 100;
  return {
    kcal: alimento.kcal * f,
    proteinaG: alimento.proteinaG * f,
    carbohidratoG: alimento.carbohidratoG * f,
    grasaG: alimento.grasaG * f,
  };
}

export function sumar(lista: Macros[]): Macros {
  return lista.reduce(
    (t, m) => ({
      kcal: t.kcal + m.kcal,
      proteinaG: t.proteinaG + m.proteinaG,
      carbohidratoG: t.carbohidratoG + m.carbohidratoG,
      grasaG: t.grasaG + m.grasaG,
    }),
    { kcal: 0, proteinaG: 0, carbohidratoG: 0, grasaG: 0 },
  );
}

/** Totales del día a partir de los registros y la biblioteca de alimentos. */
export function totalesDia(registros: RegistroComida[], alimentos: Pick<Alimento, 'id' | 'kcal' | 'proteinaG' | 'carbohidratoG' | 'grasaG'>[]): Macros {
  const porId = new Map(alimentos.map((a) => [a.id, a]));
  return sumar(
    registros.flatMap((r) => {
      const a = porId.get(r.alimentoId);
      return a ? [macrosDe(a, r.gramos)] : [];
    }),
  );
}

/**
 * Ciclado de carbohidratos (opcional). Los días de entreno llevan más carbohidratos y los de descanso menos,
 * con el mismo total semanal. Las calorías de la semana no cambian.
 */
export function cicladoCarbohidratos(meta: MetaNutricional, esDiaEntreno: boolean, diasEntreno: number): MetaNutricional {
  const p = NUTRICION.cicladoCarbohidratos.porcentajeExtraDiaEntreno / 100;
  const diasDescanso = 7 - diasEntreno;
  const extra = diasEntreno > 0 && diasDescanso > 0 ? (p * diasEntreno) / diasDescanso : 0;
  const carbos = esDiaEntreno ? meta.carbohidratoG * (1 + p) : meta.carbohidratoG * (1 - extra);
  const carbohidratoG = Math.round(carbos);
  return { ...meta, carbohidratoG, kcal: Math.round(meta.proteinaG * 4 + meta.grasaG * 9 + carbohidratoG * 4) };
}

export interface MetaNutricional extends Macros {
  // kcal, proteína, carbohidratos y grasa del día (metas, no consumo)
}

/** Progreso de un valor frente a la meta, 0–1+ (para barras). */
export const progreso = (valor: number, meta: number) => (meta > 0 ? valor / meta : 0);
