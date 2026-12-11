import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../datos/db';
import type { Equipo } from '../dominio/tipos';

/** Equipo de un perfil de equipo (lista vacía mientras carga). */
export function useEquipoPorId(id: string): Equipo[] | undefined {
  return useLiveQuery(async () => (await db.perfilesEquipo.get(id))?.equipo ?? [], [id]);
}
