import { describe, expect, it } from 'vitest';
import { aAlimento, codigoValido } from './openFoodFacts';

describe('Open Food Facts', () => {
  it('convierte un producto en alimento por 100 g', () => {
    const a = aAlimento({
      code: '7702001000000',
      product_name: 'Avena en hojuelas',
      brands: 'Quaker, PepsiCo',
      categories_tags: ['en:cereals-and-their-products'],
      serving_quantity: '40',
      nutriments: { 'energy-kcal_100g': 375.4, proteins_100g: 13.33, carbohydrates_100g: 62, fat_100g: '7.1' },
    });
    expect(a).toEqual({ id: 'off-7702001000000', nombre: 'Avena en hojuelas (Quaker)', categoria: 'granos', kcal: 375, proteinaG: 13.3, carbohidratoG: 62, grasaG: 7.1, porcionG: 40 });
  });

  it('usa kJ si no hay kcal y descarta productos incompletos', () => {
    expect(aAlimento({ code: '12345678', product_name: 'X', nutriments: { energy_100g: 418.4, proteins_100g: 1, carbohydrates_100g: 1, fat_100g: 1 } })?.kcal).toBe(100);
    expect(aAlimento({ code: '12345678', product_name: 'X', nutriments: { proteins_100g: 1 } })).toBeNull();
    expect(aAlimento({ code: '12345678', nutriments: {} })).toBeNull();
  });

  it('valida códigos de barras', () => {
    expect(codigoValido('7702001000000')).toBe(true);
    expect(codigoValido('12ab')).toBe(false);
  });
});
