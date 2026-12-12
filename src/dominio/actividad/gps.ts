/** Cálculos del cardio con GPS. Puntos como [latitud, longitud] en grados. */
export type Punto = [number, number];

const RADIO_TIERRA_KM = 6371;
const rad = (g: number) => (g * Math.PI) / 180;

/** Distancia en km entre dos puntos (fórmula del haversine). */
export function distanciaKm(a: Punto, b: Punto): number {
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
}

export function distanciaRuta(ruta: Punto[]): number {
  let total = 0;
  for (let i = 1; i < ruta.length; i++) total += distanciaKm(ruta[i - 1], ruta[i]);
  return total;
}

/**
 * ¿Se agrega este punto nuevo? Se descartan lecturas imprecisas y saltos mínimos (ruido del GPS parado)
 * o imposibles (más de 50 km/h a pie o en bici de paseo).
 */
export function aceptarPunto(anterior: { punto: Punto; ms: number } | undefined, punto: Punto, ms: number, precisionM: number): boolean {
  if (precisionM > 35) return false;
  if (!anterior) return true;
  const km = distanciaKm(anterior.punto, punto);
  if (km * 1000 < Math.max(5, precisionM / 2)) return false;
  const horas = (ms - anterior.ms) / 3_600_000;
  return horas <= 0 ? false : km / horas <= 50;
}

/** Ritmo en minutos por km, o undefined si aún no hay distancia. */
export function ritmoMinKm(km: number, segundos: number): number | undefined {
  return km >= 0.05 ? segundos / 60 / km : undefined;
}

export function formatearRitmo(minKm: number | undefined): string {
  if (minKm === undefined || !Number.isFinite(minKm)) return '–';
  const m = Math.floor(minKm);
  const s = Math.round((minKm - m) * 60);
  return s === 60 ? `${m + 1}:00` : `${m}:${String(s).padStart(2, '0')}`;
}

export function formatearDuracion(segundos: number): string {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = Math.floor(segundos % 60);
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Reduce la ruta a como mucho `maximo` puntos para guardarla sin ocupar mucho. */
export function reducirRuta(ruta: Punto[], maximo = 300): Punto[] {
  if (ruta.length <= maximo) return ruta;
  const paso = (ruta.length - 1) / (maximo - 1);
  return Array.from({ length: maximo }, (_, i) => ruta[Math.round(i * paso)]);
}

/** Convierte la ruta en puntos de un SVG de `ancho` × `alto`, manteniendo la proporción. */
export function rutaASvg(ruta: Punto[], ancho: number, alto: number, margen = 8): string {
  if (ruta.length < 2) return '';
  const latMedia = rad(ruta.reduce((s, p) => s + p[0], 0) / ruta.length);
  const xs = ruta.map((p) => p[1] * Math.cos(latMedia));
  const ys = ruta.map((p) => p[0]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const escala = Math.min((ancho - 2 * margen) / (maxX - minX || 1e-9), (alto - 2 * margen) / (maxY - minY || 1e-9));
  const dx = (ancho - (maxX - minX) * escala) / 2;
  const dy = (alto - (maxY - minY) * escala) / 2;
  return xs.map((x, i) => `${(dx + (x - minX) * escala).toFixed(1)},${(alto - dy - (ys[i] - minY) * escala).toFixed(1)}`).join(' ');
}
