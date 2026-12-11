import type { Ejercicio, Equipo, Nivel } from '../tipos';

const ORDEN_NIVEL: Record<Nivel, number> = { principiante: 0, intermedio: 1, avanzado: 2 };

/** ¿Se puede hacer este ejercicio con el equipo disponible? El peso corporal siempre está. */
export function tieneEquipo(ejercicio: Pick<Ejercicio, 'equipo'>, disponible: readonly Equipo[]): boolean {
  return ejercicio.equipo.every((e) => e === 'peso_corporal' || disponible.includes(e));
}

const comunes = <T,>(a: readonly T[], b: readonly T[]) => a.filter((x) => b.includes(x)).length;

/**
 * Qué tan buen sustituto es `candidato` para `original` (null = no sirve).
 * Debe tener el mismo patrón; en aislamientos y core, además, algún músculo principal en común.
 */
export function puntajeSustituto(original: Ejercicio, candidato: Ejercicio, nivel?: Nivel): number | null {
  if (candidato.id === original.id || candidato.patron !== original.patron) return null;
  const principales = comunes(original.principales, candidato.principales);
  if ((original.patron === 'aislamiento' || original.patron === 'core') && principales === 0) return null;
  let p = 10 * principales + 3 * comunes(original.secundarios, candidato.secundarios);
  if (candidato.compuesto === original.compuesto) p += 2;
  const i = original.alternativas.indexOf(candidato.id);
  if (i >= 0) p += 20 - i; // las alternativas declaradas van primero, en su orden
  if (nivel && ORDEN_NIVEL[candidato.nivel] > ORDEN_NIVEL[nivel]) p -= 8;
  return p;
}

/** Sustitutos ordenados del mejor al peor, opcionalmente solo los que se pueden hacer con el equipo. */
export function sustitutos(
  original: Ejercicio,
  todos: readonly Ejercicio[],
  opciones: { equipo?: readonly Equipo[]; nivel?: Nivel; incluirOcultos?: boolean } = {},
): Ejercicio[] {
  return todos
    .filter((c) => (opciones.incluirOcultos || !c.oculto) && (!opciones.equipo || tieneEquipo(c, opciones.equipo)))
    .map((c) => ({ c, p: puntajeSustituto(original, c, opciones.nivel) }))
    .filter((x): x is { c: Ejercicio; p: number } => x.p !== null)
    .sort((a, b) => b.p - a.p || a.c.nombre.localeCompare(b.c.nombre, 'es'))
    .map((x) => x.c);
}

/**
 * Devuelve el ejercicio si se puede hacer con el equipo; si no, el mejor sustituto disponible
 * del mismo patrón de movimiento; null si no hay ninguno.
 */
export function resolverEjercicio(
  original: Ejercicio,
  todos: readonly Ejercicio[],
  equipo: readonly Equipo[],
  nivel?: Nivel,
): Ejercicio | null {
  if (!original.oculto && tieneEquipo(original, equipo)) return original;
  return sustitutos(original, todos, { equipo, nivel })[0] ?? null;
}

/** Completa `alternativas` vacías con los 3 mejores sustitutos que usen otro equipo. */
export function completarAlternativas<T extends Ejercicio>(lista: T[], cuantas = 3): T[] {
  return lista.map((e) => {
    if (e.alternativas.length) return e;
    const otras = sustitutos(e, lista).filter((c) => c.equipo.join() !== e.equipo.join());
    return { ...e, alternativas: otras.slice(0, cuantas).map((c) => c.id) };
  });
}
