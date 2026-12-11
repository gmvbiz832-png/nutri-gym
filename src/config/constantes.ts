/**
 * TODOS los números ajustables de la app viven aquí.
 * Cambia un valor y la app lo usa en todos los cálculos.
 * Pesos siempre en kg y alturas en cm (la conversión a lb / pulgadas es solo para mostrar).
 */

export type Rango = { min: number; max: number };

// ───────────────────────── Perfil ─────────────────────────

export const PERFIL = {
  edad: { min: 14, max: 90 },
  alturaCm: { min: 120, max: 230 },
  pesoKg: { min: 35, max: 250 },
  diasPorSemana: [2, 3, 4, 5, 6],
  minutosPorSesion: [30, 45, 60, 75, 90],
} as const;

export const FACTOR_ACTIVIDAD = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
  alto: 1.725,
} as const;

// ───────────────────────── Unidades ─────────────────────────

export const UNIDADES = {
  kgPorLb: 0.45359237,
  cmPorPulgada: 2.54,
  /** Unidad de peso con la que arranca el onboarding. */
  pesoPorDefecto: 'kg' as 'kg' | 'lb',
  alturaPorDefecto: 'cm' as 'cm' | 'pie',
};

/**
 * Incremento mínimo real de cada tipo de equipo, para redondear los pesos sugeridos
 * a un peso que exista. Valores en la unidad indicada.
 */
export const INCREMENTOS_EQUIPO: Record<string, { kg: number; lb: number }> = {
  mancuernas: { kg: 2, lb: 5 },
  barra: { kg: 2.5, lb: 5 }, // discos de 1.25 kg / 2.5 lb por lado
  smith: { kg: 2.5, lb: 5 },
  maquina: { kg: 5, lb: 10 }, // pila de placas
  poleas: { kg: 2.5, lb: 5 },
  kettlebell: { kg: 4, lb: 9 },
  otro: { kg: 1, lb: 2.5 },
};

// ───────────────────────── Zonas de carga (3.2) ─────────────────────────

export type ZonaCarga = {
  porcentaje1RM: Rango;
  reps: Rango;
  repsAislamiento?: Rango;
  seriesPorEjercicio: Rango;
  rir: Rango;
  descansoSeg: Rango;
};

export const ZONAS_CARGA: Record<
  'fuerza' | 'hipertrofia' | 'resistencia' | 'perdida_grasa' | 'recomposicion' | 'salud',
  ZonaCarga
> = {
  fuerza: {
    porcentaje1RM: { min: 80, max: 92 },
    reps: { min: 2, max: 6 },
    seriesPorEjercicio: { min: 3, max: 6 },
    rir: { min: 1, max: 3 },
    descansoSeg: { min: 120, max: 300 },
  },
  hipertrofia: {
    porcentaje1RM: { min: 65, max: 80 },
    reps: { min: 6, max: 12 },
    repsAislamiento: { min: 15, max: 20 },
    seriesPorEjercicio: { min: 3, max: 4 },
    rir: { min: 0, max: 3 },
    descansoSeg: { min: 60, max: 180 },
  },
  resistencia: {
    porcentaje1RM: { min: 40, max: 65 },
    reps: { min: 15, max: 25 },
    seriesPorEjercicio: { min: 2, max: 3 },
    rir: { min: 1, max: 3 },
    descansoSeg: { min: 30, max: 90 },
  },
  // Pérdida de grasa y recomposición: como hipertrofia, priorizando mantener las cargas.
  perdida_grasa: {
    porcentaje1RM: { min: 65, max: 80 },
    reps: { min: 6, max: 15 },
    seriesPorEjercicio: { min: 2, max: 4 },
    rir: { min: 1, max: 3 },
    descansoSeg: { min: 60, max: 120 },
  },
  recomposicion: {
    porcentaje1RM: { min: 65, max: 80 },
    reps: { min: 6, max: 15 },
    seriesPorEjercicio: { min: 2, max: 4 },
    rir: { min: 1, max: 3 },
    descansoSeg: { min: 60, max: 120 },
  },
  salud: {
    porcentaje1RM: { min: 60, max: 75 },
    reps: { min: 8, max: 15 },
    seriesPorEjercicio: { min: 2, max: 3 },
    rir: { min: 2, max: 4 },
    descansoSeg: { min: 60, max: 120 },
  },
};

// ───────────────────────── Ajustes por nivel (3.3) ─────────────────────────

export const NIVELES = {
  principiante: {
    seriesSemanalesPorGrupo: { min: 8, max: 12 },
    rirMinimo: 2,
    semanasHastaDescarga: 8,
    semanasMesociclo: 8,
  },
  intermedio: {
    seriesSemanalesPorGrupo: { min: 10, max: 16 },
    rirMinimo: 1,
    semanasHastaDescarga: 6,
    semanasMesociclo: 6,
  },
  avanzado: {
    seriesSemanalesPorGrupo: { min: 12, max: 20 },
    rirMinimo: 0, // solo en aislamientos
    semanasHastaDescarga: 5,
    semanasMesociclo: 5,
  },
} as const;

// ───────────────────────── 1RM ─────────────────────────

export const UNO_RM = {
  /** Epley solo con series de hasta estas reps (contando reps + RIR). */
  repsMaximasEpley: 10,
  /** Peso de inicio conservador cuando no hay 1RM: % del 1RM estimado. */
  factorInicioConservador: 0.9,
};

// ───────────────────────── Progresión (3.6) ─────────────────────────

