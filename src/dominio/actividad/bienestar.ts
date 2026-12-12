/** Preparación del día a partir del sueño y la frecuencia cardíaca en reposo. Orientativa. */
export interface Preparacion {
  puntos: number;
  nivel: 'alta' | 'media' | 'baja';
  consejo: string;
  motivos: string[];
}

export function puntosSueno(horas: number, calidad?: number): number {
  const base = horas >= 8 ? 50 : horas >= 7 ? 42 : horas >= 6 ? 30 : horas >= 5 ? 18 : 8;
  const ajuste = calidad === undefined ? 0 : (calidad - 3) * 4; // −8 a +8
  return Math.max(0, Math.min(50, base + ajuste));
}

/** Pulso en reposo frente a tu promedio: más alto de lo normal suele indicar cansancio o enfermedad. */
export function puntosCorazon(fcHoy: number, fcPromedio: number): number {
  const dif = fcHoy - fcPromedio;
  return dif <= 1 ? 50 : dif <= 3 ? 40 : dif <= 5 ? 28 : dif <= 7 ? 18 : 8;
}

export function preparacion(e: { horasSueno?: number; calidadSueno?: number; fcHoy?: number; fcPromedio?: number }): Preparacion | null {
  const partes: number[] = [];
  const motivos: string[] = [];
  if (e.horasSueno !== undefined) {
    partes.push(puntosSueno(e.horasSueno, e.calidadSueno));
    motivos.push(`Dormiste ${Math.round(e.horasSueno * 10) / 10} h`);
  }
  if (e.fcHoy !== undefined && e.fcPromedio !== undefined) {
    partes.push(puntosCorazon(e.fcHoy, e.fcPromedio));
    const dif = Math.round(e.fcHoy - e.fcPromedio);
    motivos.push(dif > 1 ? `Pulso en reposo ${dif} lpm sobre tu promedio` : 'Pulso en reposo normal para ti');
  }
  if (partes.length === 0) return null;
  const puntos = Math.round((partes.reduce((a, b) => a + b, 0) / (partes.length * 50)) * 100);
  if (puntos >= 75) return { puntos, nivel: 'alta', consejo: 'Buen día para entrenar fuerte o intentar subir peso.', motivos };
  if (puntos >= 50) return { puntos, nivel: 'media', consejo: 'Entrena normal, sin buscar récords.', motivos };
  return { puntos, nivel: 'baja', consejo: 'Día suave: baja una serie por ejercicio o haz cardio ligero y movilidad.', motivos };
}

/** Promedio de los valores definidos (o undefined si no hay). */
export function promedio(valores: (number | undefined)[]): number | undefined {
  const v = valores.filter((x): x is number => x !== undefined);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
}
