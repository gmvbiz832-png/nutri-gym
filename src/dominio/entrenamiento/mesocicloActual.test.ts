import { describe, expect, it } from 'vitest';
import { semanaMesociclo } from './mesocicloActual';

describe('semana del mesociclo', () => {
  it('cuenta semanas desde el inicio y marca la descarga', () => {
    expect(semanaMesociclo('2026-12-01', '2026-12-01', 6)).toMatchObject({ semana: 1, descarga: false, ciclo: 1 });
    expect(semanaMesociclo('2026-12-01', '2026-12-08', 6)).toMatchObject({ semana: 2 });
    expect(semanaMesociclo('2026-12-01', '2027-01-07', 6)).toMatchObject({ semana: 6, descarga: true });
    expect(semanaMesociclo('2026-12-01', '2027-01-12', 6)).toMatchObject({ semana: 1, ciclo: 2 });
  });
});