export const PROGRESION = {
  subidaPorcentaje: { min: 2.5, max: 5 },
  subidaMinimaKgTorso: { min: 1, max: 2.5 },
  subidaMinimaKgPierna: { min: 2.5, max: 5 },
  bajadaTrasDosFallos: { min: 5, max: 10 }, // %
  descarga: {
    reduccionVolumen: { min: 40, max: 50 }, // %
    rir: { min: 3, max: 4 },
  },
  /** Cuántos ejercicios estancados a la vez sugieren adelantar la descarga. */
  ejerciciosEstancadosParaDescarga: 3,
};

// ───────────────────────── Nutrición (4.1) ─────────────────────────

export const NUTRICION = {
  mifflin: { pesoFactor: 10, alturaFactor: 6.25, edadFactor: 5, hombre: 5, mujer: -161 },
  /** Ajuste de calorías por objetivo, en % sobre el mantenimiento (negativo = déficit). */
  ajusteObjetivo: {
    perdida_grasa: { min: -25, max: -10, porDefecto: -15 },
    recomposicion: { min: -5, max: 0, porDefecto: -5 },
    hipertrofia: { min: 5, max: 15, porDefecto: 10, porDefectoAvanzado: 5 },
    fuerza: { min: 0, max: 5, porDefecto: 0 },
    resistencia: { min: 0, max: 5, porDefecto: 0 },
    salud: { min: 0, max: 0, porDefecto: 0 },
  },
  proteinaGPorKg: { min: 1.6, max: 2.2, enDeficit: 2.2, normal: 1.8 },
  grasaMinGPorKg: 0.6,
  grasaPorcentajeCalorias: { min: 20, max: 35, porDefecto: 25 },
  kcalPorGramo: { proteina: 4, carbohidrato: 4, grasa: 9 },
  /** Días de entreno vs descanso: % de carbohidratos que se mueve hacia los días de entreno. */
  cicladoCarbohidratos: { porcentajeExtraDiaEntreno: 20 },
};

// ───────────────────────── Alertas y ajuste automático (5) ─────────────────────────

export const ALERTAS = {
  diasProteinaBajaSeguidos: 3,
  porcentajeProteinaBaja: 90, // % de la meta por debajo del cual cuenta como "baja"
  deficitGrandePorcentaje: 25,
  sesionesBajadaRendimiento: 3,
  semanasPesoEstancado: { min: 2, max: 3 },
  ajusteCaloriasEstancado: { min: -10, max: -5 }, // %
  subidaPesoRapidaPorcentajeSemanal: 0.5,
};

export const AJUSTE_CALORIAS = {
  cadaDias: 14,
  pesajesMinimos: 8,
  /** Además del peso, se consideran la fuerza en el gimnasio y la cintura (opcional). */
  usarFuerza: true,
  usarCintura: true,
  /** Si la fuerza bajó más de este % en los compuestos, no se recortan calorías. */
  caidaFuerzaBloqueaRecorte: 5,
  /** Ventana de pesajes (días) para la tendencia del peso. */
  ventanaDias: 14,
  /** Por debajo de este % del peso por semana se considera que el peso está parado. */
  pesoParadoPct: 0.1,
  /** Una cintura que baja al menos este ritmo (cm por semana) cuenta como progreso. */
  cinturaProgresoCmSemana: -0.25,
  /** Tamaño de cada ajuste de superávit, en % de la meta. */
  pasoSuperavitPct: 5,
  /** Límites del ajuste acumulado, en % de la meta calculada. */
  acumuladoMinPct: -30,
  acumuladoMaxPct: 20,
};

// ───────────────────────── Interfaz ─────────────────────────

export const UI = {
  calentamientoMin: { min: 5, max: 10 },
};

// ───────────────────────── Generador de rutinas (3.5) ─────────────────────────

export const GENERADOR = {
  /** Calentamiento estimado (min). Rango de UI.calentamientoMin. */
  calentamientoMin: 7,
  /** Segundos que toma una serie (ejecución), según el tipo de ejercicio. */
  segundosPorSerie: { compuesto: 45, aislamiento: 30 },
  /** Cuánto se acorta un descanso por paso al ajustar el tiempo de la sesión (seg). */
  pasoDescansoSeg: 15,
  /** Ejercicios de aislamiento como máximo por grupo muscular en una sesión. */
  aislamientosMaxPorGrupo: 2,
  /** Series por grupo por semana: el generador reparte el volumen del nivel (tabla 3.3). */
  volumenSemanalPorNivel: Object.fromEntries(
    Object.entries(NIVELES).map(([k, v]) => [k, v.seriesSemanalesPorGrupo]),
  ) as Record<'principiante' | 'intermedio' | 'avanzado', { min: number; max: number }>,
  /** Descarga: reducción de volumen (%) y RIR objetivo durante la semana de descarga. */
  descarga: { reduccionVolumen: 45, rir: 3.5 },
  /** Método que la app elige por defecto según objetivo y nivel (el usuario puede cambiarlo). */
  metodoSugerido: {
    principiante: 'progresion_lineal',
    intermedio: 'doble_progresion',
    avanzado: 'ondulante_diaria',
  } as const,
  /** Con esta duración o menos, la app sugiere superseries para objetivos de grasa o resistencia. */
  minutosParaSuperseries: 45,
  /** Recuperación: días completos de descanso entre dos sesiones que entrenan el mismo grupo. */
  recuperacion: {
    minDiasDescanso: 1,
    /** Grupos que se entrenan casi a diario sin problema y no se revisan. */
    excluidos: ['abdominales', 'oblicuos'] as string[],
  },
  /** Nombres de los días de la semana, empezando en lunes. */
  diasSemana: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as string[],
};

export const ZONA_POR_OBJETIVO = (objetivo: keyof typeof ZONAS_CARGA) => ZONAS_CARGA[objetivo];
