import { describe, expect, it } from 'vitest';
import { retosDelMes } from './retos';

describe('retos del mes', () => {
  it('cuenta solo lo del mes y llena cada reto', () => {
    const r = retosDelMes({
      mes: '2026-12',
      diasEntreno: ['2026-12-01', '2026-12-01', '2026-12-03', '2026-11-30'],
      cardio: [
        { fecha: '2026-12-05', minutos: 30, distanciaKm: 5.25 },
        { fecha: '2026-12-03', minutos: 20 },
        { fecha: '2026-11-29', minutos: 60, distanciaKm: 10 },
      ],
      proteinaPorDia: new Map([['2026-12-01', 150], ['2026-12-02', 100], ['2026-11-01', 160]]),
      metaProteinaG: 160,
      sueno: [{ fecha: '2026-12-01', horasSueno: 7.5 }, { fecha: '2026-12-02', horasSueno: 6 }],
      diasEntrenoPorSemana: 4,
    });
    const por = Object.fromEntries(r.map((x) => [x.id, x]));
    expect(por.dias).toMatchObject({ actual: 3, meta: 16 }); // 1, 3 y 5 de diciembre
    expect(por.km.actual).toBe(5.3);
    expect(por.minutos.actual).toBe(50);
    expect(por.proteina.actual).toBe(1); // 150 ≥ 90% de 160
    expect(por.sueno.actual).toBe(1);
  });
});
