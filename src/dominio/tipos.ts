/**
 * Modelo de datos. Todo se guarda en kg y cm; la interfaz convierte a lb / pies si el perfil lo pide.
 * Cada registro tiene `id` (texto único) y `actualizadoEn` para poder sincronizar más adelante.
 */

export type Sexo = 'hombre' | 'mujer';
export type NivelActividad = 'sedentario' | 'ligero' | 'moderado' | 'alto';
export type Objetivo =
  | 'fuerza'
  | 'hipertrofia'
  | 'perdida_grasa'
  | 'recomposicion'
  | 'resistencia'
  | 'salud';
export type Nivel = 'principiante' | 'intermedio' | 'avanzado';
export type UnidadPeso = 'kg' | 'lb';
export type UnidadAltura = 'cm' | 'pie';
export type Tema = 'sistema' | 'oscuro' | 'claro';

export type Equipo =
  | 'mancuernas'
  | 'kettlebell'
  | 'banco'
  | 'barra'
  | 'rack'
  | 'smith'
  | 'poleas'
  | 'jalon_remo'
  | 'extension_curl_pierna'
  | 'prensa'
  | 'press_maquina'
  | 'barra_dominadas'
  | 'paralelas'
  | 'bandas'
  | 'peso_corporal'
  | 'cardio';

export interface Base {
  id: string;
  actualizadoEn: number;
}

export interface PerfilEquipo extends Base {
  nombre: string;
  equipo: Equipo[];
  predefinido?: boolean;
}

export interface Marca {
  ejercicio: string; // id del ejercicio
  pesoKg: number;
  reps: number;
}

export interface Perfil extends Base {
  sexo: Sexo;
  edad: number;
  alturaCm: number;
  pesoKg: number;
  actividad: NivelActividad;
  objetivo: Objetivo;
  nivel: Nivel;
  diasPorSemana: number;
  minutosPorSesion: number;
  perfilesEquipo: string[]; // ids de PerfilEquipo disponibles
  perfilEquipoPrincipal: string;
  horaEntreno: 'manana' | 'tarde' | 'noche';
  unidadPeso: UnidadPeso;
  unidadAltura: UnidadAltura;
  tema: Tema;
  cicladoCarbohidratos: boolean;
  marcas: Marca[];
  /** Ajuste acumulado de calorías, en % de la meta calculada (opcional). */
  ajusteCaloriasPct?: number;
  /** Última vez que se revisó o aplicó el ajuste de calorías. */
  ultimoAjusteISO?: string;
  /** Día en que empezó el mesociclo actual (para saber en qué semana vas). */
  inicioMesocicloISO?: string;
  /** Plan guiado de varias semanas que estás siguiendo. */
  planGuiado?: { id: string; inicioISO: string };
}

export interface MedicionCorporal extends Base {
  fecha: string; // YYYY-MM-DD
  pesoKg?: number;
  cinturaCm?: number;
}

// ───────────────────────── Entrenamiento ─────────────────────────

export type Patron =
  | 'empuje_horizontal'
  | 'empuje_vertical'
  | 'traccion_horizontal'
  | 'traccion_vertical'
  | 'sentadilla'
  | 'bisagra'
  | 'zancada'
  | 'core'
  | 'aislamiento';

export type Musculo =
  | 'pecho'
  | 'dorsales'
  | 'trapecio'
  | 'hombro_anterior'
  | 'hombro_lateral'
  | 'hombro_posterior'
  | 'biceps'
  | 'triceps'
  | 'antebrazo'
  | 'cuadriceps'
  | 'isquios'
  | 'gluteos'
  | 'aductores'
  | 'gemelos'
  | 'abdominales'
  | 'oblicuos'
  | 'lumbar';

/** Tipo de carga, para redondear al peso real (ver INCREMENTOS_EQUIPO). */
export type TipoCarga = 'mancuernas' | 'barra' | 'smith' | 'maquina' | 'poleas' | 'kettlebell' | 'corporal' | 'bandas';

export interface Ejercicio extends Base {
  nombre: string;
  patron: Patron;
  principales: Musculo[];
  secundarios: Musculo[];
  /** Todo el equipo que hace falta (por ejemplo barra + banco + rack). */
  equipo: Equipo[];
  carga: TipoCarga;
  nivel: Nivel;
  compuesto: boolean;
  /** Torso o pierna: decide la subida mínima de peso. */
  zona: 'torso' | 'pierna' | 'core';
  alternativas: string[];
  indicaciones?: string;
  personalizado?: boolean;
  oculto?: boolean;
}

