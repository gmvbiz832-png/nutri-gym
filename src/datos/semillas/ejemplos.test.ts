import { describe, expect, it } from 'vitest';
import { EJERCICIOS_BASE } from './ejercicios';
import { ejemploDe, IDS_CON_EJEMPLO } from './ejemplos';

describe('ejemplos de ejercicios', () => {
  it('cada ejercicio base tiene su propio ejemplo con pasos y error común', () => {
    for (const e of EJERCICIOS_BASE) {
      const ej = ejemploDe(e);
      expect(ej.general, e.id).toBe(false);
      expect(ej.pasos.length).toBeGreaterThanOrEqual(3);
      expect(ej.error.length).toBeGreaterThan(5);
    }
  });

  it('no hay ejemplos de ejercicios que no existen', () => {
    const ids = new Set(EJERCICIOS_BASE.map((e) => e.id));
    expect(IDS_CON_EJEMPLO.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('un ejercicio creado por ti recibe el ejemplo general de su patrón', () => {
    expect(ejemploDe({ id: 'mio', patron: 'sentadilla' }).general).toBe(true);
  });
});
