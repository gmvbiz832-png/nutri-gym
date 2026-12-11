import { describe, expect, it } from 'vitest';
import { convieneDescarga, decidirProgresion, fallosSeguidos, textoDecision, type EntradaProgresion } from './progresion';
import { kgALb, lbAKg } from '../unidades';

const base: EntradaProgresion = {
  series: [],
  repsObjetivo: { min: 8, max: 12 },
  rirObjetivo: 2,
  doble: false,
  zona: 'torso',
  carga: 'mancuernas',
  fallosSeguidos: 0,
  unidad: 'kg',
};

describe('decidirProgresion (3.6)', () => {
  it('sin datos, mantener', () => {
    expect(decidirProgresion(base)).toEqual({ accion: 'mantener' });
  });

  it('cumplir todas las reps con el RIR objetivo sube el peso en mancuernas de 2 kg', () => {
    const d = decidirProgresion({ ...base, series: [{ pesoKg: 20, reps: 8, rir: 2 }, { pesoKg: 20, reps: 8, rir: 2 }] });
    expect(d.accion).toBe('subir_peso');
    if (d.accion === 'subir_peso') {
      expect(d.pesoKg).toBeGreaterThan(20);
      expect(d.pesoKg).toBeCloseTo(22, 6); // 20 × 1.025 = 20.5 → sube al peso real de 22 kg
    }
  });

  it('en pierna el aumento mínimo es 2.5 kg', () => {
    const d = decidirProgresion({ ...base, zona: 'pierna', carga: 'maquina', series: [{ pesoKg: 60, reps: 10, rir: 2 }] });
    expect(d.accion).toBe('subir_peso');
    if (d.accion === 'subir_peso') expect(d.pesoKg - 60).toBeGreaterThanOrEqual(2.5);
  });

  it('no cumplir una sesión mantiene el peso', () => {
    expect(decidirProgresion({ ...base, series: [{ pesoKg: 20, reps: 6, rir: 2 }] })).toEqual({ accion: 'mantener' });
  });

  it('no cumplir dos sesiones seguidas baja 5–10 % (con mancuernas, peso real)', () => {
    const d = decidirProgresion({ ...base, fallosSeguidos: 1, series: [{ pesoKg: 30, reps: 5, rir: 0 }] });
    expect(d.accion).toBe('bajar_peso');
    if (d.accion === 'bajar_peso') {
      expect(d.pesoKg).toBeLessThan(30);
      expect(d.pesoKg).toBeGreaterThanOrEqual(30 * 0.9 - 2.5);
    }
  });

  it('con peso corporal, a la segunda sesión fallida sugiere cambiar de variante', () => {
    const d = decidirProgresion({ ...base, carga: 'corporal', fallosSeguidos: 1, series: [{ pesoKg: 0, reps: 3 }] });
    expect(d).toEqual({ accion: 'cambiar_variante' });
  });

  it('doble progresión: primero subir reps hasta el tope; el peso sube solo cuando todas llegan', () => {
    const doble = { ...base, doble: true };
    expect(decidirProgresion({ ...doble, series: [{ pesoKg: 20, reps: 9 }, { pesoKg: 20, reps: 10 }] })).toMatchObject({ accion: 'subir_reps' });
    expect(decidirProgresion({ ...doble, series: [{ pesoKg: 20, reps: 12 }, { pesoKg: 20, reps: 12 }] })).toMatchObject({ accion: 'subir_peso' });
  });

  it('sube al peso real en lb: 45 lb se mueve a 50 lb, no a 46.2', () => {
    const d = decidirProgresion({ ...base, unidad: 'lb', series: [{ pesoKg: lbAKg(45), reps: 8, rir: 2 }] });
    expect(d.accion).toBe('subir_peso');
    if (d.accion === 'subir_peso') expect(kgALb(d.pesoKg)).toBeCloseTo(50, 6);
  });

  it('estancados: a partir de 3 ejercicios se sugiere adelantar la descarga', () => {
    expect(convieneDescarga(2)).toBe(false);
    expect(convieneDescarga(3)).toBe(true);
  });
});

describe('fallos seguidos entre sesiones', () => {
  const buena = [{ pesoKg: 20, reps: 8, rir: 2 }];
  const mala = [{ pesoKg: 20, reps: 5, rir: 2 }];
  it('cuenta desde la sesión más reciente hasta la primera que se cumplió', () => {
    expect(fallosSeguidos([mala, mala, buena], 8, 2)).toBe(2);
    expect(fallosSeguidos([buena, mala], 8, 2)).toBe(0);
    expect(fallosSeguidos([], 8, 2)).toBe(0);
  });
  it('con dos fallos seguidos la decisión baja peso (mancuernas)', () => {
    const d = decidirProgresion({ ...base, fallosSeguidos: fallosSeguidos([mala, mala], 8, 2), series: mala });
    expect(d.accion).toBe('bajar_peso');
  });
});

describe('texto de la sugerencia', () => {
  it('describe cada decisión en español', () => {
    const f = (kg: number) => `${kg} kg`;
    expect(textoDecision({ accion: 'subir_peso', pesoKg: 22 }, f, '')).toBe('Sube a 22 kg');
    expect(textoDecision({ accion: 'subir_reps', repsObjetivo: 10 }, f, '')).toBe('Mismo peso, apunta a 10 reps');
    expect(textoDecision({ accion: 'mantener' }, f, '8–12 reps')).toBe('Mantén el peso (8–12 reps)');
  });
});
