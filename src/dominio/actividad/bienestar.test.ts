import { describe, expect, it } from 'vitest';
import { preparacion, promedio, puntosCorazon, puntosSueno } from './bienestar';

describe('preparación del día', () => {
  it('sin datos no hay preparación', () => {
    expect(preparacion({})).toBeNull();
  });

  it('buen sueño y pulso normal: alta', () => {
    const p = preparacion({ horasSueno: 8, calidadSueno: 4, fcHoy: 58, fcPromedio: 58 });
    expect(p?.nivel).toBe('alta');
    expect(p?.puntos).toBe(100);
  });

  it('poco sueño y pulso alto: baja', () => {
    const p = preparacion({ horasSueno: 5, fcHoy: 66, fcPromedio: 58 });
    expect(p?.nivel).toBe('baja');
  });

  it('solo con el sueño también funciona', () => {
    expect(preparacion({ horasSueno: 6.5 })?.nivel).toBe('media');
  });

  it('puntos por parte', () => {
    expect(puntosSueno(7)).toBe(42);
    expect(puntosSueno(9, 1)).toBe(42);
    expect(puntosCorazon(60, 55)).toBe(28);
    expect(promedio([1, undefined, 3])).toBe(2);
    expect(promedio([])).toBeUndefined();
  });
});
