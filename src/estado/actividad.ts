import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId } from '../datos/db';
import type { RegistroBienestar, SesionGuiada } from '../dominio/tipos';

export function useGuiadas(): SesionGuiada[] | undefined {
  return useLiveQuery(() => db.guiados.orderBy('fecha').reverse().toArray(), []);
}

export async function guardarGuiada(s: Omit<SesionGuiada, 'id' | 'actualizadoEn'>) {
  await db.guiados.add({ ...s, id: nuevoId(), actualizadoEn: Date.now() });
}

/** Registros de bienestar de los últimos `dias` días, de más antiguo a más reciente. */
export function useBienestar(dias = 30): RegistroBienestar[] | undefined {
  return useLiveQuery(async () => (await db.bienestar.orderBy('fecha').reverse().limit(dias).toArray()).reverse(), [dias]);
}

export async function guardarBienestar(fecha: string, cambio: Partial<Omit<RegistroBienestar, 'id' | 'fecha' | 'actualizadoEn'>>) {
  const actual = await db.bienestar.where({ fecha }).first();
  if (actual) await db.bienestar.update(actual.id, { ...cambio, actualizadoEn: Date.now() });
  else await db.bienestar.add({ id: nuevoId(), actualizadoEn: Date.now(), fecha, ...cambio });
}
