import { describe, expect, it } from 'vitest';
import { alertasNutricion, caidaFuerzaPct, diasEntre, propuestaAjuste, rendimientoBajo, tendenciaSemanal, volumenesRecientes } from './ajuste';

const HOY = '2026-03-31';
const fechaRestando = (dias: number) => {
  const d = new Date(`${HOY}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 10);
};
/** Pesajes diarios durante `dias` días, con `porSemana` kg de cambio por semana. */
const pesajes = (inicio: number, porSemana: number, dias = 14) =>
  Array.from({ length: dias }, (_, i) => ({ fecha: fechaRestando(dias - 1 - i), valor: inicio + (porSemana * i) / 7 }));

describe('tendenciaSemanal', () => {
  it('estima el cambio por semana con regresión lineal', () => {
    const t = tendenciaSemanal(pesajes(80, -0.5), HOY);
    expect(t).toBeCloseTo(-0.5, 2);
  });
  it('sin dos puntos no hay tendencia', () => {
    expect(tendenciaSemanal([{ fecha: HOY, valor: 80 }], HOY)).toBeUndefined();
  });
  it('días entre fechas', () => {
    expect(diasEntre('2026-03-01', '2026-03-31')).toBe(30);
  });
});

describe('rendimientoBajo y volumen', () => {
  it('detecta tres sesiones seguidas con volumen en baja (más reciente primero)', () => {
    expect(rendimientoBajo([800, 900, 1000])).toBe(true);
    expect(rendimientoBajo([1000, 900, 800])).toBe(false);
    expect(rendimientoBajo([800, 900])).toBe(false);
  });
  it('suma kg × reps por sesión y ordena de más reciente a más antigua', () => {
    const series = [
      { entrenamientoId: 'a', fecha: '2026-03-20', pesoKg: 50, reps: 10 },
      { entrenamientoId: 'a', fecha: '2026-03-20', pesoKg: 50, reps: 8 },
      { entrenamientoId: 'b', fecha: '2026-03-27', pesoKg: 40, reps: 10 },
      { entrenamientoId: 'c', fecha: '2026-03-13', pesoKg: 0, reps: 10 },
    ];
    expect(volumenesRecientes(series)).toEqual([400, 900]);
  });
});

describe('caidaFuerzaPct', () => {
  it('compara el mejor 1RM de compuestos entre las últimas cuatro semanas y las cuatro anteriores', () => {
    const series = [
      { ejercicioId: 'sentadilla', fecha: fechaRestando(5), pesoKg: 100, reps: 5 }, // reciente
      { ejercicioId: 'sentadilla', fecha: fechaRestando(40), pesoKg: 110, reps: 5 }, // previa
      { ejercicioId: 'curl', fecha: fechaRestando(5), pesoKg: 10, reps: 10 }, // no compuesto
    ];
    const caida = caidaFuerzaPct(series, new Set(['sentadilla']), HOY);
    expect(caida).toBeGreaterThan(5);
    expect(caidaFuerzaPct(series, new Set(['curl']), HOY)).toBeUndefined();
  });
});

describe('propuestaAjuste', () => {
  const base = { hoy: HOY, pesoKg: 80, cinturas: [] as { fecha: string; valor: number }[] };
  it('espera si hay menos de 8 pesajes', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'perdida_grasa', pesajes: pesajes(80, 0, 5) });
    expect(p.tipo).toBe('esperar');
  });
  it('espera si la última revisión fue hace menos de 14 días', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'perdida_grasa', pesajes: pesajes(80, 0), ultimoAjusteISO: fechaRestando(5) });
    expect(p.tipo).toBe('esperar');
  });
  it('recorta 5% si el peso está parado en pérdida de grasa', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'perdida_grasa', pesajes: pesajes(80, 0) });
    expect(p).toMatchObject({ tipo: 'cambiar', pct: -5 });
  });
  it('no recorta si la fuerza bajó más de 5%', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'perdida_grasa', pesajes: pesajes(80, 0), fuerzaCaidaPct: 8 });
    expect(p.tipo).toBe('mantener');
  });
  it('mantiene si el peso baja bien', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'perdida_grasa', pesajes: pesajes(80, -0.6) });
    expect(p.tipo).toBe('mantener');
  });
  it('en volumen, reduce el superávit si sube más de 0.5% por semana', () => {
    const p = propuestaAjuste({ ...base, objetivo: 'hipertrofia', pesajes: pesajes(80, 0.6) });
    expect(p).toMatchObject({ tipo: 'cambiar', pct: -5 });
  });
});

describe('alertasNutricion', () => {
  const base = { objetivo: 'hipertrofia' as const, hoy: HOY, pesoKg: 80, pesajes: [], ajustePct: 0, rendimientoBajo: false };
  it('avisa tras tres días seguidos con poca proteína en hipertrofia', () => {
    const proteina = [0, 1, 2].map((i) => ({ fecha: fechaRestando(i), consumidaG: 60, metaG: 150 }));
    expect(alertasNutricion({ ...base, proteina }).join(' ')).toMatch(/3 días seguidos/);
  });
  it('no avisa si la proteína llegó a la meta', () => {
    const proteina = [0, 1, 2].map((i) => ({ fecha: fechaRestando(i), consumidaG: 150, metaG: 150 }));
    expect(alertasNutricion({ ...base, proteina })).toEqual([]);
  });
  it('avisa de déficit grande con rendimiento en baja', () => {
    const lista = alertasNutricion({ ...base, objetivo: 'perdida_grasa', proteina: [], ajustePct: -30, rendimientoBajo: true });
    expect(lista.join(' ')).toMatch(/déficit grande/);
  });
});
