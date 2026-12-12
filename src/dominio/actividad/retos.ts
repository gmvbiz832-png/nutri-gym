/** Retos del mes: metas personales que se llenan solas con lo que registras. */
export interface Reto {
  id: string;
  nombre: string;
  detalle: string;
  actual: number;
  meta: number;
  unidad: string;
}

export interface DatosRetos {
  /** Mes en formato YYYY-MM. */
  mes: string;
  /** Fechas con entrenamiento de pesas terminado o sesión guiada. */
  diasEntreno: string[];
  cardio: { fecha: string; minutos: number; distanciaKm?: number }[];
  /** Proteína consumida por día (g). */
  proteinaPorDia: Map<string, number>;
  metaProteinaG: number;
  sueno: { fecha: string; horasSueno?: number }[];
  diasEntrenoPorSemana: number;
}

export const RETOS = {
  /** Horas de sueño que cuentan como "buena noche". */
  horasSuenoBuenas: 7,
  /** Proteína al menos a este % de la meta para contar el día. */
  proteinaCumplidaPct: 90,
  kmCardio: 30,
  minutosCardio: 300,
  diasProteina: 20,
  nochesSueno: 15,
};

const delMes = (mes: string) => (f: { fecha: string } | string) => (typeof f === 'string' ? f : f.fecha).startsWith(mes);

export function retosDelMes(d: DatosRetos): Reto[] {
  const enMes = delMes(d.mes);
  const dias = new Set(d.diasEntreno.filter(enMes));
  const cardio = d.cardio.filter(enMes);
  const km = cardio.reduce((s, c) => s + (c.distanciaKm ?? 0), 0);
  const minutos = cardio.reduce((s, c) => s + c.minutos, 0);
  const diasProteina = [...d.proteinaPorDia].filter(([f, g]) => enMes(f) && g >= (d.metaProteinaG * RETOS.proteinaCumplidaPct) / 100).length;
  const noches = d.sueno.filter((s) => enMes(s) && (s.horasSueno ?? 0) >= RETOS.horasSuenoBuenas).length;
  const metaDias = Math.round(d.diasEntrenoPorSemana * 4);
  const redondear = (n: number) => Math.round(n * 10) / 10;
  return [
    { id: 'dias', nombre: `Entrena ${metaDias} días`, detalle: 'Pesas, sesiones guiadas o cardio cuentan.', actual: new Set([...dias, ...cardio.map((c) => c.fecha)]).size, meta: metaDias, unidad: 'días' },
    { id: 'km', nombre: `${RETOS.kmCardio} km con GPS`, detalle: 'Camina, corre o pedalea con el cardio GPS.', actual: redondear(km), meta: RETOS.kmCardio, unidad: 'km' },
    { id: 'minutos', nombre: `${RETOS.minutosCardio} minutos de cardio`, detalle: 'Todo el cardio que registres.', actual: minutos, meta: RETOS.minutosCardio, unidad: 'min' },
    { id: 'proteina', nombre: `${RETOS.diasProteina} días con tu proteína`, detalle: `Días en que llegas al ${RETOS.proteinaCumplidaPct}% de tu meta.`, actual: diasProteina, meta: RETOS.diasProteina, unidad: 'días' },
    { id: 'sueno', nombre: `${RETOS.nochesSueno} noches de ${RETOS.horasSuenoBuenas} h o más`, detalle: 'Anota tu sueño en Hoy.', actual: noches, meta: RETOS.nochesSueno, unidad: 'noches' },
  ];
}
