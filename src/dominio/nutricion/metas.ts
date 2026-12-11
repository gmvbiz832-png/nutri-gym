import { FACTOR_ACTIVIDAD, NUTRICION } from '../../config/constantes';
import type { Nivel, NivelActividad, Objetivo, Perfil, Sexo } from '../tipos';

export interface DatosMetabolicos {
  sexo: Sexo;
  pesoKg: number;
  alturaCm: number;
  edad: number;
}

/** Metabolismo basal con Mifflin-St Jeor (kcal/día). */
export function metabolismoBasal({ sexo, pesoKg, alturaCm, edad }: DatosMetabolicos): number {
  const m = NUTRICION.mifflin;
  return (
    m.pesoFactor * pesoKg +
    m.alturaFactor * alturaCm -
    m.edadFactor * edad +
    (sexo === 'hombre' ? m.hombre : m.mujer)
  );
}

/** Gasto total = basal × factor de actividad (kcal/día). */
export function gastoTotal(datos: DatosMetabolicos, actividad: NivelActividad): number {
  return metabolismoBasal(datos) * FACTOR_ACTIVIDAD[actividad];
}

/** % de ajuste sobre mantenimiento para el objetivo (negativo = déficit). */
export function ajusteObjetivoPorcentaje(objetivo: Objetivo, nivel: Nivel): number {
  if (objetivo === 'hipertrofia' && nivel === 'avanzado') {
    return NUTRICION.ajusteObjetivo.hipertrofia.porDefectoAvanzado;
  }
  return NUTRICION.ajusteObjetivo[objetivo].porDefecto;
}

export interface MetaMacros {
  kcal: number;
  proteinaG: number;
  grasaG: number;
  carbohidratoG: number;
}

/**
 * Meta diaria de calorías y macros.
 * Proteína: 2.2 g/kg en déficit, 1.8 g/kg si no. Grasa: % de calorías por defecto,
 * nunca menos de 0.6 g/kg. Carbohidratos: el resto.
 */
export function metaDiaria(
  datos: DatosMetabolicos,
  actividad: NivelActividad,
  objetivo: Objetivo,
  nivel: Nivel,
): MetaMacros {
  const mantenimiento = gastoTotal(datos, actividad);
  const ajuste = ajusteObjetivoPorcentaje(objetivo, nivel);
  const kcal = Math.round(mantenimiento * (1 + ajuste / 100));
  return repartirMacros(kcal, datos.pesoKg, ajuste < 0);
}

export function repartirMacros(kcal: number, pesoKg: number, enDeficit: boolean): MetaMacros {
  const { kcalPorGramo: g, proteinaGPorKg, grasaMinGPorKg, grasaPorcentajeCalorias } = NUTRICION;
  const proteinaG = Math.round(pesoKg * (enDeficit ? proteinaGPorKg.enDeficit : proteinaGPorKg.normal));
  const grasaPorPorcentaje = (kcal * grasaPorcentajeCalorias.porDefecto) / 100 / g.grasa;
  const grasaG = Math.round(Math.max(grasaPorPorcentaje, pesoKg * grasaMinGPorKg));
  const kcalRestantes = kcal - proteinaG * g.proteina - grasaG * g.grasa;
  const carbohidratoG = Math.max(0, Math.round(kcalRestantes / g.carbohidrato));
  return { kcal, proteinaG, grasaG, carbohidratoG };
}

/** Meta del día con el ajuste de calorías acumulado (en % de la meta calculada). */
export function metaVigente(
  perfil: Pick<Perfil, 'sexo' | 'edad' | 'alturaCm' | 'pesoKg' | 'actividad' | 'objetivo' | 'nivel' | 'ajusteCaloriasPct'>,
): MetaMacros {
  const datos = { sexo: perfil.sexo, edad: perfil.edad, alturaCm: perfil.alturaCm, pesoKg: perfil.pesoKg };
  const base = metaDiaria(datos, perfil.actividad, perfil.objetivo, perfil.nivel);
  const acumulado = perfil.ajusteCaloriasPct ?? 0;
  if (acumulado === 0) return base;
  const kcal = Math.round(base.kcal * (1 + acumulado / 100));
  return repartirMacros(kcal, perfil.pesoKg, kcal < gastoTotal(datos, perfil.actividad));
}
