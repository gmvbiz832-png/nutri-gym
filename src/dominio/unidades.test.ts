import { describe, expect, it } from 'vitest';
import {
  cmAPiesPulgadas,
  formatearAltura,
  formatearPeso,
  kgALb,
  lbAKg,
  piesPulgadasACm,
  redondearAIncremento,
} from './unidades';

describe('conversión de unidades', () => {
  it('kg ↔ lb ida y vuelta', () => {
    expect(kgALb(1)).toBeCloseTo(2.20462, 4);
    expect(lbAKg(kgALb(73.4))).toBeCloseTo(73.4, 10);
  });

  it('formatea pesos en la unidad pedida', () => {
    expect(formatearPeso(lbAKg(45), 'lb')).toBe('45 lb');
    expect(formatearPeso(20.5, 'kg')).toBe('20.5 kg');
  });

  it('cm ↔ pies y pulgadas', () => {
    expect(cmAPiesPulgadas(180)).toEqual({ pies: 5, pulgadas: 11 });
    expect(piesPulgadasACm(5, 11)).toBeCloseTo(180.34, 2);
    expect(formatearAltura(180, 'pie')).toBe('5′ 11″');
    expect(formatearAltura(180.4, 'cm')).toBe('180 cm');
  });
});

describe('redondeo al peso real del equipo', () => {
  it('mancuernas en lb van de 5 en 5: 42 lb → 40 lb (cercano) y 45 lb (arriba)', () => {
    expect(kgALb(redondearAIncremento(lbAKg(42), 'mancuernas', 'lb'))).toBeCloseTo(40, 6);
    expect(kgALb(redondearAIncremento(lbAKg(42), 'mancuernas', 'lb', 'arriba'))).toBeCloseTo(45, 6);
  });

  it('un peso exacto no cambia al redondear hacia arriba', () => {
    expect(kgALb(redondearAIncremento(lbAKg(45), 'mancuernas', 'lb', 'arriba'))).toBeCloseTo(45, 6);
  });

  it('en kg usa el incremento en kg', () => {
    expect(redondearAIncremento(23.6, 'mancuernas', 'kg')).toBe(24);
    expect(redondearAIncremento(23.6, 'barra', 'kg', 'abajo')).toBe(22.5);
  });

  it('equipo desconocido usa el incremento genérico', () => {
    expect(redondearAIncremento(10.4, 'algo', 'kg')).toBe(10);
  });
});
