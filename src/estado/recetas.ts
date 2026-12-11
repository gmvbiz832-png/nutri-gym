import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId } from '../datos/db';
import type { EntradaPlan, Momento, Receta } from '../dominio/tipos';
import { agregarComida } from './comidas';

export { semanaDe } from '../dominio/fechas';

export function useRecetas(): Receta[] | undefined {
  return useLiveQuery(async () => (await db.recetas.toArray()).filter((r) => !r.oculta).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), []);
}

export function useRecetaPorId(id: string): Receta | null | undefined {
  return useLiveQuery(async () => (await db.recetas.get(id)) ?? null, [id]);
}

/** Alimentos que tienes en casa (ids). */
export function useDespensa(): Set<string> {
  const lista = useLiveQuery(() => db.despensa.toArray(), []) ?? [];
  return new Set(lista.filter((i) => i.tengo).map((i) => i.alimentoId));
}

export async function alternarDespensa(alimentoId: string, tengo: boolean) {
  const actual = await db.despensa.where({ alimentoId }).first();
  if (actual) await db.despensa.update(actual.id, { tengo, actualizadoEn: Date.now() });
  else await db.despensa.add({ id: nuevoId(), actualizadoEn: Date.now(), alimentoId, tengo });
}

export async function alternarFavoritaReceta(id: string) {
  const r = await db.recetas.get(id);
  if (r) await db.recetas.update(id, { favorita: !r.favorita, actualizadoEn: Date.now() });
}

/** Registra la receta como comidas del día: un registro por ingrediente, con los gramos de las porciones que comiste. */
export async function registrarReceta(receta: Receta, fecha: string, momento: Momento, porciones: number) {
  const f = porciones / receta.porciones;
  for (const i of receta.ingredientes) {
    if (i.gramos > 0) await agregarComida(fecha, momento, i.alimentoId, Math.round(i.gramos * f * 10) / 10);
  }
}

export function usePlan(desde: string, hasta: string): EntradaPlan[] | undefined {
  return useLiveQuery(() => db.planSemanal.where('fecha').between(desde, hasta, true, true).toArray(), [desde, hasta]);
}

export async function ponerEnPlan(fecha: string, momento: Momento, recetaId: string, porciones = 1) {
  const existente = await db.planSemanal.where({ fecha }).filter((e) => e.momento === momento).first();
  if (existente) await db.planSemanal.update(existente.id, { recetaId, porciones, actualizadoEn: Date.now() });
  else await db.planSemanal.add({ id: nuevoId(), actualizadoEn: Date.now(), fecha, momento, recetaId, porciones });
}

export const quitarDelPlan = (id: string) => db.planSemanal.delete(id);
