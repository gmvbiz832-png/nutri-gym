import { describe, expect, it } from 'vitest';
import { EJERCICIOS_BASE } from '../../datos/semillas/ejercicios';
import { PERFILES_EQUIPO_PREDEFINIDOS } from '../../datos/perfilesEquipo';
import type { Patron } from '../tipos';
import { resolverEjercicio, sustitutos, tieneEquipo } from './sustitucion';

const ej = (id: string) => EJERCICIOS_BASE.find((e) => e.id === id)!;
const equipoDe = (id: string) => PERFILES_EQUIPO_PREDEFINIDOS.find((p) => p.id === id)!.equipo;
const PATRONES: Patron[] = ['empuje_horizontal', 'empuje_vertical', 'traccion_horizontal', 'traccion_vertical', 'sentadilla', 'bisagra', 'zancada', 'core', 'aislamiento'];

describe('biblioteca de ejercicios', () => {
  it('tiene al menos 80 ejercicios con ids únicos', () => {
    expect(EJERCICIOS_BASE.length).toBeGreaterThanOrEqual(80);
    expect(new Set(EJERCICIOS_BASE.map((e) => e.id)).size).toBe(EJERCICIOS_BASE.length);
  });

  it('todas las alternativas existen y son del mismo patrón', () => {
    for (const e of EJERCICIOS_BASE) {
      for (const a of e.alternativas) {
        expect(ej(a), `${e.id} → ${a}`).toBeTruthy();
        expect(ej(a).patron, `${e.id} → ${a}`).toBe(e.patron);
      }
    }
  });

  it('cada ejercicio tiene al menos una alternativa', () => {
    const sin = EJERCICIOS_BASE.filter((e) => e.alternativas.length === 0).map((e) => e.id);
    expect(sin.join(', ')).toBe('');
  });

  it('"Mi gimnasio" cubre todos los patrones de movimiento', () => {
    const equipo = equipoDe('mi-gimnasio');
    for (const p of PATRONES) {
      expect(EJERCICIOS_BASE.some((e) => e.patron === p && tieneEquipo(e, equipo)), p).toBe(true);
    }
  });

  it('con bandas y peso corporal también se cubren todos los patrones', () => {
    const equipo = equipoDe('bandas');
    for (const p of PATRONES) {
      expect(EJERCICIOS_BASE.some((e) => e.patron === p && tieneEquipo(e, equipo)), p).toBe(true);
    }
  });

  it('las marcas del onboarding apuntan a ejercicios reales', () => {
    for (const id of ['press-banca', 'sentadilla', 'peso-muerto-rumano', 'press-hombro-mancuernas', 'remo-mancuerna', 'jalon-pecho']) {
      expect(ej(id), id).toBeTruthy();
    }
  });
});

describe('sustitución por equipo', () => {
  it('en Mi gimnasio (sin rack) el press de banca con barra pasa a Smith', () => {
    expect(resolverEjercicio(ej('press-banca'), EJERCICIOS_BASE, equipoDe('mi-gimnasio'))?.id).toBe('press-banca-smith');
  });

  it('si hay equipo, el ejercicio se queda igual', () => {
    expect(resolverEjercicio(ej('jalon-pecho'), EJERCICIOS_BASE, equipoDe('mi-gimnasio'))?.id).toBe('jalon-pecho');
  });

  it('en casa con mancuernas, el jalón al pecho pasa a otro ejercicio de tracción vertical o a ninguno', () => {
    const r = resolverEjercicio(ej('jalon-pecho'), EJERCICIOS_BASE, equipoDe('casa-mancuernas'));
    expect(r === null || r.patron === 'traccion_vertical').toBe(true);
  });

  it('solo con peso corporal, la sentadilla con barra pasa a una variante sin carga', () => {
    const r = resolverEjercicio(ej('sentadilla'), EJERCICIOS_BASE, ['peso_corporal']);
    expect(r?.patron).toBe('sentadilla');
    expect(r?.equipo).toEqual(['peso_corporal']);
  });

  it('un aislamiento solo se sustituye por otro del mismo músculo', () => {
    const r = sustitutos(ej('curl-mancuernas'), EJERCICIOS_BASE);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => e.principales.includes('biceps'))).toBe(true);
  });

  it('un ejercicio oculto se sustituye aunque haya equipo', () => {
    const oculto = { ...ej('press-banca-smith'), oculto: true };
    const lista = EJERCICIOS_BASE.map((e) => (e.id === oculto.id ? oculto : e));
    expect(resolverEjercicio(oculto, lista, equipoDe('mi-gimnasio'))?.id).not.toBe('press-banca-smith');
  });

  it('respeta el nivel: un principiante no recibe primero un ejercicio avanzado', () => {
    const r = sustitutos(ej('sentadilla'), EJERCICIOS_BASE, { nivel: 'principiante' });
    expect(r[0].nivel).not.toBe('avanzado');
  });
});
