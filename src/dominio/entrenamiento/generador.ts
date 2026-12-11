import { GENERADOR, NIVELES, ZONAS_CARGA } from '../../config/constantes';
import type { Ejercicio, Equipo, Musculo, Nivel, Objetivo, Patron } from '../tipos';
import { tieneEquipo } from './sustitucion';

// ───────────────────────── Plantillas de día (3.5) ─────────────────────────

export type TipoDia = 'cuerpo_completo' | 'torso' | 'pierna' | 'empuje' | 'traccion';

interface Hueco {
  patron: Patron;
  musculo?: Musculo;
}

const PLANTILLAS: Record<TipoDia, Hueco[]> = {
  cuerpo_completo: [
    { patron: 'sentadilla' },
    { patron: 'bisagra' },
    { patron: 'empuje_horizontal' },
    { patron: 'traccion_vertical' },
    { patron: 'aislamiento', musculo: 'hombro_lateral' },
    { patron: 'aislamiento', musculo: 'biceps' },
    { patron: 'core' },
  ],
  torso: [
    { patron: 'empuje_horizontal' },
    { patron: 'traccion_vertical' },
    { patron: 'traccion_horizontal' },
    { patron: 'empuje_vertical' },
    { patron: 'aislamiento', musculo: 'biceps' },
    { patron: 'aislamiento', musculo: 'triceps' },
    { patron: 'core' },
  ],
  pierna: [
    { patron: 'sentadilla' },
    { patron: 'bisagra' },
    { patron: 'zancada' },
    { patron: 'aislamiento', musculo: 'isquios' },
    { patron: 'aislamiento', musculo: 'gemelos' },
    { patron: 'core' },
  ],
  empuje: [
    { patron: 'empuje_horizontal' },
    { patron: 'empuje_vertical' },
    { patron: 'aislamiento', musculo: 'triceps' },
    { patron: 'aislamiento', musculo: 'hombro_lateral' },
    { patron: 'core' },
  ],
  traccion: [
    { patron: 'traccion_vertical' },
    { patron: 'traccion_horizontal' },
    { patron: 'aislamiento', musculo: 'biceps' },
    { patron: 'aislamiento', musculo: 'hombro_posterior' },
    { patron: 'core' },
  ],
};

/** División según días por semana (3.5). Los días de torso y pierna van alternados. */
export function division(dias: number): { nombre: string; tipo: TipoDia }[] {
  const T = (nombre: string, tipo: TipoDia) => ({ nombre, tipo });
  switch (dias) {
    case 2:
      return [T('Cuerpo completo A', 'cuerpo_completo'), T('Cuerpo completo B', 'cuerpo_completo')];
    case 3:
      return [T('Cuerpo completo A', 'cuerpo_completo'), T('Cuerpo completo B', 'cuerpo_completo'), T('Cuerpo completo C', 'cuerpo_completo')];
    case 4:
      return [T('Torso A', 'torso'), T('Pierna A', 'pierna'), T('Torso B', 'torso'), T('Pierna B', 'pierna')];
    case 5:
      return [T('Torso A', 'torso'), T('Pierna A', 'pierna'), T('Empuje', 'empuje'), T('Tracción', 'traccion'), T('Pierna B', 'pierna')];
    case 6:
      return [T('Empuje A', 'empuje'), T('Tracción A', 'traccion'), T('Pierna A', 'pierna'), T('Empuje B', 'empuje'), T('Tracción B', 'traccion'), T('Pierna B', 'pierna')];
    default:
      throw new Error(`Días por semana no soportados: ${dias}`);
  }
}

// ───────────────────────── Prescripción (3.2) ─────────────────────────

const ORDEN_NIVEL: Record<Nivel, number> = { principiante: 0, intermedio: 1, avanzado: 2 };
const COMPUESTOS: Patron[] = ['sentadilla', 'bisagra', 'zancada', 'empuje_horizontal', 'empuje_vertical', 'traccion_horizontal', 'traccion_vertical'];
const medio = (r: { min: number; max: number }) => Math.round((r.min + r.max) / 2);

export type MetodoEntreno =
  | 'series_rectas'
  | 'progresion_lineal'
  | 'doble_progresion'
  | 'ondulante_diaria'
  | 'superserie'
  | 'drop_set'
  | 'tempo';

export interface Prescripcion {
  series: number;
  repsMin: number;
  repsMax: number;
  pctRM: number;
  rir: number;
  descansoSeg: number;
  metodo: MetodoEntreno;
}

