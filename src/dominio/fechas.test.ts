import { describe, expect, it } from 'vitest';
import { semanaDe } from './fechas';

describe('semana de la comida', () => {
  it('va de lunes a domingo', () => {
    const s = semanaDe('2026-12-11'); // viernes
    expect(s[0]).toBe('2026-12-07');
    expect(s[6]).toBe('2026-12-13');
    expect(s).toHaveLength(7);
  });
  it('un lunes empieza ese mismo día', () => {
    expect(semanaDe('2026-12-07')[0]).toBe('2026-12-07');
  });
});
