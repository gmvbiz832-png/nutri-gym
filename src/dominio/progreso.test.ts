import { describe, expect, it } from 'vitest';
import { adherenciaSemanal, cumplimientoProteinaPorSemana, e1rmHistorial, promedioPorSemana, seriesDeSemana, semanaClave, totalesPorDia } from './progreso';

describe('progreso', () => {
  it('agrupa por semana (lunes) y promedia', () => {
    const r = promedioPorSemana([
      { fecha: '2026-03-02', valor: 80 }, // lunes
      { fecha: '2026-03-04', valor: 82 },
      { fecha: '2026-03-09', valor: 79 },
    ]);
    expect(r).toEqual([
      { semana: '2026-03-02', valor: 81 },
      { semana: '2026-03-09', valor: 79 },
    ]);
    expect(semanaClave('2026-03-08')).toBe('2026-03-02');
  });

  it('suma kcal por día desde los gramos', () => {
    const alimentos = [{ id: 'pollo', kcal: 200, proteinaG: 30, carbohidratoG: 0, grasaG: 5 }];
    const dias = totalesPorDia([{ fecha: '2026-03-02', alimentoId: 'pollo', gramos: 100 }, { fecha: '2026-03-02', alimentoId: 'pollo', gramos: 50 }], alimentos, 'kcal');
    expect(dias).toEqual([{ fecha: '2026-03-02', valor: 300 }]);
  });

  it('toma el mejor 1RM estimado de cada día', () => {
    const h = e1rmHistorial(
      [
        { ejercicioId: 'a', fecha: '2026-03-10', pesoKg: 60, reps: 5 },
        { ejercicioId: 'a', fecha: '2026-03-10', pesoKg: 50, reps: 10 },
        { ejercicioId: 'b', fecha: '2026-03-10', pesoKg: 999, reps: 5 },
        { ejercicioId: 'a', fecha: '2026-03-03', pesoKg: 55, reps: 5 },
      ],
      'a',
    );
    expect(h.map((p) => p.fecha)).toEqual(['2026-03-03', '2026-03-10']);
    expect(h[1].valor).toBeCloseTo(60 * (1 + 5 / 30), 1);
  });

  it('cuenta series por grupo principal en la semana', () => {
    const lista = seriesDeSemana(
      [
        { ejercicioId: 'press', fecha: '2026-03-03' },
        { ejercicioId: 'press', fecha: '2026-03-05' },
        { ejercicioId: 'remo', fecha: '2026-03-05' },
        { ejercicioId: 'press', fecha: '2026-03-12' },
      ],
      [
        { id: 'press', principales: ['pecho'] },
        { id: 'remo', principales: ['dorsales'] },
      ],
      '2026-03-02',
    );
    expect(lista).toEqual([
      { musculo: 'pecho', series: 2 },
      { musculo: 'dorsales', series: 1 },
    ]);
  });

  it('porcentaje de días con proteína suficiente por semana', () => {
    const r = cumplimientoProteinaPorSemana(
      [
        { fecha: '2026-03-02', valor: 150 },
        { fecha: '2026-03-03', valor: 100 },
      ],
      150,
    );
    expect(r).toEqual([{ semana: '2026-03-02', valor: 50 }]);
  });

  it('adherencia: días entrenados frente a días previstos, con tope de 100', () => {
    const r = adherenciaSemanal([{ fecha: '2026-03-02' }, { fecha: '2026-03-04' }, { fecha: '2026-03-04' }], 4, ['2026-03-02', '2026-03-09']);
    expect(r).toEqual([
      { semana: '2026-03-02', valor: 50 },
      { semana: '2026-03-09', valor: 0 },
    ]);
  });
});
