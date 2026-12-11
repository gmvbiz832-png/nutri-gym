import { describe, expect, it } from 'vitest';
import { ajusteObjetivoPorcentaje, gastoTotal, metabolismoBasal, metaDiaria, repartirMacros } from './metas';

const hombre = { sexo: 'hombre' as const, pesoKg: 80, alturaCm: 180, edad: 30 };
const mujer = { sexo: 'mujer' as const, pesoKg: 60, alturaCm: 165, edad: 28 };

describe('Mifflin-St Jeor', () => {
  it('hombre: 10×80 + 6.25×180 − 5×30 + 5 = 1780', () => {
    expect(metabolismoBasal(hombre)).toBe(1780);
  });
  it('mujer: 10×60 + 6.25×165 − 5×28 − 161 = 1330.25', () => {
    expect(metabolismoBasal(mujer)).toBeCloseTo(1330.25, 6);
  });
  it('gasto total aplica el factor de actividad', () => {
    expect(gastoTotal(hombre, 'moderado')).toBeCloseTo(2759, 6);
    expect(gastoTotal(hombre, 'sedentario')).toBeCloseTo(2136, 6);
  });
});

describe('ajuste por objetivo', () => {
  it('pérdida de grasa = −15 %, hipertrofia = +10 % (+5 % en avanzados)', () => {
    expect(ajusteObjetivoPorcentaje('perdida_grasa', 'intermedio')).toBe(-15);
    expect(ajusteObjetivoPorcentaje('hipertrofia', 'principiante')).toBe(10);
    expect(ajusteObjetivoPorcentaje('hipertrofia', 'avanzado')).toBe(5);
    expect(ajusteObjetivoPorcentaje('salud', 'avanzado')).toBe(0);
  });
});

describe('meta diaria', () => {
  it('pérdida de grasa: déficit 15 %, proteína 2.2 g/kg, grasa 25 %, resto carbohidratos', () => {
    const m = metaDiaria(hombre, 'moderado', 'perdida_grasa', 'intermedio');
    expect(m).toEqual({ kcal: 2345, proteinaG: 176, grasaG: 65, carbohidratoG: 264 });
  });

  it('las calorías de los macros suman la meta (±10 kcal por redondeo)', () => {
    const m = metaDiaria(mujer, 'ligero', 'hipertrofia', 'principiante');
    const suma = m.proteinaG * 4 + m.grasaG * 9 + m.carbohidratoG * 4;
    expect(Math.abs(suma - m.kcal)).toBeLessThanOrEqual(10);
    expect(m.proteinaG).toBe(108); // 1.8 g/kg sin déficit
  });

  it('la grasa nunca baja de 0.6 g/kg', () => {
    const m = repartirMacros(1200, 100, true);
    expect(m.grasaG).toBe(60);
  });

  it('los carbohidratos no son negativos con muy pocas calorías', () => {
    expect(repartirMacros(800, 100, true).carbohidratoG).toBe(0);
  });
});
