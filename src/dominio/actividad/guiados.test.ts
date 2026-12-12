import { describe, expect, it } from 'vitest';
import { EJERCICIOS_BASE } from '../../datos/semillas/ejercicios';
import { avancePlan, duracionSeg, pasosRutina, PLANES_GUIADOS, RUTINAS_GUIADAS } from './guiados';

describe('entrenamientos guiados', () => {
  it('todas las rutinas usan ejercicios de la biblioteca', () => {
    const ids = new Set(EJERCICIOS_BASE.map((e) => e.id));
    for (const r of RUTINAS_GUIADAS) for (const b of r.bloques) expect(ids.has(b.ejercicioId), b.ejercicioId).toBe(true);
  });

  it('todos los planes usan rutinas existentes', () => {
    const ids = new Set(RUTINAS_GUIADAS.map((r) => r.id));
    for (const p of PLANES_GUIADOS) {
      expect(p.extraSegundosPorSemana).toHaveLength(p.semanas.length);
      for (const s of p.semanas.flat()) expect(ids.has(s)).toBe(true);
    }
  });

  it('arma la línea de tiempo con descansos entre ejercicios y rondas', () => {
    const r = RUTINAS_GUIADAS.find((x) => x.id === 'cuerpo-completo-casa')!;
    const pasos = pasosRutina(r);
    expect(pasos.filter((p) => p.tipo === 'trabajo')).toHaveLength(18);
    expect(pasos.at(-1)?.tipo).toBe('trabajo');
    // 18 × 40 + 15 descansos × 20 + 2 entre rondas × 60 = 1140 s = 19 min
    expect(duracionSeg(pasos)).toBe(1140);
    expect(duracionSeg(pasosRutina(r, 5))).toBe(1140 + 18 * 5);
    expect(pasos[1]).toMatchObject({ tipo: 'descanso', ejercicioId: 'flexiones' });
  });

  it('avanza en el plan al completar sesiones', () => {
    const plan = PLANES_GUIADOS[0];
    expect(avancePlan(plan, 0)).toMatchObject({ semana: 1, sesion: 1, extraSegundos: 0, terminado: false });
    expect(avancePlan(plan, 4)).toMatchObject({ semana: 2, sesion: 2, rutinaId: 'core-express', extraSegundos: 5 });
    expect(avancePlan(plan, 12)).toMatchObject({ terminado: true, hechas: 12, total: 12 });
  });
});
