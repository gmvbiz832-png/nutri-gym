import Dexie, { type EntityTable } from 'dexie';
import type {
  Receta,
  ItemDespensa,
  EntradaPlan,
  Alimento,
  RegistroComida,
  Ejercicio,
  MedicionCorporal,
  Perfil,
  PerfilEquipo,
  RegistroCardio,
  RegistroBienestar,
  SesionGuiada,
  RegistroEntrenamiento,
  SerieRegistrada,
} from '../dominio/tipos';
import { PERFILES_EQUIPO_PREDEFINIDOS } from './perfilesEquipo';
import { EJERCICIOS_BASE } from './semillas/ejercicios';
import { ALIMENTOS_BASE } from './semillas/alimentos';
import { RECETAS_BASE } from './semillas/recetas';

/** Base de datos local (IndexedDB). Cada fase nueva agrega tablas con una nueva versión. */
export class BaseDatos extends Dexie {
  perfil!: EntityTable<Perfil, 'id'>;
  perfilesEquipo!: EntityTable<PerfilEquipo, 'id'>;
  mediciones!: EntityTable<MedicionCorporal, 'id'>;
  ejercicios!: EntityTable<Ejercicio, 'id'>;
  entrenamientos!: EntityTable<RegistroEntrenamiento, 'id'>;
  series!: EntityTable<SerieRegistrada, 'id'>;
  cardio!: EntityTable<RegistroCardio, 'id'>;
  alimentos!: EntityTable<Alimento, 'id'>;
  registrosComida!: EntityTable<RegistroComida, 'id'>;
  recetas!: EntityTable<Receta, 'id'>;
  despensa!: EntityTable<ItemDespensa, 'id'>;
  planSemanal!: EntityTable<EntradaPlan, 'id'>;
  guiados!: EntityTable<SesionGuiada, 'id'>;
  bienestar!: EntityTable<RegistroBienestar, 'id'>;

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
    this.version(3).stores({
      alimentos: 'id, nombre, categoria, favorito',
      registrosComida: 'id, fecha, momento, alimentoId',
    });
    this.version(4).stores({
      recetas: 'id, nombre, favorita',
      despensa: 'id, alimentoId',
      planSemanal: 'id, fecha, momento',
    });
    this.version(5).stores({
      guiados: 'id, fecha, rutinaId, planId',
      bienestar: 'id, fecha',
    });
    this.on('populate', (tx) => {
      const ahora = Date.now();
      tx.table('perfilesEquipo').bulkAdd(PERFILES_EQUIPO_PREDEFINIDOS.map((p) => ({ ...p, actualizadoEn: ahora })));
    });
    // Agrega los ejercicios y alimentos base que falten (al instalar o al actualizar). No toca los editados.
    this.on('ready', async (base) => {
      const b = base as BaseDatos;
      const ejercicios = new Set(await b.ejercicios.toCollection().primaryKeys());
      const faltanEj = EJERCICIOS_BASE.filter((e) => !ejercicios.has(e.id));
      if (faltanEj.length) await b.ejercicios.bulkAdd(faltanEj);
      const alimentos = new Set(await b.alimentos.toCollection().primaryKeys());
      const faltanAl = ALIMENTOS_BASE.filter((a) => !alimentos.has(a.id));
      if (faltanAl.length) await b.alimentos.bulkAdd(faltanAl);
      const recetas = new Set(await b.recetas.toCollection().primaryKeys());
      const faltanRe = RECETAS_BASE.filter((r) => !recetas.has(r.id));
      if (faltanRe.length) await b.recetas.bulkAdd(faltanRe);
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
  'alimentos',
  'registrosComida',
  'recetas',
  'despensa',
  'planSemanal',
  'guiados',
  'bienestar',
] as const;
export type TablaRespaldo = (typeof TABLAS_RESPALDO)[number];

export const ID_PERFIL = 'yo';

export const nuevoId = () => crypto.randomUUID();
export const hoyISO = (fecha = new Date()) => {
  const d = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
};
