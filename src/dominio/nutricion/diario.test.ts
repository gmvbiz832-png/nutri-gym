import { describe, expect, it } from 'vitest';
import { cicladoCarbohidratos, macrosDe, progreso, sumar, totalesDia } from './diario';
import type { RegistroComida } from '../tipos';

const pollo = { id: 'pollo', kcal: 165, proteinaG: 31, carbohidratoG: 0, grasaG: 3.6 };
const arroz = { id: 'arroz', kcal: 130, proteinaG: 2.7, carbohidratoG: 28, grasaG: 0.3 };

describe('macros de un alimento', () => {
  it('escala por gramos: 200 g de pollo = 330 kcal y 62 g de proteína', () => {
    const m = macrosDe(pollo, 200);
    expect(m.kcal).toBeCloseTo(330, 6);
    expect(m.proteinaG).toBeCloseTo(62, 6);
  });
  it('totales del día suman varios registros', () => {
    const regs: RegistroComida[] = [
      { id: '1', actualizadoEn: 0, fecha: '2026-12-11', momento: 'almuerzo', alimentoId: 'pollo', gramos: 150 },
      { id: '2', actualizadoEn: 0, fecha: '2026-12-11', momento: 'almuerzo', alimentoId: 'arroz', gramos: 200 },
      { id: '3', actualizadoEn: 0, fecha: '2026-12-11', momento: 'cena', alimentoId: 'desconocido', gramos: 100 },
    ];
    const t = totalesDia(regs, [pollo, arroz]);
    expect(t.kcal).toBeCloseTo(165 * 1.5 + 130 * 2, 6);
    expect(t.carbohidratoG).toBeCloseTo(56, 6);
  });
  it('sumar de lista vacía es cero', () => {
    expect(sumar([])).toEqual({ kcal: 0, proteinaG: 0, carbohidratoG: 0, grasaG: 0 });
  });
  it('progreso no divide entre cero', () => {
    expect(progreso(50, 0)).toBe(0);
    expect(progreso(50, 100)).toBe(0.5);
  });
});

describe('ciclado de carbohidratos', () => {
  const meta = { kcal: 2400, proteinaG: 180, carbohidratoG: 250, grasaG: 70 };
  it('los días de entreno llevan más carbohidratos que los de descanso', () => {
    const entreno = cicladoCarbohidratos(meta, true, 4);
    const descanso = cicladoCarbohidratos(meta, false, 4);
    expect(entreno.carbohidratoG).toBeGreaterThan(meta.carbohidratoG);
    expect(descanso.carbohidratoG).toBeLessThan(meta.carbohidratoG);
  });
  it('el total semanal de carbohidratos no cambia', () => {
    const dias = 4;
    const semana = Array.from({ length: 7 }, (_, i) => cicladoCarbohidratos(meta, i < dias, dias).carbohidratoG);
    const total = semana.reduce((a, b) => a + b, 0);
    expect(Math.abs(total - meta.carbohidratoG * 7)).toBeLessThanOrEqual(7 * 2);
  });
  it('las calorías de cada día cuadran con los macros', () => {
    const m = cicladoCarbohidratos(meta, true, 3);
    expect(Math.abs(m.kcal - (m.proteinaG * 4 + m.grasaG * 9 + m.carbohidratoG * 4))).toBeLessThanOrEqual(1);
  });
});

