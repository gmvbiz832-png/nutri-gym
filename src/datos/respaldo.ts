import { db, TABLAS_RESPALDO, type BaseDatos } from './db';
import { esquemaRespaldo, type Respaldo } from './esquemas';

export const VERSION_RESPALDO = 1;

export async function exportarDatos(base: BaseDatos = db): Promise<Respaldo> {
  const [perfil, perfilesEquipo, mediciones] = await Promise.all([
    base.perfil.toArray(),
    base.perfilesEquipo.toArray(),
    base.mediciones.toArray(),
  ]);
  return {
    app: 'nutri-gym',
    version: VERSION_RESPALDO,
    exportadoEn: new Date().toISOString(),
    datos: { perfil, perfilesEquipo, mediciones },
  };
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
  const { datos } = r.data;
  await base.transaction('rw', TABLAS_RESPALDO.map((t) => base.table(t)), async () => {
    await Promise.all(TABLAS_RESPALDO.map((t) => base.table(t).clear()));
    await base.perfil.bulkAdd(datos.perfil);
    await base.perfilesEquipo.bulkAdd(datos.perfilesEquipo);
    await base.mediciones.bulkAdd(datos.mediciones);
  });
  return { ok: true, registros: datos.perfil.length + datos.perfilesEquipo.length + datos.mediciones.length };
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