export interface RegistroEntrenamiento extends Base {
  fecha: string; // YYYY-MM-DD
  inicio: number;
  fin?: number;
  perfilEquipoId: string;
  origen: 'libre' | 'programa';
  notas?: string;
  /** Orden de los ejercicios en la sesión. */
  ejercicios: string[];
}

export interface SerieRegistrada extends Base {
  entrenamientoId: string;
  ejercicioId: string;
  fecha: string;
  orden: number;
  pesoKg: number;
  reps: number;
  rir?: number;
}

export type TipoCardio = 'caminadora' | 'remo' | 'bicicleta' | 'eliptica' | 'caminata' | 'carrera' | 'otro';

export interface RegistroCardio extends Base {
  fecha: string;
  entrenamientoId?: string;
  tipo: TipoCardio;
  minutos: number;
  intensidad: 'suave' | 'moderada' | 'intensa';
  /** Solo en cardio con GPS. */
  distanciaKm?: number;
  /** Puntos del recorrido [latitud, longitud], ya reducidos. */
  ruta?: [number, number][];
}

/** Sesión guiada terminada (circuito con temporizador). */
export interface SesionGuiada extends Base {
  fecha: string;
  rutinaId: string;
  segundos: number;
  /** Si fue parte de un plan de varias semanas. */
  planId?: string;
}

// ───────────────────────── Bienestar ─────────────────────────

/** Sueño, corazón y pasos de un día (lo anotas tú o lo copias de tu reloj). */
export interface RegistroBienestar extends Base {
  fecha: string;
  horasSueno?: number;
  /** 1 = muy mal, 5 = excelente. */
  calidadSueno?: number;
  fcReposo?: number;
  pasos?: number;
}

// ───────────────────────── Alimentación ─────────────────────────

export type Momento = 'desayuno' | 'almuerzo' | 'cena' | 'snack' | 'preentreno' | 'postentreno';

export type CategoriaSuper = 'proteinas' | 'lacteos' | 'frutas_verduras' | 'granos' | 'despensa';

/** Valores por 100 g (o por 100 ml para líquidos). */
export interface Alimento extends Base {
  nombre: string;
  categoria: CategoriaSuper;
  kcal: number;
  proteinaG: number;
  carbohidratoG: number;
  grasaG: number;
  /** Porción habitual en gramos (la que aparece por defecto). */
  porcionG: number;
  propio?: boolean;
  favorito?: boolean;
  oculto?: boolean;
}

export interface RegistroComida extends Base {
  fecha: string; // YYYY-MM-DD
  momento: Momento;
  alimentoId: string;
  gramos: number;
}

export interface Macros {
  kcal: number;
  proteinaG: number;
  carbohidratoG: number;
  grasaG: number;
}

// ───────────────────────── Recetas ─────────────────────────

export type Paso = string | [texto: string, segundos: number];

export interface IngredienteReceta {
  alimentoId: string;
  gramos: number;
  /** Medida casera, por ejemplo "1 taza" o "2 piezas". */
  casero?: string;
}

export interface Receta extends Base {
  nombre: string;
  icono: string;
  momentos: Momento[];
  /** Minutos de preparación activa (sin contar la espera de cocción). */
  minutos: number;
  dificultad: 'facil' | 'media';
  porciones: number;
  ingredientes: IngredienteReceta[];
  utensilios: string[];
  pasos: Paso[];
  /** Días que se conserva en el refrigerador. */
  conservacionDias: number;
  mealPrep: boolean;
  /** Ingredientes que se pueden cambiar (ids de alimentos). */
  sustituciones: string[];
  etiquetas: string[];
  propia?: boolean;
  favorita?: boolean;
  oculta?: boolean;
}

export interface ItemDespensa extends Base {
  alimentoId: string;
  tengo: boolean;
}

/** Plan de comidas de un día: receta por momento (y cuántas porciones). */
export interface EntradaPlan extends Base {
  fecha: string;
  momento: Momento;
  recetaId: string;
  porciones: number;
}
