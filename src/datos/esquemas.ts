import { z } from 'zod';

const base = { id: z.string().min(1), actualizadoEn: z.number() };

const equipo = z.enum([
  'mancuernas', 'kettlebell', 'banco', 'barra', 'rack', 'smith', 'poleas', 'jalon_remo',
  'extension_curl_pierna', 'prensa', 'press_maquina', 'barra_dominadas', 'paralelas',
  'bandas', 'peso_corporal', 'cardio',
]);

export const esquemaPerfil = z.object({
  ...base,
  sexo: z.enum(['hombre', 'mujer']),
  edad: z.number().int().positive(),
  alturaCm: z.number().positive(),
  pesoKg: z.number().positive(),
  actividad: z.enum(['sedentario', 'ligero', 'moderado', 'alto']),
  objetivo: z.enum(['fuerza', 'hipertrofia', 'perdida_grasa', 'recomposicion', 'resistencia', 'salud']),
  nivel: z.enum(['principiante', 'intermedio', 'avanzado']),
  diasPorSemana: z.number().int().min(2).max(6),
  minutosPorSesion: z.number().int().positive(),
  perfilesEquipo: z.array(z.string()),
  perfilEquipoPrincipal: z.string(),
  horaEntreno: z.enum(['manana', 'tarde', 'noche']),
  unidadPeso: z.enum(['kg', 'lb']),
  unidadAltura: z.enum(['cm', 'pie']),
  tema: z.enum(['sistema', 'oscuro', 'claro']),
  cicladoCarbohidratos: z.boolean(),
  ajusteCaloriasPct: z.number().optional(),
  ultimoAjusteISO: z.string().optional(),
  inicioMesocicloISO: z.string().optional(),
  planGuiado: z.object({ id: z.string(), inicioISO: z.string() }).optional(),
  marcas: z.array(z.object({ ejercicio: z.string(), pesoKg: z.number().positive(), reps: z.number().int().positive() })),
});

export const esquemaPerfilEquipo = z.object({
  ...base,
  nombre: z.string().min(1),
  equipo: z.array(equipo),
  predefinido: z.boolean().optional(),
});

export const esquemaMedicion = z.object({
  ...base,
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pesoKg: z.number().positive().optional(),
  cinturaCm: z.number().positive().optional(),
});

const musculo = z.enum([
  'pecho', 'dorsales', 'trapecio', 'hombro_anterior', 'hombro_lateral', 'hombro_posterior', 'biceps', 'triceps',
  'antebrazo', 'cuadriceps', 'isquios', 'gluteos', 'aductores', 'gemelos', 'abdominales', 'oblicuos', 'lumbar',
]);
const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const esquemaEjercicio = z.object({
  ...base,
  nombre: z.string().min(1),
  patron: z.enum(['empuje_horizontal', 'empuje_vertical', 'traccion_horizontal', 'traccion_vertical', 'sentadilla', 'bisagra', 'zancada', 'core', 'aislamiento']),
  principales: z.array(musculo),
  secundarios: z.array(musculo),
  equipo: z.array(equipo),
  carga: z.enum(['mancuernas', 'barra', 'smith', 'maquina', 'poleas', 'kettlebell', 'corporal', 'bandas']),
  nivel: z.enum(['principiante', 'intermedio', 'avanzado']),
  compuesto: z.boolean(),
  zona: z.enum(['torso', 'pierna', 'core']),
  alternativas: z.array(z.string()),
  indicaciones: z.string().optional(),
  personalizado: z.boolean().optional(),
  oculto: z.boolean().optional(),
});

export const esquemaEntrenamiento = z.object({
  ...base,
  fecha,
  inicio: z.number(),
  fin: z.number().optional(),
  perfilEquipoId: z.string(),
  origen: z.enum(['libre', 'programa']),
  notas: z.string().optional(),
  ejercicios: z.array(z.string()),
});

export const esquemaSerie = z.object({
  ...base,
  entrenamientoId: z.string(),
  ejercicioId: z.string(),
  fecha,
  orden: z.number(),
  pesoKg: z.number().min(0),
  reps: z.number().int().min(0),
  rir: z.number().min(0).optional(),
});

