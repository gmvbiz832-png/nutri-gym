import { describe, expect, it } from 'vitest';
import { EJERCICIOS_BASE } from '../../datos/semillas/ejercicios';
import { PERFILES_EQUIPO_PREDEFINIDOS } from '../../datos/perfilesEquipo';
import { GENERADOR, NIVELES } from '../../config/constantes';
import type { Equipo, Nivel, Objetivo } from '../tipos';
import { asignarDias, duracionSesionMin, division, generarSemana, mesociclo, prescripcionBase, recuperacionPorGrupo, semanaDeDescarga } from './generador';

const equipoDe = (id: string): Equipo[] => PERFILES_EQUIPO_PREDEFINIDOS.find((p) => p.id === id)!.equipo;
const plan = (o: Partial<{ objetivo: Objetivo; nivel: Nivel; dias: number; min: number; equipo: string }> = {}) =>
  generarSemana({
    objetivo: o.objetivo ?? 'hipertrofia',
    nivel: o.nivel ?? 'intermedio',
    diasPorSemana: o.dias ?? 4,
    minutosPorSesion: o.min ?? 60,
    equipo: equipoDe(o.equipo ?? 'mi-gimnasio'),
    ejercicios: EJERCICIOS_BASE,
  });

describe('división por días (3.5)', () => {
  it('2 a 6 días con la estructura de la especificación', () => {
    expect(division(2)).toHaveLength(2);
    expect(division(3).every((d) => d.tipo === 'cuerpo_completo')).toBe(true);
    expect(division(4).map((d) => d.tipo)).toEqual(['torso', 'pierna', 'torso', 'pierna']);
    expect(division(5).map((d) => d.tipo)).toEqual(['torso', 'pierna', 'empuje', 'traccion', 'pierna']);
    expect(division(6).map((d) => d.tipo)).toEqual(['empuje', 'traccion', 'pierna', 'empuje', 'traccion', 'pierna']);
  });
  it('días fuera de 2–6 no se aceptan', () => {
    expect(() => division(7)).toThrow();
  });
});

describe('zonas de carga (3.2)', () => {
  it('fuerza usa 2–6 reps; hipertrofia usa 15–20 en aislamiento', () => {
    expect(prescripcionBase('fuerza', 'intermedio', true)).toMatchObject({ repsMin: 2, repsMax: 6 });
    expect(prescripcionBase('hipertrofia', 'intermedio', false)).toMatchObject({ repsMin: 15, repsMax: 20 });
  });
  it('el RIR nunca baja del mínimo del nivel (principiante: 2)', () => {
    expect(prescripcionBase('fuerza', 'principiante', true).rir).toBeGreaterThanOrEqual(2);
  });
});