/** Prescripción base de la zona de carga del objetivo, con el RIR mínimo del nivel. */
export function prescripcionBase(objetivo: Objetivo, nivel: Nivel, compuesto: boolean): Prescripcion {
  const zona = ZONAS_CARGA[objetivo];
  const reps = compuesto || !zona.repsAislamiento ? zona.reps : zona.repsAislamiento;
  const rirMinimo = NIVELES[nivel].rirMinimo;
  let metodo: MetodoEntreno = GENERADOR.metodoSugerido[nivel === 'avanzado' ? 'avanzado' : nivel === 'intermedio' ? 'intermedio' : 'principiante'];
  if (objetivo === 'fuerza' && nivel === 'principiante') metodo = 'progresion_lineal';
  return {
    series: medio(zona.seriesPorEjercicio),
    repsMin: reps.min,
    repsMax: reps.max,
    pctRM: medio(zona.porcentaje1RM),
    rir: Math.max(rirMinimo, medio(zona.rir)),
    descansoSeg: medio(zona.descansoSeg),
    metodo,
  };
}

// ───────────────────────── Selección de ejercicios ─────────────────────────

export interface EjercicioPlan {
  ejercicio: Ejercicio;
  compuesto: boolean;
  prescripcion: Prescripcion;
  /** Id del ejercicio con el que va en superserie (antagonista o mismo grupo). */
  superserieCon?: string;
}

function elegir(hueco: Hueco, todos: Ejercicio[], equipo: Equipo[], usados: Set<string>, nivel: Nivel): Ejercicio | null {
  const cumple = (e: Ejercicio, conMusculo: boolean) =>
    !e.oculto && !usados.has(e.id) && e.patron === hueco.patron && tieneEquipo(e, equipo) &&
    (!conMusculo || !hueco.musculo || e.principales.includes(hueco.musculo));
  const ordenar = (lista: Ejercicio[]) =>
    [...lista].sort((a, b) => {
      const da = Math.abs(ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[nivel]);
      const db = Math.abs(ORDEN_NIVEL[b.nivel] - ORDEN_NIVEL[nivel]);
      return da - db || a.nombre.localeCompare(b.nombre, 'es');
    });
  const exacto = ordenar(todos.filter((e) => cumple(e, true)));
  if (exacto.length) return exacto[0];
  // Sin ejercicio del músculo pedido: cualquier aislamiento o patrón del mismo tipo con el equipo.
  // Sin músculo específico, el mismo patrón sirve de sustituto. Con músculo, nunca cambia de grupo.
  if (hueco.musculo) return null;
  const cercano = ordenar(todos.filter((e) => cumple(e, false)));
  return cercano[0] ?? null;
}

// ───────────────────────── Tiempo de sesión (3.5) ─────────────────────────

const segundosSerie = (e: EjercicioPlan) =>
  e.compuesto ? GENERADOR.segundosPorSerie.compuesto : GENERADOR.segundosPorSerie.aislamiento;

/** Duración estimada: calentamiento + Σ(series × (tiempo por serie + descanso)); en superseries el descanso se comparte. */
export function duracionSesionMin(ejercicios: EjercicioPlan[]): number {
  let total = GENERADOR.calentamientoMin * 60;
  const hechos = new Set<string>();
  for (const e of ejercicios) {
    if (hechos.has(e.ejercicio.id)) continue;
    const par = e.superserieCon ? ejercicios.find((x) => x.ejercicio.id === e.superserieCon) : undefined;
    if (par) {
      hechos.add(par.ejercicio.id);
      const series = Math.max(e.prescripcion.series, par.prescripcion.series);
      total += series * (segundosSerie(e) + segundosSerie(par) + e.prescripcion.descansoSeg);
    } else {
      total += e.prescripcion.series * (segundosSerie(e) + e.prescripcion.descansoSeg);
    }
    hechos.add(e.ejercicio.id);
  }
  return Math.round(total / 60);
}

export interface SesionPlan {
  nombre: string;
  tipo: TipoDia;
  /** Día de la semana, 0 = lunes. */
  dia: number;
  ejercicios: EjercicioPlan[];
  duracionMin: number;
  minutosObjetivo: number;
  /** Ajustes que hizo la app para entrar en el tiempo, en el orden de la especificación. */
  ajustes: string[];
}

/**
 * Ajusta la sesión al tiempo disponible, en este orden: superseries, descansos dentro del rango,
 * quitar aislamientos, bajar series. Los compuestos nunca se quitan.
 */
