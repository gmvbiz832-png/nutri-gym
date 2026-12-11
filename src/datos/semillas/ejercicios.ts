import { completarAlternativas } from '../../dominio/entrenamiento/sustitucion';
import type { Ejercicio, Equipo, Musculo, Nivel, Patron, TipoCarga } from '../../dominio/tipos';

type Fila = [
  id: string,
  nombre: string,
  patron: Patron,
  principales: Musculo[],
  secundarios: Musculo[],
  equipo: Equipo[],
  nivel: Nivel,
  alternativas?: string[],
];

const P: Nivel = 'principiante';
const I: Nivel = 'intermedio';
const A: Nivel = 'avanzado';
const C: Equipo[] = ['peso_corporal'];

// prettier-ignore
const FILAS: Fila[] = [
  // Empuje horizontal
  ['press-banca', 'Press de banca con barra', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior'], ['barra', 'banco', 'rack'], I, ['press-banca-smith', 'press-banca-mancuernas']],
  ['press-banca-smith', 'Press de banca en Smith', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior'], ['smith', 'banco'], P, ['press-banca-mancuernas', 'press-banca']],
  ['press-banca-mancuernas', 'Press de banca con mancuernas', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior'], ['mancuernas', 'banco'], P, ['press-banca-smith', 'flexiones']],
  ['press-inclinado-barra', 'Press inclinado con barra', 'empuje_horizontal', ['pecho', 'hombro_anterior'], ['triceps'], ['barra', 'banco', 'rack'], I, ['press-inclinado-smith', 'press-inclinado-mancuernas']],
  ['press-inclinado-smith', 'Press inclinado en Smith', 'empuje_horizontal', ['pecho', 'hombro_anterior'], ['triceps'], ['smith', 'banco'], P, ['press-inclinado-mancuernas', 'press-inclinado-maquina']],
  ['press-inclinado-mancuernas', 'Press inclinado con mancuernas', 'empuje_horizontal', ['pecho', 'hombro_anterior'], ['triceps'], ['mancuernas', 'banco'], P, ['press-inclinado-maquina', 'press-inclinado-smith']],
  ['press-inclinado-maquina', 'Press de pecho inclinado en máquina', 'empuje_horizontal', ['pecho', 'hombro_anterior'], ['triceps'], ['press_maquina'], P, ['press-inclinado-mancuernas', 'press-inclinado-smith']],
  ['press-pecho-polea', 'Press de pecho de pie en poleas', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior', 'abdominales'], ['poleas'], P],
  ['press-pecho-bandas', 'Press de pecho con banda', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior'], ['bandas'], P],
  ['flexiones', 'Flexiones', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior', 'abdominales'], C, P, ['flexiones-inclinadas', 'flexiones-declinadas']],
  ['flexiones-inclinadas', 'Flexiones con manos elevadas (más fácil)', 'empuje_horizontal', ['pecho'], ['triceps', 'hombro_anterior'], C, P, ['flexiones']],
  ['flexiones-declinadas', 'Flexiones con pies elevados (más difícil)', 'empuje_horizontal', ['pecho', 'hombro_anterior'], ['triceps'], C, I, ['flexiones']],
  ['fondos-paralelas', 'Fondos en paralelas', 'empuje_horizontal', ['pecho', 'triceps'], ['hombro_anterior'], ['paralelas'], I, ['flexiones-declinadas', 'press-banca-mancuernas']],

  // Empuje vertical
  ['press-militar-barra', 'Press militar con barra de pie', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'hombro_lateral', 'abdominales'], ['barra', 'rack'], I, ['press-hombro-smith', 'press-hombro-mancuernas']],
  ['press-hombro-smith', 'Press de hombro sentado en Smith', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'hombro_lateral'], ['smith', 'banco'], P, ['press-hombro-mancuernas', 'press-hombro-maquina']],
  ['press-hombro-mancuernas', 'Press de hombro con mancuernas', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'hombro_lateral'], ['mancuernas', 'banco'], P, ['press-hombro-maquina', 'press-hombro-smith']],
  ['press-hombro-maquina', 'Press de hombro en máquina', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'hombro_lateral'], ['press_maquina'], P, ['press-hombro-mancuernas', 'press-hombro-smith']],
  ['press-arnold', 'Press Arnold', 'empuje_vertical', ['hombro_anterior', 'hombro_lateral'], ['triceps'], ['mancuernas', 'banco'], I],
  ['press-hombro-kettlebell', 'Press de hombro con kettlebell a una mano', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'abdominales'], ['kettlebell'], I],
  ['press-hombro-bandas', 'Press de hombro con banda', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'hombro_lateral'], ['bandas'], P],
  ['flexiones-pica', 'Flexiones en pica', 'empuje_vertical', ['hombro_anterior'], ['triceps', 'pecho'], C, I, ['press-hombro-bandas']],

  // Tracción vertical
  ['dominadas', 'Dominadas', 'traccion_vertical', ['dorsales'], ['biceps', 'hombro_posterior', 'antebrazo'], ['barra_dominadas'], I, ['dominadas-asistidas-banda', 'jalon-pecho']],
  ['dominadas-supinas', 'Dominadas supinas (chin-up)', 'traccion_vertical', ['dorsales', 'biceps'], ['hombro_posterior'], ['barra_dominadas'], I, ['jalon-agarre-cerrado', 'dominadas']],
  ['dominadas-asistidas-banda', 'Dominadas asistidas con banda', 'traccion_vertical', ['dorsales'], ['biceps', 'hombro_posterior'], ['barra_dominadas', 'bandas'], P, ['jalon-pecho', 'dominadas-negativas']],
  ['dominadas-negativas', 'Dominadas negativas (bajada lenta)', 'traccion_vertical', ['dorsales'], ['biceps', 'hombro_posterior'], ['barra_dominadas'], P, ['dominadas-asistidas-banda', 'jalon-pecho']],
  ['jalon-pecho', 'Jalón al pecho', 'traccion_vertical', ['dorsales'], ['biceps', 'hombro_posterior'], ['jalon_remo'], P, ['jalon-polea-alta', 'dominadas-asistidas-banda']],
  ['jalon-agarre-cerrado', 'Jalón al pecho agarre cerrado', 'traccion_vertical', ['dorsales'], ['biceps', 'trapecio'], ['jalon_remo'], P, ['jalon-polea-alta', 'dominadas-supinas']],
  ['jalon-polea-alta', 'Jalón a una mano en polea alta', 'traccion_vertical', ['dorsales'], ['biceps', 'hombro_posterior'], ['poleas'], P, ['jalon-pecho', 'jalon-bandas']],
  ['jalon-bandas', 'Jalón con banda', 'traccion_vertical', ['dorsales'], ['biceps'], ['bandas'], P],

  // Tracción horizontal
  ['remo-barra', 'Remo con barra inclinado', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior', 'lumbar'], ['barra'], I, ['remo-smith', 'remo-mancuerna']],
  ['remo-smith', 'Remo inclinado en Smith', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior'], ['smith'], P, ['remo-barra', 'remo-mancuerna']],
  ['remo-mancuerna', 'Remo con mancuerna a una mano', 'traccion_horizontal', ['dorsales'], ['biceps', 'hombro_posterior', 'trapecio'], ['mancuernas', 'banco'], P, ['remo-sentado-polea', 'remo-pecho-apoyado-mancuernas']],
  ['remo-pecho-apoyado-mancuernas', 'Remo con mancuernas apoyado en banco inclinado', 'traccion_horizontal', ['dorsales', 'trapecio'], ['hombro_posterior', 'biceps'], ['mancuernas', 'banco'], P],
  ['remo-sentado-polea', 'Remo sentado en polea baja', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior'], ['jalon_remo'], P, ['remo-polea-una-mano', 'remo-mancuerna']],
  ['remo-polea-una-mano', 'Remo a una mano en polea', 'traccion_horizontal', ['dorsales'], ['biceps', 'hombro_posterior', 'oblicuos'], ['poleas'], P, ['remo-sentado-polea', 'remo-mancuerna']],
  ['remo-invertido-smith', 'Remo invertido en barra Smith', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior', 'abdominales'], ['smith'], P, ['remo-invertido-mesa']],
  ['remo-invertido-mesa', 'Remo invertido bajo una mesa', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior'], C, P, ['remo-bandas']],
  ['remo-kettlebell', 'Remo con kettlebell', 'traccion_horizontal', ['dorsales'], ['biceps', 'hombro_posterior'], ['kettlebell'], P],
  ['remo-bandas', 'Remo con banda', 'traccion_horizontal', ['dorsales', 'trapecio'], ['biceps', 'hombro_posterior'], ['bandas'], P],

  // Sentadilla
  ['sentadilla', 'Sentadilla con barra', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores', 'lumbar', 'abdominales'], ['barra', 'rack'], I, ['sentadilla-smith', 'sentadilla-goblet']],
  ['sentadilla-smith', 'Sentadilla en Smith', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores'], ['smith'], P, ['sentadilla-goblet', 'prensa']],
  ['sentadilla-frontal', 'Sentadilla frontal con barra', 'sentadilla', ['cuadriceps'], ['gluteos', 'abdominales', 'trapecio'], ['barra', 'rack'], A, ['sentadilla-smith', 'sentadilla-goblet']],
  ['sentadilla-goblet', 'Sentadilla goblet con mancuerna', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores', 'abdominales'], ['mancuernas'], P, ['sentadilla-goblet-kettlebell', 'sentadilla-smith']],
  ['sentadilla-goblet-kettlebell', 'Sentadilla goblet con kettlebell', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores', 'abdominales'], ['kettlebell'], P],
  ['sentadilla-mancuernas', 'Sentadilla con mancuernas a los lados', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores', 'trapecio'], ['mancuernas'], P],
  ['prensa', 'Prensa de piernas', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores'], ['prensa'], P, ['sentadilla-smith', 'sentadilla-goblet']],
  ['sentadilla-bandas', 'Sentadilla con banda', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores'], ['bandas'], P],
  ['sentadilla-peso-corporal', 'Sentadilla con peso corporal', 'sentadilla', ['cuadriceps', 'gluteos'], ['aductores'], C, P, ['sentadilla-pistola']],
  ['sentadilla-pistola', 'Sentadilla a una pierna (pistola) asistida', 'sentadilla', ['cuadriceps', 'gluteos'], ['abdominales', 'aductores'], C, A, ['sentadilla-peso-corporal']],

  // Bisagra de cadera
  ['peso-muerto', 'Peso muerto con barra', 'bisagra', ['isquios', 'gluteos', 'lumbar'], ['trapecio', 'antebrazo', 'dorsales', 'cuadriceps'], ['barra'], I, ['peso-muerto-rumano-smith', 'peso-muerto-rumano-mancuernas']],
  ['peso-muerto-rumano', 'Peso muerto rumano con barra', 'bisagra', ['isquios', 'gluteos'], ['lumbar', 'antebrazo', 'trapecio'], ['barra'], I, ['peso-muerto-rumano-smith', 'peso-muerto-rumano-mancuernas']],
  ['peso-muerto-rumano-smith', 'Peso muerto rumano en Smith', 'bisagra', ['isquios', 'gluteos'], ['lumbar', 'antebrazo'], ['smith'], P, ['peso-muerto-rumano-mancuernas', 'peso-muerto-rumano']],
  ['peso-muerto-rumano-mancuernas', 'Peso muerto rumano con mancuernas', 'bisagra', ['isquios', 'gluteos'], ['lumbar', 'antebrazo'], ['mancuernas'], P, ['peso-muerto-rumano-smith', 'peso-muerto-kettlebell']],
  ['peso-muerto-una-pierna', 'Peso muerto rumano a una pierna con mancuerna', 'bisagra', ['isquios', 'gluteos'], ['abdominales', 'lumbar'], ['mancuernas'], I],
  ['peso-muerto-kettlebell', 'Peso muerto con kettlebell', 'bisagra', ['gluteos', 'isquios'], ['lumbar', 'cuadriceps'], ['kettlebell'], P],
  ['swing-kettlebell', 'Swing con kettlebell', 'bisagra', ['gluteos', 'isquios'], ['lumbar', 'abdominales', 'hombro_anterior'], ['kettlebell'], I],
  ['hip-thrust-barra', 'Hip thrust con barra', 'bisagra', ['gluteos'], ['isquios'], ['barra', 'banco'], I, ['hip-thrust-smith', 'hip-thrust-mancuerna']],
  ['hip-thrust-smith', 'Hip thrust en Smith', 'bisagra', ['gluteos'], ['isquios'], ['smith', 'banco'], P, ['hip-thrust-mancuerna', 'hip-thrust-barra']],
  ['hip-thrust-mancuerna', 'Hip thrust con mancuerna', 'bisagra', ['gluteos'], ['isquios'], ['mancuernas', 'banco'], P, ['hip-thrust-smith', 'puente-gluteos']],
  ['puente-gluteos', 'Puente de glúteos', 'bisagra', ['gluteos'], ['isquios'], C, P],
  ['pull-through-polea', 'Pull-through en polea', 'bisagra', ['gluteos', 'isquios'], ['lumbar'], ['poleas'], P],
  ['peso-muerto-bandas', 'Peso muerto rumano con banda', 'bisagra', ['isquios', 'gluteos'], ['lumbar'], ['bandas'], P],

  // Zancada
  ['zancada-mancuernas', 'Zancadas con mancuernas', 'zancada', ['cuadriceps', 'gluteos'], ['aductores', 'isquios'], ['mancuernas'], P, ['zancada-smith', 'sentadilla-bulgara']],
  ['zancada-smith', 'Zancada estática en Smith', 'zancada', ['cuadriceps', 'gluteos'], ['aductores'], ['smith'], P],
  ['sentadilla-bulgara', 'Sentadilla búlgara con mancuernas', 'zancada', ['cuadriceps', 'gluteos'], ['aductores', 'isquios'], ['mancuernas', 'banco'], I, ['sentadilla-bulgara-smith', 'zancada-mancuernas']],
  ['sentadilla-bulgara-smith', 'Sentadilla búlgara en Smith', 'zancada', ['cuadriceps', 'gluteos'], ['aductores'], ['smith', 'banco'], I],
  ['sentadilla-bulgara-corporal', 'Sentadilla búlgara con peso corporal', 'zancada', ['cuadriceps', 'gluteos'], ['aductores'], ['banco'], P],
  ['subida-banco', 'Subida al banco con mancuernas', 'zancada', ['cuadriceps', 'gluteos'], ['isquios'], ['mancuernas', 'banco'], P],
  ['zancada-atras', 'Zancada hacia atrás con peso corporal', 'zancada', ['cuadriceps', 'gluteos'], ['aductores'], C, P],

  // Core
  ['plancha', 'Plancha', 'core', ['abdominales'], ['oblicuos', 'hombro_anterior'], C, P],
  ['plancha-lateral', 'Plancha lateral', 'core', ['oblicuos'], ['abdominales', 'gluteos'], C, P],
  ['dead-bug', 'Dead bug', 'core', ['abdominales'], ['oblicuos'], C, P],
  ['crunch', 'Crunch abdominal', 'core', ['abdominales'], [], C, P],
  ['crunch-polea', 'Crunch en polea alta de rodillas', 'core', ['abdominales'], ['oblicuos'], ['poleas'], I],
  ['elevacion-piernas-colgado', 'Elevación de piernas colgado', 'core', ['abdominales'], ['oblicuos', 'antebrazo'], ['barra_dominadas'], I],
  ['pallof-polea', 'Press Pallof en polea', 'core', ['oblicuos', 'abdominales'], [], ['poleas'], P, ['pallof-bandas', 'plancha-lateral']],
  ['pallof-bandas', 'Press Pallof con banda', 'core', ['oblicuos', 'abdominales'], [], ['bandas'], P],
  ['lenador-polea', 'Leñador en polea', 'core', ['oblicuos'], ['abdominales', 'hombro_anterior'], ['poleas'], I],
  ['caminata-granjero', 'Caminata del granjero con mancuernas', 'core', ['abdominales', 'antebrazo'], ['trapecio', 'oblicuos'], ['mancuernas'], P],

  // Aislamiento: pierna
  ['extension-cuadriceps', 'Extensión de cuádriceps', 'aislamiento', ['cuadriceps'], [], ['extension_curl_pierna'], P],
  ['sissy-squat', 'Sissy squat asistida', 'aislamiento', ['cuadriceps'], [], C, I],
  ['curl-femoral-sentado', 'Curl femoral sentado', 'aislamiento', ['isquios'], ['gemelos'], ['extension_curl_pierna'], P, ['curl-femoral-mancuerna', 'curl-nordico']],
  ['curl-femoral-mancuerna', 'Curl femoral boca abajo con mancuerna', 'aislamiento', ['isquios'], [], ['mancuernas', 'banco'], I],
  ['curl-nordico', 'Curl nórdico (bajada asistida)', 'aislamiento', ['isquios'], [], C, A],
  ['elevacion-gemelos-smith', 'Elevación de gemelos en Smith', 'aislamiento', ['gemelos'], [], ['smith'], P],
  ['elevacion-gemelos-mancuerna', 'Elevación de gemelos a una pierna con mancuerna', 'aislamiento', ['gemelos'], [], ['mancuernas'], P],
  ['elevacion-gemelos-corporal', 'Elevación de gemelos con peso corporal', 'aislamiento', ['gemelos'], [], C, P],
  ['patada-gluteo-polea', 'Patada de glúteo en polea', 'aislamiento', ['gluteos'], ['isquios'], ['poleas'], P],
  ['abduccion-bandas', 'Abducción de cadera con banda', 'aislamiento', ['gluteos'], [], ['bandas'], P],
  ['aduccion-polea', 'Aducción de cadera en polea', 'aislamiento', ['aductores'], [], ['poleas'], P],
  ['aduccion-bandas', 'Aducción de cadera con banda', 'aislamiento', ['aductores'], [], ['bandas'], P],

  // Aislamiento: pecho y espalda
  ['cruce-poleas', 'Cruce de poleas', 'aislamiento', ['pecho'], ['hombro_anterior'], ['poleas'], P, ['aperturas-mancuernas']],
  ['aperturas-mancuernas', 'Aperturas con mancuernas', 'aislamiento', ['pecho'], ['hombro_anterior'], ['mancuernas', 'banco'], P, ['cruce-poleas']],
  ['pullover-polea', 'Jalón con brazos rectos en polea', 'aislamiento', ['dorsales'], ['triceps'], ['poleas'], P],
  ['pullover-mancuerna', 'Pullover con mancuerna', 'aislamiento', ['dorsales'], ['pecho', 'triceps'], ['mancuernas', 'banco'], I],
  ['encogimientos-mancuernas', 'Encogimientos con mancuernas', 'aislamiento', ['trapecio'], ['antebrazo'], ['mancuernas'], P],
  ['encogimientos-smith', 'Encogimientos en Smith', 'aislamiento', ['trapecio'], ['antebrazo'], ['smith'], P],

  // Aislamiento: hombros
  ['elevaciones-laterales', 'Elevaciones laterales con mancuernas', 'aislamiento', ['hombro_lateral'], ['trapecio'], ['mancuernas'], P, ['elevaciones-laterales-polea']],
  ['elevaciones-laterales-polea', 'Elevación lateral en polea', 'aislamiento', ['hombro_lateral'], [], ['poleas'], P, ['elevaciones-laterales']],
  ['elevaciones-laterales-bandas', 'Elevaciones laterales con banda', 'aislamiento', ['hombro_lateral'], [], ['bandas'], P],
  ['face-pull', 'Face pull en polea', 'aislamiento', ['hombro_posterior'], ['trapecio'], ['poleas'], P, ['pajaros-mancuernas']],
  ['pajaros-mancuernas', 'Pájaros (aperturas invertidas) con mancuernas', 'aislamiento', ['hombro_posterior'], ['trapecio'], ['mancuernas'], P, ['face-pull']],

  // Aislamiento: brazos
  ['curl-mancuernas', 'Curl de bíceps con mancuernas', 'aislamiento', ['biceps'], ['antebrazo'], ['mancuernas'], P, ['curl-polea', 'curl-barra-ez']],
  ['curl-martillo', 'Curl martillo', 'aislamiento', ['biceps', 'antebrazo'], [], ['mancuernas'], P],
  ['curl-inclinado', 'Curl inclinado con mancuernas', 'aislamiento', ['biceps'], [], ['mancuernas', 'banco'], I],
  ['curl-barra-ez', 'Curl con barra EZ', 'aislamiento', ['biceps'], ['antebrazo'], ['barra'], P],
  ['curl-polea', 'Curl de bíceps en polea', 'aislamiento', ['biceps'], ['antebrazo'], ['poleas'], P],
  ['curl-bandas', 'Curl de bíceps con banda', 'aislamiento', ['biceps'], [], ['bandas'], P],
  ['extension-triceps-polea', 'Extensión de tríceps en polea', 'aislamiento', ['triceps'], [], ['poleas'], P, ['press-frances-ez', 'extension-triceps-mancuerna']],
  ['extension-triceps-cabeza-polea', 'Extensión de tríceps sobre la cabeza en polea', 'aislamiento', ['triceps'], [], ['poleas'], P],
  ['extension-triceps-mancuerna', 'Extensión de tríceps sobre la cabeza con mancuerna', 'aislamiento', ['triceps'], [], ['mancuernas'], P],
  ['press-frances-ez', 'Press francés con barra EZ', 'aislamiento', ['triceps'], [], ['barra', 'banco'], I],
  ['extension-triceps-bandas', 'Extensión de tríceps con banda', 'aislamiento', ['triceps'], [], ['bandas'], P],
  ['fondos-banco', 'Fondos de tríceps en banco', 'aislamiento', ['triceps'], ['hombro_anterior'], ['banco'], P],
];

const PIERNA: Musculo[] = ['cuadriceps', 'isquios', 'gluteos', 'gemelos', 'aductores'];

export function tipoCarga(equipo: Equipo[]): TipoCarga {
  if (equipo.includes('smith')) return 'smith';
  if (equipo.includes('barra')) return 'barra';
  if (equipo.includes('mancuernas')) return 'mancuernas';
  if (equipo.includes('kettlebell')) return 'kettlebell';
  if (equipo.includes('poleas')) return 'poleas';
  if (equipo.some((e) => ['jalon_remo', 'extension_curl_pierna', 'press_maquina', 'prensa'].includes(e))) return 'maquina';
  if (equipo.includes('bandas')) return 'bandas';
  return 'corporal';
}

export function zonaDe(patron: Patron, principales: Musculo[]): Ejercicio['zona'] {
  if (patron === 'core') return 'core';
  if (['sentadilla', 'bisagra', 'zancada'].includes(patron)) return 'pierna';
  if (patron === 'aislamiento' && principales.some((m) => PIERNA.includes(m))) return 'pierna';
  return 'torso';
}

export const EJERCICIOS_BASE: Ejercicio[] = completarAlternativas(
  FILAS.map(([id, nombre, patron, principales, secundarios, equipo, nivel, alternativas = []]) => ({
    id,
    actualizadoEn: 0,
    nombre,
    patron,
    principales,
    secundarios,
    equipo,
    carga: tipoCarga(equipo),
    nivel,
    compuesto: patron !== 'aislamiento' && patron !== 'core',
    zona: zonaDe(patron, principales),
    alternativas,
  })),
);
