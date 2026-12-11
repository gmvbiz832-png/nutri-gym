import { describe, expect, it } from 'vitest';
import { ALIMENTOS_BASE } from '../../datos/semillas/alimentos';
import { RECETAS_BASE } from '../../datos/semillas/recetas';
import type { Macros, Receta } from '../tipos';
import { escalar, faltantes, listaCompras, macrosPorPorcion, recomendar } from './recetas';

const ids = new Set(ALIMENTOS_BASE.map((a) => a.id));
const receta = (id: string) => RECETAS_BASE.find((r) => r.id === id)!;
const sinConsumo: Macros = { kcal: 0, proteinaG: 0, carbohidratoG: 0, grasaG: 0 };

describe('contenido de recetas sencillas', () => {
  it('hay al menos 40 recetas con ids únicos', () => {
    expect(RECETAS_BASE.length).toBeGreaterThanOrEqual(40);
    expect(new Set(RECETAS_BASE.map((r) => r.id)).size).toBe(RECETAS_BASE.length);
  });

  it('todos los ingredientes existen en la base de alimentos', () => {
    for (const r of RECETAS_BASE) for (const i of r.ingredientes) expect(ids.has(i.alimentoId), `${r.id} → ${i.alimentoId}`).toBe(true);
  });

  it('sencillas: 8 ingredientes como máximo, 15 minutos o menos, pasos claros', () => {
    for (const r of RECETAS_BASE) {
      expect(r.ingredientes.length, r.id).toBeLessThanOrEqual(8);
      expect(r.minutos, r.id).toBeLessThanOrEqual(15);
      expect(r.pasos.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.utensilios.length, r.id).toBeGreaterThanOrEqual(1);
      expect(r.ingredientes.every((i) => i.gramos > 0), r.id).toBe(true);
    }
  });

  it('las sustituciones son alimentos que existen', () => {
    for (const r of RECETAS_BASE) for (const s of r.sustituciones) expect(ids.has(s), `${r.id} → ${s}`).toBe(true);
  });

  it('cada receta tiene al menos un momento del día', () => {
    expect(RECETAS_BASE.every((r) => r.momentos.length > 0)).toBe(true);
  });
});

describe('macros por porción', () => {
  it('el total de los ingredientes dividido entre las porciones', () => {
    const r: Receta = { ...receta('pollo-arroz-brocoli') };
    const total = macrosPorPorcion(r, ALIMENTOS_BASE);
    const sinDividir = macrosPorPorcion({ ...r, porciones: 1 }, ALIMENTOS_BASE);
    expect(total.kcal * 2).toBeCloseTo(sinDividir.kcal, 6);
  });
  it('escalar a más porciones mantiene los macros por porción', () => {
    const r = receta('atun-ensalada-lechuga');
    const doble = escalar({ ...r, porciones: 1 }, 2);
    expect(macrosPorPorcion(doble, ALIMENTOS_BASE).kcal).toBeCloseTo(macrosPorPorcion(r, ALIMENTOS_BASE).kcal, 6);
    expect(doble.ingredientes[0].gramos).toBe(r.ingredientes[0].gramos * 2);
  });
});

describe('despensa y faltantes', () => {
  it('lista los ingredientes que no están en la despensa', () => {
    const r = receta('atun-ensalada-lechuga');
    const despensa = new Set(['atun-agua', 'lechuga']);
    const f = faltantes(r, despensa);
    expect(f).not.toContain('atun-agua');
    expect(f).toContain('pepino');
  });
});

describe('recomendar según lo que falta hoy', () => {
  const restante = { kcal: 600, proteinaG: 40, carbohidratoG: 60, grasaG: 20 };
  it('con déficit de proteína sugiere recetas con proteína para el almuerzo', () => {
    const r = recomendar({ recetas: RECETAS_BASE, alimentos: ALIMENTOS_BASE, restante, momento: 'almuerzo', entrenaHoy: false, objetivo: 'hipertrofia', despensa: new Set() });
    expect(r.length).toBeGreaterThan(0);
    const top = macrosPorPorcion(r[0].receta, ALIMENTOS_BASE);
    expect(top.proteinaG).toBeGreaterThan(15);
  });

  it('no sugiere porciones que se pasen de lo que falta', () => {
    const r = recomendar({ recetas: RECETAS_BASE, alimentos: ALIMENTOS_BASE, restante: { ...restante, kcal: 150 }, momento: 'almuerzo', entrenaHoy: false, objetivo: 'perdida_grasa', despensa: new Set() });
    for (const x of r.slice(0, 3)) expect(macrosPorPorcion(x.receta, ALIMENTOS_BASE).kcal).toBeLessThanOrEqual(150 * 1.15 + 1);
  });

  it('después de entrenar prefiere proteína con carbohidratos', () => {
    const r = recomendar({ recetas: RECETAS_BASE, alimentos: ALIMENTOS_BASE, restante, momento: 'postentreno', entrenaHoy: true, objetivo: 'hipertrofia', despensa: new Set(), soloMomento: true });
    expect(r.length).toBeGreaterThan(0);
    const m = macrosPorPorcion(r[0].receta, ALIMENTOS_BASE);
    expect(m.proteinaG).toBeGreaterThan(10);
    expect(m.carbohidratoG).toBeGreaterThan(10);
  });

  it('con la despensa llena, sube lo que no necesita comprar', () => {
    const todos = new Set(ALIMENTOS_BASE.map((a) => a.id));
    const r = recomendar({ recetas: RECETAS_BASE, alimentos: ALIMENTOS_BASE, restante, momento: 'almuerzo', entrenaHoy: false, objetivo: 'salud', despensa: todos });
    expect(r[0].faltan).toBe(0);
  });

  it('una receta oculta no aparece', () => {
    const recetas = RECETAS_BASE.map((x) => ({ ...x, oculta: true }));
    expect(recomendar({ recetas, alimentos: ALIMENTOS_BASE, restante, momento: 'almuerzo', entrenaHoy: false, objetivo: 'salud', despensa: new Set() })).toHaveLength(0);
  });

  it('sin nada que comer hoy, no recomienda', () => {
    const r = recomendar({ recetas: RECETAS_BASE, alimentos: ALIMENTOS_BASE, restante: sinConsumo, momento: 'cena', entrenaHoy: false, objetivo: 'salud', despensa: new Set() });
    expect(r.every((x) => x.puntaje < 3)).toBe(true);
  });
});

describe('lista de compras', () => {
  it('suma ingredientes de varias recetas y quita lo que ya tienes', () => {
    const r = receta('atun-ensalada-lechuga');
    const lista = listaCompras([{ receta: r, porciones: 1 }, { receta: r, porciones: 2 }], ALIMENTOS_BASE, new Set(['lechuga']));
    expect(lista.find((l) => l.alimentoId === 'lechuga')).toBeUndefined();
    const atun = lista.find((l) => l.alimentoId === 'atun-agua');
    expect(atun?.gramos).toBe(300); // 100 g por porción × 3 porciones
  });
  it('ordena por sección del supermercado', () => {
    const lista = listaCompras([{ receta: receta('pollo-arroz-brocoli'), porciones: 2 }], ALIMENTOS_BASE, new Set());
    const cats = lista.map((l) => l.categoria);
    expect(cats[0]).toBe('proteinas');
  });
});
