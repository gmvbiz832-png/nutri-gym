import type { Nivel, NivelActividad, Objetivo } from '../../dominio/tipos';
import type { Opcion } from '../../componentes/ui';

export const OPCIONES_ACTIVIDAD: Opcion<NivelActividad>[] = [
  { valor: 'sedentario', etiqueta: 'Sedentario', detalle: 'Trabajo sentado, poco movimiento' },
  { valor: 'ligero', etiqueta: 'Ligero', detalle: 'Camino algo, de pie parte del día' },
  { valor: 'moderado', etiqueta: 'Moderado', detalle: 'Trabajo activo o camino mucho' },
  { valor: 'alto', etiqueta: 'Alto', detalle: 'Trabajo físico pesado' },
];

export const OPCIONES_OBJETIVO: Opcion<Objetivo>[] = [
  { valor: 'perdida_grasa', etiqueta: 'Perder grasa', detalle: 'Déficit de calorías, manteniendo músculo y fuerza' },
  { valor: 'recomposicion', etiqueta: 'Recomposición', detalle: 'Perder grasa y ganar músculo a la vez, casi sin déficit' },
  { valor: 'hipertrofia', etiqueta: 'Ganar músculo', detalle: 'Ligero superávit de calorías' },
  { valor: 'fuerza', etiqueta: 'Fuerza', detalle: 'Levantar más peso en los básicos' },
  { valor: 'resistencia', etiqueta: 'Resistencia muscular', detalle: 'Muchas repeticiones, poco descanso' },
  { valor: 'salud', etiqueta: 'Salud general', detalle: 'Moverme y sentirme bien' },
];

export const OPCIONES_NIVEL: Opcion<Nivel>[] = [
  { valor: 'principiante', etiqueta: 'Principiante', detalle: 'Menos de 1 año entrenando constante' },
  { valor: 'intermedio', etiqueta: 'Intermedio', detalle: 'Entre 1 y 3 años' },
  { valor: 'avanzado', etiqueta: 'Avanzado', detalle: 'Más de 3 años' },
];

export const NOMBRE_OBJETIVO = Object.fromEntries(OPCIONES_OBJETIVO.map((o) => [o.valor, o.etiqueta])) as Record<Objetivo, string>;
export const NOMBRE_NIVEL = Object.fromEntries(OPCIONES_NIVEL.map((o) => [o.valor, o.etiqueta])) as Record<Nivel, string>;

/** Ejercicios principales para registrar marcas (los ids coinciden con la biblioteca de ejercicios). */
export const EJERCICIOS_MARCAS = [
  { id: 'press-banca', nombre: 'Press de banca (Smith o barra)' },
  { id: 'sentadilla', nombre: 'Sentadilla (Smith o barra)' },
  { id: 'peso-muerto-rumano', nombre: 'Peso muerto rumano' },
  { id: 'press-hombro-mancuernas', nombre: 'Press de hombro con mancuernas' },
  { id: 'remo-mancuerna', nombre: 'Remo con mancuerna' },
  { id: 'jalon-pecho', nombre: 'Jalón al pecho' },
];
