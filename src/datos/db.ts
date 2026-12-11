import Dexie, { type EntityTable } from 'dexie';
import type { MedicionCorporal, Perfil, PerfilEquipo } from '../dominio/tipos';
import { PERFILES_EQUIPO_PREDEFINIDOS } from './perfilesEquipo';

/**
 * Base de datos local (IndexedDB). Las tablas de comidas, recetas, ejercicios y
 * entrenamientos se agregan en sus fases con una nueva versión del esquema.
 */
export class BaseDatos extends Dexie {
  perfil!: EntityTable<Perfil, 'id'>;
  perfilesEquipo!: EntityTable<PerfilEquipo, 'id'>;
  mediciones!: EntityTable<MedicionCorporal, 'id'>;

  constructor(nombre = 'nutri-gym') {
    super(nombre);
    this.version(1).stores({
      perfil: 'id',
      perfilesEquipo: 'id, nombre',
      mediciones: 'id, fecha',
    });
    this.on('populate', (tx) => {
      const ahora = Date.now();
      tx.table('perfilesEquipo').bulkAdd(PERFILES_EQUIPO_PREDEFINIDOS.map((p) => ({ ...p, actualizadoEn: ahora })));
    });
  }
}

export const db = new BaseDatos();

/** Tablas incluidas en el respaldo JSON, en orden. */
export const TABLAS_RESPALDO = ['perfil', 'perfilesEquipo', 'mediciones'] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number];

export const ID_PERFIL = 'yo';

export const nuevoId = () => crypto.randomUUID();
export const hoyISO = (fecha = new Date()) => {
  const d = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
};
