import { macrosDe, sumar } from '../nutricion/diario';
import type { Alimento, Macros, Momento, Receta } from '../tipos';

type AlimentoMini = Pick<Alimento, 'id' | 'kcal' | 'proteinaG' | 'carbohidratoG' | 'grasaG' | 'categoria' | 'nombre'>;

const mapa = (alimentos: AlimentoMini[]) => new Map(alimentos.map((a) => [a.id, a]));

/** Macros de una porción de la receta (total ÷ porciones). */
export function macrosPorPorcion(receta: Receta, alimentos: AlimentoMini[]): Macros {
  const m = mapa(alimentos);
  const total = sumar(receta.ingredientes.flatMap((i) => {
    const a = m.get(i.alimentoId);
    return a ? [macrosDe(a, i.gramos)] : [];
  }));
  const f = 1 / receta.porciones;
  return { kcal: total.kcal * f, proteinaG: total.proteinaG * f, carbohidratoG: total.carbohidratoG * f, grasaG: total.grasaG * f };
}

/** Ingredientes para otra cantidad de porciones (gramos y medidas caseras escaladas). */
export function escalar(receta: Receta, porciones: number): Receta {
  const f = porciones / receta.porciones;
  return {
    ...receta,
    porciones,
    ingredientes: receta.ingredientes.map((i) => ({ ...i, gramos: Math.round(i.gramos * f * 10) / 10 })),
  };
}

/** Ingredientes que no están en la despensa. */
export function faltantes(receta: Receta, despensa: ReadonlySet<string>): string[] {
  return receta.ingredientes.map((i) => i.alimentoId).filter((id) => !despensa.has(id));
}

export interface Recomendacion {
  receta: Receta;
  puntaje: number;
  motivos: string[];
  faltan: number;
}

export interface OpcionesRecomendar {
  recetas: Receta[];
  alimentos: AlimentoMini[];
  /** Lo que aún falta comer hoy (meta − consumido). */
  restante: Macros;
  momento: Momento;
  entrenaHoy: boolean;
  objetivo: 'fuerza' | 'hipertrofia' | 'perdida_grasa' | 'recomposicion' | 'resistencia' | 'salud';
  despensa: ReadonlySet<string>;
  /** Por defecto solo recetas de este momento. */
  soloMomento?: boolean;
}

/**
 * Recetas que mejor encajan con lo que falta hoy: llenan proteína y calorías sin pasarse,
 * más carbohidratos antes de entrenar, proteína + carbohidratos después, y según el objetivo.
 */
export function recomendar(op: OpcionesRecomendar): Recomendacion[] {
  const m = mapa(op.alimentos);
  const r = op.restante;
  const objetivoKcal = Math.min(Math.max(r.kcal, 0), 650);
  const recomendaciones: Recomendacion[] = [];

  for (const receta of op.recetas) {
    if (receta.oculta) continue;
    if (op.soloMomento !== false && !receta.momentos.includes(op.momento)) continue;
    const porcion = macrosPorPorcion(receta, op.alimentos);
    const gramos = receta.ingredientes.reduce((t, i) => t + i.gramos, 0) / receta.porciones;
    const densidad = gramos > 0 ? porcion.kcal / gramos : 0;
    const motivos: string[] = [];
    let puntaje = 0;

    // Ajuste de calorías: que la porción no se pase de lo que falta.
    // Si la porción se pasa de lo que falta (o no falta nada), no se recomienda.
    if (r.kcal <= 0 || porcion.kcal > r.kcal * 1.15) continue;
    puntaje += 3 - Math.abs(porcion.kcal - objetivoKcal) / 300;

    // Proteína: si falta, se premia.
    if (r.proteinaG > 0) {
      const aporte = Math.min(1, porcion.proteinaG / r.proteinaG);
      puntaje += 3 * aporte;
      if (aporte >= 0.3) motivos.push(`Aporta ${Math.round(porcion.proteinaG)} g de proteína`);
    }

    // Momento del día.
    if (op.momento === 'preentreno' && porcion.carbohidratoG >= porcion.proteinaG * 2 && densidad < 2.5) {
      puntaje += 2;
      motivos.push('Carbohidratos fáciles de digerir antes de entrenar');
    }
    if (op.momento === 'postentreno' && porcion.proteinaG >= 15 && porcion.carbohidratoG >= 15) {
      puntaje += 2;
      motivos.push('Proteína y carbohidratos después de entrenar');
    }

    // Objetivo: pérdida de grasa premia lo saciante (poca densidad calórica); volumen, lo denso.
    if (op.objetivo === 'perdida_grasa' || op.objetivo === 'recomposicion') {
      if (densidad <= 1.6) {
        puntaje += 1;
        motivos.push('Saciante: mucho volumen con pocas calorías');
      }
    }
    if (op.objetivo === 'hipertrofia' && porcion.proteinaG >= 25) puntaje += 1;

    // Despensa: lo que ya tienes sube; lo que falta baja.
    const faltan = receta.ingredientes.filter((i) => !op.despensa.has(i.alimentoId) && m.has(i.alimentoId)).length;
    puntaje += faltan === 0 ? 2 : -Math.min(faltan, 3) * 0.7;
    if (faltan === 0 && op.despensa.size > 0) motivos.push('Todo lo tienes en tu despensa');
    else if (faltan <= 2 && op.despensa.size > 0) motivos.push(`Te faltan ${faltan} ingrediente${faltan === 1 ? '' : 's'}`);

    recomendaciones.push({ receta, puntaje, motivos, faltan });
  }

  return recomendaciones.sort((a, b) => b.puntaje - a.puntaje || a.receta.nombre.localeCompare(b.receta.nombre, 'es'));
}

// ───────────────────────── Lista de compras ─────────────────────────

export interface LineaCompra {
  alimentoId: string;
  nombre: string;
  categoria: Alimento['categoria'];
  gramos: number;
}

/** Suma los ingredientes de varias recetas (cada una con sus porciones), sin lo que ya tienes. */
export function listaCompras(
  planes: { receta: Receta; porciones: number }[],
  alimentos: AlimentoMini[],
  despensa: ReadonlySet<string>,
): LineaCompra[] {
  const m = mapa(alimentos);
  const suma = new Map<string, number>();
  for (const { receta, porciones } of planes) {
    const f = porciones / receta.porciones;
    for (const i of receta.ingredientes) {
      if (despensa.has(i.alimentoId)) continue;
      suma.set(i.alimentoId, (suma.get(i.alimentoId) ?? 0) + i.gramos * f);
    }
  }
  return [...suma.entries()]
    .map(([id, gramos]) => {
      const a = m.get(id);
      return { alimentoId: id, nombre: a?.nombre ?? id, categoria: a?.categoria ?? 'despensa', gramos: Math.ceil(gramos) };
    })
    .sort((a, b) => ORDEN_CATEGORIA.indexOf(a.categoria) - ORDEN_CATEGORIA.indexOf(b.categoria) || a.nombre.localeCompare(b.nombre, 'es'));
}

export const ORDEN_CATEGORIA: Alimento['categoria'][] = ['proteinas', 'lacteos', 'frutas_verduras', 'granos', 'despensa'];
