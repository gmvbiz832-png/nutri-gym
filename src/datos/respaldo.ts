import { db, TABLAS_RESPALDO, type BaseDatos } from './db';
import { esquemaRespaldo, type Respaldo } from './esquemas';
import { EJERCICIOS_BASE } from './semillas/ejercicios';
import { ALIMENTOS_BASE } from './semillas/alimentos';
import { RECETAS_BASE } from './semillas/recetas';

export const VERSION_RESPALDO = 4;

export async function exportarDatos(base: BaseDatos = db): Promise<Respaldo> {
  const tablas = await Promise.all(TABLAS_RESPALDO.map((t) => base.table(t).toArray()));
  const datos = Object.fromEntries(TABLAS_RESPALDO.map((t, i) => [t, tablas[i]])) as Respaldo['datos'];
  return { app: 'nutri-gym', version: VERSION_RESPALDO, exportadoEn: new Date().toISOString(), datos };
}

export type ResultadoImportar = { ok: true; registros: number } | { ok: false; error: string };

/** Reemplaza TODOS los datos locales por los del respaldo. Valida antes de tocar nada. */
export async function importarDatos(json: unknown, base: BaseDatos = db): Promise<ResultadoImportar> {
  const r = esquemaRespaldo.safeParse(json);
  if (!r.success) {
    const problema = r.error.issues[0];
    return {
      ok: false,
      error: `El archivo no es un respaldo válido de la app (${problema?.path.join('.') || 'raíz'}: ${problema?.message}).`,
    };
  }
  if (r.data.version > VERSION_RESPALDO) {
    return { ok: false, error: 'El respaldo viene de una versión más nueva de la app. Actualiza la app primero.' };
  }
  const datos = r.data.datos as Record<string, { id: string }[]>;
  // Un respaldo sin ejercicios (versión 1) conserva la biblioteca base.
  if (datos.ejercicios.length === 0) datos.ejercicios = EJERCICIOS_BASE;
  // Un respaldo sin alimentos (versión 1 o 2) conserva la lista básica.
  if (datos.alimentos.length === 0) datos.alimentos = ALIMENTOS_BASE;
  if (datos.recetas.length === 0) datos.recetas = RECETAS_BASE;
  await base.transaction('rw', TABLAS_RESPALDO.map((t) => base.table(t)), async () => {
    for (const t of TABLAS_RESPALDO) {
      await base.table(t).clear();
      await base.table(t).bulkAdd(datos[t]);
    }
  });
  return { ok: true, registros: TABLAS_RESPALDO.reduce((n, t) => n + datos[t].length, 0) };
}

export function descargarJSON(datos: unknown, nombreArchivo: string) {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
