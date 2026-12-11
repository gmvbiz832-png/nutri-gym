import { describe, expect, it } from 'vitest';
import type { SerieRegistrada } from '../tipos';
import { historialUnoRM, ultimaVez, volumen } from './historial';

const s = (entrenamientoId: string, fecha: string, orden: number, pesoKg: number, reps: number, rir?: number): SerieRegistrada => ({
  id: `${entrenamientoId}-${orden}`, actualizadoEn: 0, entrenamientoId, ejercicioId: 'x', fecha, orden, pesoKg, reps, rir,
});

const series = [
  s('a', '2026-12-01', 0, 60, 10), s('a', '2026-12-01', 1, 60, 9),
  s('b', '2026-12-04', 1, 62.5, 8), s('b', '2026-12-04', 0, 62.5, 10, 1),
  s('c', '2026-12-08', 0, 65, 8),
];

describe('historial', () => {
  it('última vez = la sesión anterior más reciente, en orden, sin contar la actual', () => {
    expect(ultimaVez(series, 'c').map((x) => x.reps)).toEqual([10, 8]);
    expect(ultimaVez(series).map((x) => x.pesoKg)).toEqual([65]);
    expect(ultimaVez([], 'c')).toEqual([]);
  });

  it('1RM por fecha, ignorando series de más de 10 reps (con RIR)', () => {
    const h = historialUnoRM(series);
    expect(h.map((x) => x.fecha)).toEqual(['2026-12-01', '2026-12-04', '2026-12-08']);
    expect(h[0].unoRM).toBeCloseTo(80, 5); // 60 × (1 + 10/30)
    expect(h[1].unoRM).toBeCloseTo(62.5 * (1 + 8 / 30), 5); // la de 10 + RIR 1 no cuenta
  });

  it('volumen = peso × reps', () => {
    expect(volumen([{ pesoKg: 50, reps: 10 }, { pesoKg: 60, reps: 5 }])).toBe(800);
  });
});
