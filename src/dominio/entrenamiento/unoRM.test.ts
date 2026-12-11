import { describe, expect, it } from 'vitest';
import { mejorUnoRM, pesoParaReps, unoRMEpley } from './unoRM';

describe('1RM con Epley', () => {
  it('100 kg × 10 reps al fallo = 133.3 kg', () => {
    expect(unoRMEpley(100, 10)).toBeCloseTo(133.33, 2);
  });
  it('suma el RIR: 100 × 8 con RIR 2 equivale a 100 × 10', () => {
    expect(unoRMEpley(100, 8, 2)).toBeCloseTo(unoRMEpley(100, 10)!, 10);
  });
  it('ignora series de más de 10 reps (contando RIR)', () => {
    expect(unoRMEpley(60, 11)).toBeNull();
    expect(unoRMEpley(60, 9, 2)).toBeNull();
  });
  it('1 rep al fallo es el propio peso', () => {
    expect(unoRMEpley(140, 1)).toBe(140);
  });
  it('rechaza datos inválidos', () => {
    expect(unoRMEpley(0, 5)).toBeNull();
    expect(unoRMEpley(50, 0)).toBeNull();
  });
  it('mejor 1RM entre varias series', () => {
    expect(mejorUnoRM([{ pesoKg: 100, reps: 5 }, { pesoKg: 90, reps: 8 }, { pesoKg: 60, reps: 15 }])).toBeCloseTo(116.67, 2);
    expect(mejorUnoRM([{ pesoKg: 60, reps: 15 }])).toBeNull();
  });
  it('peso para reps invierte Epley', () => {
    expect(pesoParaReps(unoRMEpley(100, 6)!, 6)).toBeCloseTo(100, 10);
  });
});