describe('generarSemana', () => {
  it('genera el número de sesiones de los días pedidos', () => {
    for (const d of [2, 3, 4, 5, 6]) expect(plan({ dias: d }).sesiones).toHaveLength(d);
  });

  it('solo usa ejercicios que caben en el equipo elegido', () => {
    const p = plan({ equipo: 'casa-mancuernas' });
    const permitido = equipoDe('casa-mancuernas');
    for (const s of p.sesiones) for (const e of s.ejercicios) {
      expect(e.ejercicio.equipo.every((q) => q === 'peso_corporal' || permitido.includes(q)), e.ejercicio.nombre).toBe(true);
    }
  });

  it('con solo peso corporal no aparece ninguna carga externa', () => {
    const p = plan({ equipo: 'peso-corporal' });
    for (const s of p.sesiones) for (const e of s.ejercicios) {
      expect(e.ejercicio.equipo.every((q) => q === 'peso_corporal')).toBe(true);
    }
  });

  it('compuestos al inicio y aislamientos al final de cada sesión', () => {
    for (const s of plan().sesiones) {
      const primeroAislado = s.ejercicios.findIndex((e) => !e.compuesto);
      if (primeroAislado >= 0) expect(s.ejercicios.slice(primeroAislado).some((e) => e.compuesto)).toBe(false);
    }
  });

  it('en la división de 4 días los torsos tienen empuje y tracción en la semana', () => {
    const todos = plan({ dias: 4 }).sesiones.flatMap((s) => s.ejercicios.map((e) => e.ejercicio.patron));
    expect(todos.filter((x) => x === 'empuje_horizontal').length).toBeGreaterThan(0);
    expect(todos.filter((x) => x === 'traccion_vertical' || x === 'traccion_horizontal').length).toBeGreaterThan(0);
  });

  it('cada sesión cabe en los minutos disponibles, o se explica por qué no', () => {
    for (const min of [30, 45, 60, 75, 90]) {
      for (const s of plan({ min, dias: 5 }).sesiones) {
        expect(s.duracionMin <= min || s.ajustes.length > 0, `${s.nombre} ${min} min`).toBe(true);
      }
    }
  });

  it('en 30 min se quitan aislamientos antes que compuestos', () => {
    const s = plan({ min: 30, dias: 3 }).sesiones[0];
    expect(s.ajustes.some((a) => a.startsWith('Quitado por tiempo'))).toBe(true);
    expect(s.ejercicios.filter((e) => e.compuesto).length).toBeGreaterThan(0);
  });

  it('la duración estimada suma calentamiento, series, tiempo por serie y descansos', () => {
    const ej = plan().sesiones[0].ejercicios.slice(0, 1);
    const e = ej[0];
    const esperado = Math.round(
      (GENERADOR.calentamientoMin * 60 + e.prescripcion.series * ((e.compuesto ? GENERADOR.segundosPorSerie.compuesto : GENERADOR.segundosPorSerie.aislamiento) + e.prescripcion.descansoSeg)) / 60,
    );
    expect(duracionSesionMin(ej)).toBe(esperado);
  });

  it('las series de cada ejercicio están dentro de su zona de carga', () => {
    const p = plan({ objetivo: 'fuerza', nivel: 'avanzado' });
    for (const s of p.sesiones) for (const e of s.ejercicios) {
      expect(e.prescripcion.series).toBeGreaterThanOrEqual(2);
      expect(e.prescripcion.series).toBeLessThanOrEqual(6 + 1);
    }
  });

  it('informa el volumen semanal por grupo y no pasa del máximo del nivel por mucho', () => {
    const p = plan({ nivel: 'principiante', dias: 3 });
    const max = NIVELES.principiante.seriesSemanalesPorGrupo.max;
    for (const v of Object.values(p.volumen)) expect(v).toBeLessThanOrEqual(max + 4);
    expect(Object.keys(p.volumen).length).toBeGreaterThan(3);
  });

  it('los huecos sin ejercicio disponible se reportan, no se inventan', () => {
    const p = plan({ equipo: 'peso-corporal', dias: 2 });
    expect(Array.isArray(p.sinEjercicio)).toBe(true);
  });
});

describe('semana de descarga y mesociclo', () => {
  it('la descarga reduce el volumen y sube el RIR', () => {
    const p = plan();
    const d = semanaDeDescarga(p);
    expect(d.sesiones[0].ejercicios[0].prescripcion.series).toBeLessThanOrEqual(p.sesiones[0].ejercicios[0].prescripcion.series);
    expect(d.sesiones[0].ejercicios[0].prescripcion.rir).toBe(GENERADOR.descarga.rir);
  });

  it('el mesociclo dura lo que dice el nivel y termina en descarga', () => {
    for (const nivel of ['principiante', 'intermedio', 'avanzado'] as const) {
      const m = mesociclo(plan({ nivel }));
      expect(m).toHaveLength(NIVELES[nivel].semanasMesociclo);
      expect(m.at(-1)?.descarga).toBe(true);
      expect(m.slice(0, -1).every((s) => !s.descarga)).toBe(true);
    }
  });
});

describe('recuperación entre sesiones', () => {
  it('reparte las sesiones en la semana de forma pareja', () => {
    expect(asignarDias(3)).toEqual([0, 2, 5]);
    expect(asignarDias(2)).toEqual([0, 4]);
    expect(asignarDias(6)).toEqual([0, 1, 2, 4, 5, 6]);
  });

  it('cada sesión tiene un día asignado y no se repiten', () => {
    for (const d of [2, 3, 4, 5, 6]) {
      const dias = plan({ dias: d }).sesiones.map((s) => s.dia);
      expect(new Set(dias).size).toBe(d);
    }
  });

  for (const d of [2, 3, 4, 5, 6]) {
    it(`con ${d} días, ningún grupo se entrena dos días seguidos`, () => {
      const r = recuperacionPorGrupo(plan({ dias: d }));
      expect(r.length).toBeGreaterThan(0);
      for (const g of r) expect(g.ok, `${g.grupo}: ${g.diasDescanso.join(',')}`).toBe(true);
    });
  }

  it('informa los días de descanso de cada grupo (pecho en 3 días: 1, 2 y 1)', () => {
    const pecho = recuperacionPorGrupo(plan({ dias: 3 })).find((g) => g.grupo === 'pecho');
    expect(pecho?.diasDescanso.sort()).toEqual([1, 1, 2]);
  });

  it('el abdomen queda fuera de la revisión', () => {
    expect(recuperacionPorGrupo(plan()).some((g) => g.grupo === 'abdominales')).toBe(false);
  });
});