export function ajustarATiempo(sesion: SesionPlan, objetivo: Objetivo): SesionPlan {
  let ejercicios = sesion.ejercicios.map((e) => ({ ...e, prescripcion: { ...e.prescripcion } }));
  const ajustes: string[] = [];
  const minutos = sesion.minutosObjetivo;
  const duracion = () => duracionSesionMin(ejercicios);

  // 1. Superseries: se agrupan aislamientos consecutivos en pares.
  if (duracion() > minutos) {
    const aislados = ejercicios.filter((e) => !e.compuesto && !e.superserieCon);
    for (let i = 0; i + 1 < aislados.length && duracion() > minutos; i += 2) {
      aislados[i].superserieCon = aislados[i + 1].ejercicio.id;
      aislados[i + 1].superserieCon = aislados[i].ejercicio.id;
      ajustes.push(`Superserie: ${aislados[i].ejercicio.nombre} + ${aislados[i + 1].ejercicio.nombre}`);
    }
  }

  // 2. Descansos dentro del rango permitido.
  const bajarDescansos = () => {
    let cambio = false;
    for (const e of ejercicios) {
      const min = ZONAS_CARGA[objetivo].descansoSeg.min;
      const minimo = e.compuesto ? min : Math.max(30, min - 30);
      if (e.prescripcion.descansoSeg - GENERADOR.pasoDescansoSeg >= minimo) {
        e.prescripcion.descansoSeg -= GENERADOR.pasoDescansoSeg;
        cambio = true;
      }
    }
    return cambio;
  };
  if (duracion() > minutos) {
    let pasos = 0;
    while (duracion() > minutos && bajarDescansos()) pasos++;
    if (pasos > 0) ajustes.push('Descansos reducidos dentro del rango');
  }

  // 3. Quitar aislamientos, empezando por el último.
  while (duracion() > minutos) {
    const idx = [...ejercicios].reverse().findIndex((e) => !e.compuesto);
    if (idx < 0) break;
    const real = ejercicios.length - 1 - idx;
    const quitado = ejercicios[real];
    ejercicios = ejercicios.filter((_, i) => i !== real).map((e) =>
      e.superserieCon === quitado.ejercicio.id ? { ...e, superserieCon: undefined } : e,
    );
    ajustes.push(`Quitado por tiempo: ${quitado.ejercicio.nombre}`);
  }

  // 4. Bajar series (nunca por debajo de 2; los compuestos tampoco bajan de 2).
  while (duracion() > minutos) {
    const candidato = [...ejercicios].sort((a, b) => b.prescripcion.series - a.prescripcion.series)[0];
    if (!candidato || candidato.prescripcion.series <= 2) break;
    candidato.prescripcion.series -= 1;
    if (!ajustes.includes('Series reducidas')) ajustes.push('Series reducidas');
  }

  return { ...sesion, ejercicios, duracionMin: duracion(), ajustes: [...sesion.ajustes, ...ajustes] };
}

// ───────────────────────── Semana completa ─────────────────────────

export interface PlanSemana {
  sesiones: SesionPlan[];
  /** Series semanales por grupo muscular (principal), para comparar con la tabla 3.3. */
  volumen: Partial<Record<Musculo, number>>;
  objetivo: Objetivo;
  nivel: Nivel;
  metodoGeneral: MetodoEntreno;
  /** Huecos que no se pudieron llenar con el equipo disponible. */
  sinEjercicio: string[];
}

export interface OpcionesPlan {
  objetivo: Objetivo;
  nivel: Nivel;
  diasPorSemana: number;
  minutosPorSesion: number;
  equipo: Equipo[];
  ejercicios: Ejercicio[];
}

