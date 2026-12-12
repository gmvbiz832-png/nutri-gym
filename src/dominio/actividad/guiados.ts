import type { Equipo } from '../tipos';

/** Entrenamiento guiado: circuito con tiempos, que la app dirige paso a paso. */
export interface RutinaGuiada {
  id: string;
  nombre: string;
  descripcion: string;
  equipo: Equipo[];
  /** Ejercicios del circuito (ids de la biblioteca) con sus segundos de trabajo. */
  bloques: { ejercicioId: string; segundos: number }[];
  descansoSeg: number;
  rondas: number;
  descansoRondaSeg: number;
}

export interface Paso {
  tipo: 'trabajo' | 'descanso';
  segundos: number;
  ronda: number;
  /** Ejercicio que se hace (o el que viene, en un descanso). */
  ejercicioId: string;
}

// prettier-ignore
export const RUTINAS_GUIADAS: RutinaGuiada[] = [
  {
    id: 'cuerpo-completo-casa', nombre: 'Cuerpo completo en casa', descripcion: 'Sin equipo. Piernas, empuje, tracción y core.',
    equipo: ['peso_corporal'], descansoSeg: 20, rondas: 3, descansoRondaSeg: 60,
    bloques: [
      { ejercicioId: 'sentadilla-peso-corporal', segundos: 40 },
      { ejercicioId: 'flexiones', segundos: 40 },
      { ejercicioId: 'zancada-atras', segundos: 40 },
      { ejercicioId: 'remo-invertido-mesa', segundos: 40 },
      { ejercicioId: 'puente-gluteos', segundos: 40 },
      { ejercicioId: 'plancha', segundos: 40 },
    ],
  },
  {
    id: 'core-express', nombre: 'Core exprés', descripcion: 'Abdomen y oblicuos en 10 minutos, sin equipo.',
    equipo: ['peso_corporal'], descansoSeg: 20, rondas: 2, descansoRondaSeg: 30,
    bloques: [
      { ejercicioId: 'plancha', segundos: 40 },
      { ejercicioId: 'dead-bug', segundos: 40 },
      { ejercicioId: 'plancha-lateral', segundos: 40 },
      { ejercicioId: 'crunch', segundos: 40 },
      { ejercicioId: 'puente-gluteos', segundos: 40 },
    ],
  },
  {
    id: 'pierna-mancuernas', nombre: 'Pierna con mancuernas', descripcion: 'Cuádriceps, glúteos e isquios con un par de mancuernas.',
    equipo: ['mancuernas'], descansoSeg: 20, rondas: 3, descansoRondaSeg: 60,
    bloques: [
      { ejercicioId: 'sentadilla-goblet', segundos: 45 },
      { ejercicioId: 'peso-muerto-rumano-mancuernas', segundos: 45 },
      { ejercicioId: 'zancada-mancuernas', segundos: 45 },
      { ejercicioId: 'puente-gluteos', segundos: 45 },
      { ejercicioId: 'elevacion-gemelos-mancuerna', segundos: 45 },
    ],
  },
  {
    id: 'torso-mancuernas', nombre: 'Torso con mancuernas', descripcion: 'Pecho, espalda, hombros y brazos.',
    equipo: ['mancuernas'], descansoSeg: 20, rondas: 3, descansoRondaSeg: 60,
    bloques: [
      { ejercicioId: 'flexiones', segundos: 40 },
      { ejercicioId: 'pajaros-mancuernas', segundos: 40 },
      { ejercicioId: 'elevaciones-laterales', segundos: 40 },
      { ejercicioId: 'curl-mancuernas', segundos: 40 },
      { ejercicioId: 'extension-triceps-mancuerna', segundos: 40 },
    ],
  },
];

/** Plan de varias semanas: qué rutina toca en cada sesión, y cuántos segundos extra de trabajo suma cada semana. */
export interface PlanGuiado {
  id: string;
  nombre: string;
  descripcion: string;
  semanas: string[][];
  extraSegundosPorSemana: number[];
}

const CC = 'cuerpo-completo-casa';
const CO = 'core-express';
const PI = 'pierna-mancuernas';
const TO = 'torso-mancuernas';

// prettier-ignore
export const PLANES_GUIADOS: PlanGuiado[] = [
  {
    id: 'base-casa-4', nombre: 'Base en casa · 4 semanas', descripcion: '3 sesiones por semana, sin equipo. Cada semana trabajas unos segundos más.',
    semanas: [[CC, CO, CC], [CC, CO, CC], [CC, CO, CC], [CC, CO, CC]],
    extraSegundosPorSemana: [0, 5, 10, 15],
  },
  {
    id: 'tono-mancuernas-6', nombre: 'Tono con mancuernas · 6 semanas', descripcion: '3 sesiones por semana: pierna, torso y cuerpo completo.',
    semanas: [[PI, TO, CC], [PI, TO, CC], [PI, TO, CO], [PI, TO, CC], [PI, TO, CC], [PI, TO, CO]],
    extraSegundosPorSemana: [0, 0, 5, 5, 10, 10],
  },
];

/** Línea de tiempo de la rutina: trabajo y descansos (sin descanso al final). */
export function pasosRutina(r: RutinaGuiada, extraSegundos = 0): Paso[] {
  const pasos: Paso[] = [];
  for (let ronda = 1; ronda <= r.rondas; ronda++) {
    r.bloques.forEach((b, i) => {
      pasos.push({ tipo: 'trabajo', segundos: b.segundos + extraSegundos, ronda, ejercicioId: b.ejercicioId });
      const ultimo = i === r.bloques.length - 1;
      if (ultimo && ronda === r.rondas) return;
      const siguiente = r.bloques[ultimo ? 0 : i + 1].ejercicioId;
      pasos.push({ tipo: 'descanso', segundos: ultimo ? r.descansoRondaSeg : r.descansoSeg, ronda, ejercicioId: siguiente });
    });
  }
  return pasos;
}

export const duracionSeg = (pasos: Paso[]) => pasos.reduce((s, p) => s + p.segundos, 0);

/** Dónde vas en un plan según las sesiones terminadas: se avanza al completar, no por calendario. */
export function avancePlan(plan: PlanGuiado, completadas: number) {
  const porSemana = plan.semanas[0].length;
  const total = plan.semanas.reduce((s, w) => s + w.length, 0);
  const hechas = Math.min(completadas, total);
  const terminado = hechas >= total;
  const semana = terminado ? plan.semanas.length - 1 : Math.floor(hechas / porSemana);
  const sesion = terminado ? porSemana - 1 : hechas % porSemana;
  return {
    total,
    hechas,
    terminado,
    semana: semana + 1,
    sesion: sesion + 1,
    rutinaId: plan.semanas[semana][sesion],
    extraSegundos: plan.extraSegundosPorSemana[semana] ?? 0,
  };
}
