import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId } from '../datos/db';
import type { Alimento, CategoriaSuper, Momento, RegistroComida } from '../dominio/tipos';

export function useAlimentos(): Alimento[] | undefined {
  return useLiveQuery(async () => (await db.alimentos.toArray()).filter((a) => !a.oculto).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')), []);
}

export function useRegistrosDia(fecha: string): RegistroComida[] | undefined {
  return useLiveQuery(() => db.registrosComida.where({ fecha }).toArray(), [fecha]);
}

/** Alimentos usados en las últimas comidas, sin repetir, del más reciente al más antiguo. */
export function useRecientes(limite = 10): string[] | undefined {
  return useLiveQuery(async () => {
    const ultimos = await db.registrosComida.orderBy('fecha').reverse().limit(200).toArray();
    const ids: string[] = [];
    for (const r of ultimos) if (!ids.includes(r.alimentoId)) ids.push(r.alimentoId);
    return ids.slice(0, limite);
  }, [limite]);
}

export async function agregarComida(fecha: string, momento: Momento, alimentoId: string, gramos: number) {
  await db.registrosComida.add({ id: nuevoId(), actualizadoEn: Date.now(), fecha, momento, alimentoId, gramos });
}

export const borrarComida = (id: string) => db.registrosComida.delete(id);

export async function guardarAlimento(a: Omit<Alimento, 'id' | 'actualizadoEn'> & { id?: string }) {
  await db.alimentos.put({ ...a, id: a.id ?? nuevoId(), actualizadoEn: Date.now(), propio: a.propio ?? true });
}

export async function alternarFavorito(id: string) {
  const a = await db.alimentos.get(id);
  if (a) await db.alimentos.update(id, { favorito: !a.favorito, actualizadoEn: Date.now() });
}

export const CATEGORIA_NOMBRE: Record<CategoriaSuper, string> = {
  proteinas: 'Proteínas',
  lacteos: 'Lácteos',
  frutas_verduras: 'Frutas y verduras',
  granos: 'Granos',
  despensa: 'Despensa',
};