export function generarSemana(op: OpcionesPlan): PlanSemana {
  const usados: Set<string> = new Set();
  const sinEjercicio: string[] = [];

  // Pasada 1: elegir ejercicios por sesión (sin series todavía).
  const diasSesion = asignarDias(op.diasPorSemana);
  const sesiones = division(op.diasPorSemana).map((d, i) => {
    const sesionUsados = new Set<string>();
    const ejercicios: EjercicioPlan[] = [];
    for (const hueco of PLANTILLAS[d.tipo]) {
      if (hueco.patron === 'core' && op.minutosPorSesion < 45) continue;
      const elegido = elegir(hueco, op.ejercicios, op.equipo, sesionUsados, op.nivel);
      if (!elegido) {
        sinEjercicio.push(`${d.nombre}: ${hueco.patron}${hueco.musculo ? ` (${hueco.musculo})` : ''}`);
        continue;
      }
      sesionUsados.add(elegido.id);
      const compuesto = COMPUESTOS.includes(elegido.patron);
      ejercicios.push({ ejercicio: elegido, compuesto, prescripcion: prescripcionBase(op.objetivo, op.nivel, compuesto) });
    }
    ejercicios.forEach((e) => usados.add(e.ejercicio.id));
    return { nombre: d.nombre, tipo: d.tipo, dia: diasSesion[i], ejercicios, duracionMin: 0, minutosObjetivo: op.minutosPorSesion, ajustes: [] as string[] };
  });

  // Pasada 2: repartir el volumen semanal de cada grupo principal entre sus sesiones.
  const volumenObjetivo = medio(GENERADOR.volumenSemanalPorNivel[op.nivel]);
  const grupos = new Map<Musculo, { sesiones: Set<number>; ejercicios: number }>();
  sesiones.forEach((s, si) => {
    for (const e of s.ejercicios) {
      const g = e.ejercicio.principales[0];
      if (!g) continue;
      const info = grupos.get(g) ?? { sesiones: new Set<number>(), ejercicios: 0 };
      info.sesiones.add(si);
      info.ejercicios += 1;
      grupos.set(g, info);
    }
  });
  const volumen: Partial<Record<Musculo, number>> = {};
  sesiones.forEach((s) => {
    for (const e of s.ejercicios) {
      const g = e.ejercicio.principales[0];
      const info = g ? grupos.get(g) : undefined;
      if (!g || !info) continue;
      const porSesion = volumenObjetivo / info.sesiones.size;
      const series = Math.round(porSesion / Math.max(1, info.ejercicios / info.sesiones.size));
      e.prescripcion.series = Math.min(
        Math.max(series, ZONAS_CARGA[op.objetivo].seriesPorEjercicio.min),
        ZONAS_CARGA[op.objetivo].seriesPorEjercicio.max + (e.compuesto ? 0 : 1),
      );
      volumen[g] = (volumen[g] ?? 0) + e.prescripcion.series;
    }
  });

  // Pasada 3: ajustar cada sesión al tiempo y calcular duración.
  const ajustadas = sesiones.map((s) => ajustarATiempo(s, op.objetivo));

  return {
    sesiones: ajustadas,
    volumen,
    objetivo: op.objetivo,
    nivel: op.nivel,
    metodoGeneral: GENERADOR.metodoSugerido[op.nivel],
    sinEjercicio,
  };
}

/**
 * Reparte n sesiones lo más parejo posible en 7 días (0 = lunes), así cada grupo
 * tiene días de descanso entre sus sesiones. Ej.: 3 sesiones → lunes, miércoles, sábado.
 */
export function asignarDias(n: number): number[] {
  return Array.from({ length: n }, (_, i) => Math.round((i * 7) / n));
}

export interface RecuperacionGrupo {
  grupo: Musculo;
  /** Días completos de descanso entre cada sesión y la siguiente que lo entrena (incluye el paso de semana). */
  diasDescanso: number[];
  minimo: number;
  ok: boolean;
}

/**
 * Para cada grupo principal: cuántos días de descanso hay entre sus sesiones, contando el paso de
 * una semana a la siguiente. `ok` = cumple GENERADOR.recuperacion.minDiasDescanso en todos los huecos.
 */
export function recuperacionPorGrupo(plan: PlanSemana): RecuperacionGrupo[] {
  const minimo = GENERADOR.recuperacion.minDiasDescanso;
  const dias = new Map<Musculo, number[]>();
  for (const s of plan.sesiones) {
    const grupos = new Set(s.ejercicios.flatMap((e) => e.ejercicio.principales));
    for (const g of grupos) dias.set(g, [...(dias.get(g) ?? []), s.dia]);
  }
  const excluidos = GENERADOR.recuperacion.excluidos as string[];
  return [...dias.entries()]
    .filter(([g]) => !excluidos.includes(g))
    .map(([grupo, lista]) => {
      const orden = [...new Set(lista)].sort((a, b) => a - b);
      const diasDescanso = orden.map((d, i) => {
        const siguiente = i + 1 < orden.length ? orden[i + 1] : orden[0] + 7;
        return siguiente - d - 1;
      });
      return { grupo, diasDescanso, minimo, ok: diasDescanso.every((x) => x >= minimo) };
    })
    .sort((a, b) => a.grupo.localeCompare(b.grupo));
}

/** Semana de descarga: menos volumen, más RIR, misma técnica. */
export function semanaDeDescarga(plan: PlanSemana): PlanSemana {
  const factor = 1 - GENERADOR.descarga.reduccionVolumen / 100;
  return {
    ...plan,
    sesiones: plan.sesiones.map((s) => ({
      ...s,
      ejercicios: s.ejercicios.map((e) => ({
        ...e,
        prescripcion: {
          ...e.prescripcion,
          series: Math.max(1, Math.round(e.prescripcion.series * factor)),
          rir: GENERADOR.descarga.rir,
        },
      })),
    })),
  };
}

/** Mesociclo: semanas de trabajo y, al final, una de descarga (4 a 8 semanas según el nivel). */
export function mesociclo(plan: PlanSemana): { semana: number; descarga: boolean; plan: PlanSemana }[] {
  const total = NIVELES[plan.nivel].semanasMesociclo;
  return Array.from({ length: total }, (_, i) => {
    const descarga = i === total - 1;
    return { semana: i + 1, descarga, plan: descarga ? semanaDeDescarga(plan) : plan };
  });
}
