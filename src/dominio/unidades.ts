import { INCREMENTOS_EQUIPO, UNIDADES } from '../config/constantes';
import type { UnidadAltura, UnidadPeso } from './tipos';

export const kgALb = (kg: number) => kg / UNIDADES.kgPorLb;
export const lbAKg = (lb: number) => lb * UNIDADES.kgPorLb;
export const cmAPulgadas = (cm: number) => cm / UNIDADES.cmPorPulgada;
export const pulgadasACm = (pulgadas: number) => pulgadas * UNIDADES.cmPorPulgada;

/** Convierte un peso guardado (kg) a la unidad de pantalla. */
export const pesoParaMostrar = (kg: number, unidad: UnidadPeso) =>
  unidad === 'kg' ? kg : kgALb(kg);

/** Convierte un peso escrito por el usuario a kg para guardar. */
export const pesoAKg = (valor: number, unidad: UnidadPeso) =>
  unidad === 'kg' ? valor : lbAKg(valor);

export const redondear = (valor: number, decimales = 1) => {
  const f = 10 ** decimales;
  return Math.round(valor * f) / f;
};

/** Texto de peso listo para pantalla, por ejemplo "45 lb" o "20.5 kg". */
export const formatearPeso = (kg: number, unidad: UnidadPeso, decimales = 1) =>
  `${redondear(pesoParaMostrar(kg, unidad), decimales)} ${unidad}`;

/** cm → { pies, pulgadas } con pulgadas redondeadas. */
export const cmAPiesPulgadas = (cm: number) => {
  const total = Math.round(cmAPulgadas(cm));
  return { pies: Math.floor(total / 12), pulgadas: total % 12 };
};

export const piesPulgadasACm = (pies: number, pulgadas: number) =>
  pulgadasACm(pies * 12 + pulgadas);

export const formatearAltura = (cm: number, unidad: UnidadAltura) => {
  if (unidad === 'cm') return `${Math.round(cm)} cm`;
  const { pies, pulgadas } = cmAPiesPulgadas(cm);
  return `${pies}′ ${pulgadas}″`;
};

/**
 * Redondea un peso en kg al peso más cercano que existe para ese equipo,
 * en la unidad del usuario (por ejemplo, mancuernas de 5 en 5 lb). Devuelve kg.
 * `direccion` permite forzar hacia arriba (subir peso) o hacia abajo (bajar peso).
 */
export function redondearAIncremento(
  kg: number,
  tipoEquipo: keyof typeof INCREMENTOS_EQUIPO | string,
  unidad: UnidadPeso,
  direccion: 'cercano' | 'arriba' | 'abajo' = 'cercano',
): number {
  const inc = (INCREMENTOS_EQUIPO[tipoEquipo] ?? INCREMENTOS_EQUIPO.otro)[unidad];
  const valor = pesoParaMostrar(kg, unidad);
  const pasos = valor / inc;
  // Pequeña tolerancia para que 45.0000001 no suba a 50.
  const fn =
    direccion === 'arriba'
      ? (x: number) => Math.ceil(x - 1e-9)
      : direccion === 'abajo'
        ? (x: number) => Math.floor(x + 1e-9)
        : Math.round;
  return pesoAKg(fn(pasos) * inc, unidad);
}
