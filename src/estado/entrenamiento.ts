import { useLiveQuery } from 'dexie-react-hooks';
import { db, hoyISO, nuevoId } from '../datos/db';
import type { Ejercicio, Equipo, RegistroCardio, RegistroEntrenamiento, SerieRegistrada } from '../dominio/tipos';

export function useEjercicios(incluirOcultos = false): Ejercicio[] | undefined {
  return useLiveQuery(async () => {
    const todos = await db.ejercicios.toArray();
    return todos
      .filter((e) => incluirOcultos || !e.oculto)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [incluirOcultos]);
}

export function useEquipo(perfilEquipoId: string | undefined): Equipo[] | undefined {
  return useLiveQuery(
    async () => (perfilEquipoId ? ((await db.perfilesEquipo.get(perfilEquipoId))?.equipo ?? []) : []),
    [perfilEquipoId],
  );
}

/** Entrenamiento sin terminar (si hay), para retomarlo. */
export function useEntrenamientoActivo(): RegistroEntrenamiento | null | undefined {
  return useLiveQuery(async () => (await db.entrenamientos.filter((e) => e.fin === undefined).first()) ?? null, []);
}

export async function iniciarEntrenamiento(perfilEquipoId: string, origen: RegistroEntrenamiento['origen'] = 'libre', ejercicios: string[] = []) {
  const ahora = Date.now();
  const id = nuevoId();
  await db.entrenamientos.add({ id, actualizadoEn: ahora, fecha: hoyISO(), inicio: ahora, perfilEquipoId, origen, ejercicios });
  return id;
}

export async function agregarEjercicio(entrenamientoId: string, ejercicioId: string) {
  const e = await db.entrenamientos.get(entrenamientoId);
  if (!e || e.ejercicios.includes(ejercicioId)) return;
  await db.entrenamientos.update(entrenamientoId, { ejercicios: [...e.ejercicios, ejercicioId], actualizadoEn: Date.now() });
}

export async function quitarEjercicio(entrenamientoId: string, ejercicioId: string) {
  const e = await db.entrenamientos.get(entrenamientoId);
  if (!e) return;
  await db.transaction('rw', db.entrenamientos, db.series, async () => {
    await db.series.where({ entrenamientoId }).filter((s) => s.ejercicioId === ejercicioId).delete();
    await db.entrenamientos.update(entrenamientoId, {
      ejercicios: e.ejercicios.filter((x) => x !== ejercicioId),
      actualizadoEn: Date.now(),
    });
  });
}

export async function reemplazarEjercicio(entrenamientoId: string, viejo: string, nuevo: string) {
  const e = await db.entrenamientos.get(entrenamientoId);
  if (!e || e.ejercicios.includes(nuevo)) return;
  await db.transaction('rw', db.entrenamientos, db.series, async () => {
    await db.series.where({ entrenamientoId }).filter((s) => s.ejercicioId === viejo).modify({ ejercicioId: nuevo });
    await db.entrenamientos.update(entrenamientoId, {
      ejercicios: e.ejercicios.map((x) => (x === viejo ? nuevo : x)),
      actualizadoEn: Date.now(),
    });
  });
}

export async function guardarSerie(serie: Omit<SerieRegistrada, 'id' | 'actualizadoEn'> & { id?: string }) {
  const id = serie.id ?? nuevoId();
  await db.series.put({ ...serie, id, actualizadoEn: Date.now() });
  return id;
}

export const borrarSerie = (id: string) => db.series.delete(id);

export async function terminarEntrenamiento(id: string, notas?: string) {
  await db.entrenamientos.update(id, { fin: Date.now(), notas, actualizadoEn: Date.now() });
}

export async function borrarEntrenamiento(id: string) {
  await db.transaction('rw', db.entrenamientos, db.series, db.cardio, async () => {
    await db.series.where({ entrenamientoId: id }).delete();
    await db.cardio.where({ entrenamientoId: id }).delete();
    await db.entrenamientos.delete(id);
  });
}

export async function guardarCardio(c: Omit<RegistroCardio, 'id' | 'actualizadoEn'>) {
  await db.cardio.add({ ...c, id: nuevoId(), actualizadoEn: Date.now() });
}
