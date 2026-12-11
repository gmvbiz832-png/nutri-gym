import Dexie, { type EntityTable } from 'dexie';
import type {
  Ejercicio,
  MedicionCorporal,
  Perfil,
  PerfilEquipo,
  RegistroCardio,
  RegistroEntrenamiento,
  SerieRegistrada,
} from '../dominio/tipos';
import { PERFILES_EQUIPO_PREDEFINIDOS } from './perfilesEquipo';
import { EJERCICIOS_BASE } from './semillas/ejercicios';

/** Base de datos local (IndexedDB). Cada fase nueva agrega tablas con una nueva versión. */
export class BaseDatos extends Dexie {
  perfil!: EntityTable<Perfil, 'id'>;
  perfilesEquipo!: EntityTable<PerfilEquipo, 'id'>;
  mediciones!: EntityTable<MedicionCorporal, 'id'>;
  ejercicios!: EntityTable<Ejercicio, 'id'>;
  entrenamientos!: EntityTable<RegistroEntrenamiento, 'id'>;
  series!: EntityTable<SerieRegistrada, 'id'>;
  cardio!: EntityTable<RegistroCardio, 'id'>;

  constructor(nombre = 'nutri-gym') {
    super(nombre);
    this.version(1).stores({
      perfil: 'id',
      perfilesEquipo: 'id, nombre',
      mediciones: 'id, fecha',
    });
    this.version(2).stores({
      ejercicios: 'id, nombre, patron',
      entrenamientos: 'id, fecha, fin',
      series: 'id, entrenamientoId, ejercicioId, fecha, [ejercicioId+fecha]',
      cardio: 'id, fecha, entrenamientoId',
    });
    this.on('populate', (tx) => {
      const ahora = Date.now();
      tx.table('perfilesEquipo').bulkAdd(PERFILES_EQUIPO_PREDEFINIDOS.map((p) => ({ ...p, actualizadoEn: ahora })));
    });
    // Agrega los ejercicios base que falten (al instalar o al actualizar la app). No toca los editados.
    this.on('ready', async (base) => {
      const b = base as BaseDatos;
      const existentes = new Set(await b.ejercicios.toCollection().primaryKeys());
      const faltan = EJERCICIOS_BASE.filter((e) => !existentes.has(e.id));
      if (faltan.length) await b.ejercicios.bulkAdd(faltan);
    });
  }
}

export const db = new BaseDatos();

/** Tablas incluidas en el respaldo JSON, en orden. */
export const TABLAS_RESPALDO = [
  'perfil',
  'perfilesEquipo',
  'mediciones',
  'ejercicios',
  'entrenamientos',
  'series',
  'cardio',
] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number];

export const ID_PERFIL = 'yo';

export const nuevoId = () => crypto.randomUUID();
export const hoyISO = (fecha = new Date()) => {
  const d = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
};