export const esquemaCardio = z.object({
  ...base,
  fecha,
  entrenamientoId: z.string().optional(),
  tipo: z.enum(['caminadora', 'remo', 'bicicleta', 'eliptica', 'caminata', 'carrera', 'otro']),
  minutos: z.number().positive(),
  intensidad: z.enum(['suave', 'moderada', 'intensa']),
  distanciaKm: z.number().min(0).optional(),
  ruta: z.array(z.tuple([z.number(), z.number()])).optional(),
});

export const esquemaGuiada = z.object({
  ...base,
  fecha,
  rutinaId: z.string(),
  segundos: z.number().min(0),
  planId: z.string().optional(),
});

export const esquemaBienestar = z.object({
  ...base,
  fecha,
  horasSueno: z.number().min(0).max(24).optional(),
  calidadSueno: z.number().int().min(1).max(5).optional(),
  fcReposo: z.number().positive().optional(),
  pasos: z.number().int().min(0).optional(),
});

export const esquemaAlimento = z.object({
  ...base,
  nombre: z.string().min(1),
  categoria: z.enum(['proteinas', 'lacteos', 'frutas_verduras', 'granos', 'despensa']),
  kcal: z.number().min(0),
  proteinaG: z.number().min(0),
  carbohidratoG: z.number().min(0),
  grasaG: z.number().min(0),
  porcionG: z.number().positive(),
  propio: z.boolean().optional(),
  favorito: z.boolean().optional(),
  oculto: z.boolean().optional(),
});

export const esquemaRegistroComida = z.object({
  ...base,
  fecha,
  momento: z.enum(['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno']),
  alimentoId: z.string(),
  gramos: z.number().positive(),
});

export const esquemaReceta = z.object({
  ...base,
  nombre: z.string().min(1),
  icono: z.string(),
  momentos: z.array(z.enum(['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno'])),
  minutos: z.number().min(0),
  dificultad: z.enum(['facil', 'media']),
  porciones: z.number().positive(),
  ingredientes: z.array(z.object({ alimentoId: z.string(), gramos: z.number().min(0), casero: z.string().optional() })),
  utensilios: z.array(z.string()),
  pasos: z.array(z.union([z.string(), z.tuple([z.string(), z.number()])])),
  conservacionDias: z.number().min(0),
  mealPrep: z.boolean(),
  sustituciones: z.array(z.string()),
  etiquetas: z.array(z.string()),
  propia: z.boolean().optional(),
  favorita: z.boolean().optional(),
  oculta: z.boolean().optional(),
});

export const esquemaDespensa = z.object({ ...base, alimentoId: z.string(), tengo: z.boolean() });

export const esquemaPlan = z.object({
  ...base,
  fecha,
  momento: z.enum(['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno']),
  recetaId: z.string(),
  porciones: z.number().positive(),
});

export const esquemaRespaldo = z.object({
  app: z.literal('nutri-gym'),
  version: z.number().int().positive(),
  exportadoEn: z.string(),
  datos: z.object({
    perfil: z.array(esquemaPerfil),
    perfilesEquipo: z.array(esquemaPerfilEquipo),
    mediciones: z.array(esquemaMedicion),
    // Opcionales para poder importar respaldos de la versión 1.
    ejercicios: z.array(esquemaEjercicio).default([]),
    entrenamientos: z.array(esquemaEntrenamiento).default([]),
    series: z.array(esquemaSerie).default([]),
    cardio: z.array(esquemaCardio).default([]),
    alimentos: z.array(esquemaAlimento).default([]),
    registrosComida: z.array(esquemaRegistroComida).default([]),
    recetas: z.array(esquemaReceta).default([]),
    despensa: z.array(esquemaDespensa).default([]),
    planSemanal: z.array(esquemaPlan).default([]),
    guiados: z.array(esquemaGuiada).default([]),
    bienestar: z.array(esquemaBienestar).default([]),
  }),
});

export type Respaldo = z.infer<typeof esquemaRespaldo>;
