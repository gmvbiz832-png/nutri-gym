import type { Musculo, Nivel, Patron, TipoCardio } from '../../dominio/tipos';

export const NOMBRE_PATRON: Record<Patron, string> = {
  empuje_horizontal: 'Empuje horizontal',
  empuje_vertical: 'Empuje vertical',
  traccion_horizontal: 'Tracción horizontal',
  traccion_vertical: 'Tracción vertical',
  sentadilla: 'Sentadilla',
  bisagra: 'Bisagra de cadera',
  zancada: 'Zancada',
  core: 'Core',
  aislamiento: 'Aislamiento',
};

export const NOMBRE_MUSCULO: Record<Musculo, string> = {
  pecho: 'Pecho',
  dorsales: 'Dorsales',
  trapecio: 'Trapecio',
  hombro_anterior: 'Hombro frontal',
  hombro_lateral: 'Hombro lateral',
  hombro_posterior: 'Hombro posterior',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazo: 'Antebrazo',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquiotibiales',
  gluteos: 'Glúteos',
  aductores: 'Aductores',
  gemelos: 'Gemelos',
  abdominales: 'Abdominales',
  oblicuos: 'Oblicuos',
  lumbar: 'Lumbar',
};

export const NOMBRE_NIVEL_CORTO: Record<Nivel, string> = {
  principiante: 'Principiante',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

export const NOMBRE_CARDIO: Record<TipoCardio, string> = {
  caminadora: 'Caminadora',
  remo: 'Remo',
  bicicleta: 'Bicicleta',
  eliptica: 'Elíptica',
  caminata: 'Caminata',
  carrera: 'Carrera',
  otro: 'Otro',
};
