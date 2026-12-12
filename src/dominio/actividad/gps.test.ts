import { describe, expect, it } from 'vitest';
import { aceptarPunto, distanciaKm, distanciaRuta, formatearDuracion, formatearRitmo, reducirRuta, ritmoMinKm, rutaASvg, type Punto } from './gps';

describe('cardio con GPS', () => {
  it('mide la distancia entre dos puntos', () => {
    // 0.01° de latitud ≈ 1.11 km
    expect(distanciaKm([4.6, -74.08], [4.61, -74.08])).toBeCloseTo(1.112, 2);
  });

  it('suma la distancia de la ruta', () => {
    const ruta: Punto[] = [[4.6, -74.08], [4.605, -74.08], [4.61, -74.08]];
    expect(distanciaRuta(ruta)).toBeCloseTo(1.112, 2);
  });

  it('descarta lecturas imprecisas, ruido y saltos imposibles', () => {
    const a = { punto: [4.6, -74.08] as Punto, ms: 0 };
    expect(aceptarPunto(undefined, [4.6, -74.08], 0, 10)).toBe(true);
    expect(aceptarPunto(a, [4.6001, -74.08], 10_000, 60)).toBe(false); // impreciso
    expect(aceptarPunto(a, [4.60001, -74.08], 10_000, 5)).toBe(false); // 1 m: ruido
    expect(aceptarPunto(a, [4.6003, -74.08], 10_000, 5)).toBe(true); // 33 m en 10 s
    expect(aceptarPunto(a, [4.61, -74.08], 10_000, 5)).toBe(false); // 1 km en 10 s
  });

  it('calcula y muestra el ritmo', () => {
    expect(ritmoMinKm(5, 1500)).toBe(5);
    expect(ritmoMinKm(0, 100)).toBeUndefined();
    expect(formatearRitmo(5.5)).toBe('5:30');
    expect(formatearRitmo(undefined)).toBe('–');
    expect(formatearDuracion(3725)).toBe('1:02:05');
    expect(formatearDuracion(65)).toBe('01:05');
  });

  it('reduce la ruta y la dibuja', () => {
    const ruta: Punto[] = Array.from({ length: 1000 }, (_, i) => [4.6 + i * 1e-4, -74.08]);
    const r = reducirRuta(ruta, 100);
    expect(r).toHaveLength(100);
    expect(r[0]).toEqual(ruta[0]);
    expect(r[99]).toEqual(ruta[999]);
    expect(rutaASvg(r, 300, 200).split(' ')).toHaveLength(100);
    expect(rutaASvg([[4.6, -74.08]], 300, 200)).toBe('');
  });
});
