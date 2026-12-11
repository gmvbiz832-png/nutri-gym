import { ALERTAS, AJUSTE_CALORIAS } from '../../config/constantes';
import { mejorUnoRM } from '../entrenamiento/unoRM';
import type { Objetivo } from '../tipos';

export interface Punto {
  fecha: string; // YYYY-MM-DD
  valor: number;
}

const DIA_MS = 86400000;

/** Días de `desde` a `hasta` (positivo si `hasta` es posterior). */
export const diasEntre = (desde: string, hasta: string) =>
  Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / DIA_MS);

/** Puntos de los últimos `dias` días hasta `hoy` (incluido), de más antiguo a más reciente. */
export function ventana(puntos: Punto[], hoy: string, dias: number): Punto[] {
  return puntos
    .filter((p) => {
      const d = diasEntre(p.fecha, hoy);
      return d >= 0 && d < dias;
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Cambio por semana según regresión lineal sobre la ventana. Sin datos suficientes, undefined. */
export function tendenciaSemanal(puntos: Punto[], hoy: string, dias: number = AJUSTE_CALORIAS.ventanaDias): number | undefined {
  const v = ventana(puntos, hoy, dias);
  if (v.length < 2) return undefined;
  const xs = v.map((p) => diasEntre(v[0].fecha, p.fecha));
  const ys = v.map((p) => p.valor);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let den = 0;
  xs.forEach((x, i) => {
    num += (x - mx) * (ys[i] - my);
    den += (x - mx) ** 2;
  });
  if (den === 0) return undefined;
  return (num / den) * 7;
}

/**
 * Sesiones de más reciente a más antigua (volumen = kg × reps). Devuelve true si el volumen
 * bajó en las últimas `n` sesiones seguidas.
 */
export function rendimientoBajo(volumenes: number[], n: number = ALERTAS.sesionesBajadaRendimiento): boolean {
  if (volumenes.length < n) return false;
  for (let i = 0; i < n - 1; i++) {
    if (!(volumenes[i] < volumenes[i + 1])) return false;
  }
  return true;
}

/** Volumen (kg × reps) por sesión, de más reciente a más antigua. Ignora sesiones sin peso. */
export function volumenesRecientes(
  series: { entrenamientoId: string; fecha: string; pesoKg: number; reps: number }[],
): number[] {
  const porSesion = new Map<string, { fecha: string; vol: number }>();
  for (const s of series) {
    const g = porSesion.get(s.entrenamientoId) ?? { fecha: s.fecha, vol: 0 };
    g.vol += s.pesoKg * s.reps;
    porSesion.set(s.entrenamientoId, g);
  }
  return [...porSesion.values()]
    .filter((g) => g.vol > 0)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .map((g) => g.vol);
}

/**
 * Caída media de fuerza (1RM estimado) en los ejercicios compuestos: últimas 4 semanas frente a
 * las 4 anteriores. En % (positivo = bajó). Sin datos en ambos periodos, undefined.
 */
export function caidaFuerzaPct(
  series: { ejercicioId: string; fecha: string; pesoKg: number; reps: number; rir?: number }[],
  compuestos: ReadonlySet<string>,
  hoy: string,
  ventanaDias = 28,
): number | undefined {
  const porEjercicio = new Map<string, { recientes: typeof series; previas: typeof series }>();
  for (const s of series) {
    if (!compuestos.has(s.ejercicioId)) continue;
    const d = diasEntre(s.fecha, hoy);
    if (d < 0 || d >= ventanaDias * 2) continue;
    const g = porEjercicio.get(s.ejercicioId) ?? { recientes: [], previas: [] };
    (d < ventanaDias ? g.recientes : g.previas).push(s);
    porEjercicio.set(s.ejercicioId, g);
  }
  const caidas: number[] = [];
  for (const g of porEjercicio.values()) {
    const reciente = mejorUnoRM(g.recientes);
    const previa = mejorUnoRM(g.previas);
    if (reciente !== null && previa !== null && previa > 0) caidas.push(((previa - reciente) / previa) * 100);
  }
  if (caidas.length === 0) return undefined;
  return caidas.reduce((a, b) => a + b, 0) / caidas.length;
}

export interface EntradaAlertas {
  objetivo: Objetivo;
  hoy: string;
  pesoKg: number;
  pesajes: Punto[];
  /** Proteína consumida en los días con comidas registradas, con la meta de ese día. */
  proteina: { fecha: string; consumidaG: number; metaG: number }[];
  /** Calorías de la meta frente al mantenimiento, en % (negativo = déficit). */
  ajustePct: number;
  rendimientoBajo: boolean;
}

/** Textos de alerta según los datos. Lista vacía si todo va bien. */
export function alertasNutricion(e: EntradaAlertas): string[] {
  const salida: string[] = [];
  const hipertrofia = e.objetivo === 'hipertrofia' || e.objetivo === 'fuerza';

  if (hipertrofia) {
    const dias = ALERTAS.diasProteinaBajaSeguidos;
    const recientes = [...e.proteina].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, dias);
    const bajos = recientes.filter((d) => d.consumidaG < (d.metaG * ALERTAS.porcentajeProteinaBaja) / 100);
    if (recientes.length === dias && bajos.length === dias) {
      salida.push(`Llevas ${dias} días seguidos con menos de ${ALERTAS.porcentajeProteinaBaja}% de tu meta de proteína. Para ganar músculo conviene llegar a la meta.`);
    }
  }

  if (e.ajustePct <= -ALERTAS.deficitGrandePorcentaje && e.rendimientoBajo) {
    salida.push('Tienes un déficit grande y tu rendimiento en el gimnasio bajó. Considera subir un poco las calorías o hacer una semana de descarga en Mi programa.');
  }

  const dias = ALERTAS.semanasPesoEstancado.max * 7;
  const enVentana = ventana(e.pesajes, e.hoy, dias).length;
  const tasa = tendenciaSemanal(e.pesajes, e.hoy, dias);
  if (tasa !== undefined && enVentana >= 4) {
    const tasaPct = (tasa / e.pesoKg) * 100;
    if (e.objetivo === 'perdida_grasa' && tasaPct > -AJUSTE_CALORIAS.pesoParadoPct) {
      salida.push(`Tu peso lleva ${ALERTAS.semanasPesoEstancado.min} a ${ALERTAS.semanasPesoEstancado.max} semanas sin bajar. Revisa el ajuste de calorías más abajo.`);
    }
    if (hipertrofia && tasaPct > ALERTAS.subidaPesoRapidaPorcentajeSemanal) {
      salida.push(`Estás subiendo más de ${ALERTAS.subidaPesoRapidaPorcentajeSemanal}% de tu peso por semana. Para ganar músculo conviene subir más despacio.`);
    }
  }

  return salida;
}

export interface EntradaAjuste {
  objetivo: Objetivo;
  hoy: string;
  pesoKg: number;
  pesajes: Punto[];
  cinturas: Punto[];
  ultimoAjusteISO?: string;
  fuerzaCaidaPct?: number;
}

export type Propuesta =
  | { tipo: 'esperar'; motivo: string }
  | { tipo: 'mantener'; motivo: string }
  | { tipo: 'cambiar'; pct: number; motivo: string };

/**
 * Cada `cadaDias` días, con al menos `pesajesMinimos` pesajes en la ventana, decide si cambiar
 * las calorías. `pct` es el cambio en % de la meta. Solo recorta si la fuerza no bajó.
 */
export function propuestaAjuste(e: EntradaAjuste): Propuesta {
  const { cadaDias, pesajesMinimos, usarFuerza, caidaFuerzaBloqueaRecorte, cinturaProgresoCmSemana, pesoParadoPct, pasoSuperavitPct } = AJUSTE_CALORIAS;

  if (e.ultimoAjusteISO) {
    const desde = diasEntre(e.ultimoAjusteISO, e.hoy);
    if (desde < cadaDias) return { tipo: 'esperar', motivo: `Próxima revisión en ${cadaDias - desde} días.` };
  }

  const pesajes = ventana(e.pesajes, e.hoy, AJUSTE_CALORIAS.ventanaDias).length;
  if (pesajes < pesajesMinimos) {
    return { tipo: 'esperar', motivo: `Necesito ${pesajesMinimos} pesajes en las últimas dos semanas (llevas ${pesajes}).` };
  }

  const tasa = tendenciaSemanal(e.pesajes, e.hoy);
  if (tasa === undefined) return { tipo: 'esperar', motivo: 'Aún no hay datos suficientes para la tendencia.' };
  const tasaPct = (tasa / e.pesoKg) * 100;

  const cintura = tendenciaSemanal(e.cinturas, e.hoy);
  const cinturaBaja = cintura !== undefined && cintura <= cinturaProgresoCmSemana;
  const fuerzaBaja = usarFuerza && e.fuerzaCaidaPct !== undefined && e.fuerzaCaidaPct > caidaFuerzaBloqueaRecorte;

  switch (e.objetivo) {
    case 'perdida_grasa': {
      if (tasaPct <= -pesoParadoPct) return { tipo: 'mantener', motivo: 'Vas bajando de peso. Sigue así.' };
      if (cinturaBaja) return { tipo: 'mantener', motivo: 'Tu peso casi no baja, pero tu cintura sí: es progreso.' };
      if (fuerzaBaja) {
        return { tipo: 'mantener', motivo: `Tu peso no baja, pero tu fuerza bajó más de ${caidaFuerzaBloqueaRecorte}%. No recortamos calorías todavía.` };
      }
      const pct = tasaPct > 0 ? ALERTAS.ajusteCaloriasEstancado.min : ALERTAS.ajusteCaloriasEstancado.max;
      return {
        tipo: 'cambiar',
        pct,
        motivo: tasaPct > 0 ? 'Tu peso sube en lugar de bajar.' : 'Tu peso lleva semanas sin bajar.',
      };
    }
    case 'hipertrofia':
    case 'fuerza': {
      if (tasaPct > ALERTAS.subidaPesoRapidaPorcentajeSemanal) {
        return { tipo: 'cambiar', pct: -pasoSuperavitPct, motivo: 'Subes más rápido de lo ideal para ganar músculo.' };
      }
      if (tasaPct < pesoParadoPct) {
        return { tipo: 'cambiar', pct: pasoSuperavitPct, motivo: 'Tu peso no sube. Añadimos un poco de calorías.' };
      }
      return { tipo: 'mantener', motivo: 'Tu peso sube al ritmo adecuado.' };
    }
    default:
      return { tipo: 'mantener', motivo: 'Mantén las calorías. Revisamos de nuevo en dos semanas.' };
  }
}
