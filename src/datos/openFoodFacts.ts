import type { Alimento, CategoriaSuper } from '../dominio/tipos';

/**
 * Open Food Facts: base de datos abierta de productos con código de barras. No necesita cuenta ni clave,
 * pero sí internet. Lo que eliges se guarda en tu base local y queda disponible sin conexión.
 */
const BASE = 'https://world.openfoodfacts.org';
const CAMPOS = 'code,product_name,product_name_es,brands,nutriments,categories_tags,serving_quantity';

export interface ProductoOFF {
  code?: string;
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  categories_tags?: string[];
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
}

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
};

function categoria(tags: string[] = []): CategoriaSuper {
  const t = tags.join(' ');
  if (/dairies|milks|cheeses|yogurts/.test(t)) return 'lacteos';
  if (/meats|fishes|eggs|poultry|seafood|legumes/.test(t)) return 'proteinas';
  if (/fruits|vegetables/.test(t)) return 'frutas_verduras';
  if (/cereals|breads|pastas|rices/.test(t)) return 'granos';
  return 'despensa';
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Convierte un producto de Open Food Facts en un alimento de la app (por 100 g). Null si le faltan datos. */
export function aAlimento(p: ProductoOFF): Omit<Alimento, 'actualizadoEn'> | null {
  const n = p.nutriments ?? {};
  const kcal = num(n['energy-kcal_100g']) ?? (num(n['energy_100g']) !== undefined ? num(n['energy_100g'])! / 4.184 : undefined);
  const proteina = num(n['proteins_100g']);
  const carbos = num(n['carbohydrates_100g']);
  const grasa = num(n['fat_100g']);
  const nombre = (p.product_name_es || p.product_name || '').trim();
  if (!p.code || !nombre || kcal === undefined || proteina === undefined || carbos === undefined || grasa === undefined) return null;
  const marca = p.brands?.split(',')[0]?.trim();
  const porcion = num(p.serving_quantity);
  return {
    id: `off-${p.code}`,
    nombre: marca && !nombre.toLowerCase().includes(marca.toLowerCase()) ? `${nombre} (${marca})` : nombre,
    categoria: categoria(p.categories_tags),
    kcal: Math.round(kcal),
    proteinaG: r1(proteina),
    carbohidratoG: r1(carbos),
    grasaG: r1(grasa),
    porcionG: porcion && porcion > 0 ? Math.round(porcion) : 100,
  };
}

export const codigoValido = (codigo: string) => /^\d{8,14}$/.test(codigo.trim());

export async function buscarPorCodigo(codigo: string): Promise<Omit<Alimento, 'actualizadoEn'> | null> {
  const r = await fetch(`${BASE}/api/v2/product/${encodeURIComponent(codigo.trim())}.json?fields=${CAMPOS}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Open Food Facts respondió ${r.status}`);
  const j = (await r.json()) as { status?: number; product?: ProductoOFF };
  return j.status === 1 && j.product ? aAlimento({ code: codigo.trim(), ...j.product }) : null;
}

export async function buscarPorNombre(texto: string): Promise<Omit<Alimento, 'actualizadoEn'>[]> {
  const q = new URLSearchParams({ search_terms: texto, search_simple: '1', action: 'process', json: '1', page_size: '20', fields: CAMPOS });
  const r = await fetch(`${BASE}/cgi/search.pl?${q}`);
  if (!r.ok) throw new Error(`Open Food Facts respondió ${r.status}`);
  const j = (await r.json()) as { products?: ProductoOFF[] };
  return (j.products ?? []).map(aAlimento).filter((a): a is Omit<Alimento, 'actualizadoEn'> => a !== null);
}
