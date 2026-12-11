import type { Alimento, CategoriaSuper } from '../../dominio/tipos';

/**
 * Lista básica de alimentos. Valores por 100 g, APROXIMADOS (de tablas de referencia tipo USDA).
 * Revisa la etiqueta de tu marca: puedes editar cualquier alimento.
 */
type Fila = [id: string, nombre: string, cat: CategoriaSuper, kcal: number, p: number, c: number, g: number, porcion: number];

// prettier-ignore
const FILAS: Fila[] = [
  ['pechuga-pollo', 'Pechuga de pollo cocida', 'proteinas', 165, 31, 0, 3.6, 150],
  ['muslo-pollo', 'Muslo de pollo sin piel, cocido', 'proteinas', 179, 24.5, 0, 8.5, 150],
  ['res-molida-magra', 'Carne de res molida magra, cocida', 'proteinas', 176, 26, 0, 7.5, 120],
  ['lomo-cerdo', 'Lomo de cerdo cocido', 'proteinas', 231, 27, 0, 13, 120],
  ['salmon', 'Salmón cocido', 'proteinas', 206, 22, 0, 12, 140],
  ['atun-agua', 'Atún en agua, escurrido', 'proteinas', 116, 25.5, 0, 0.8, 100],
  ['camaron', 'Camarón cocido', 'proteinas', 99, 24, 0.2, 0.3, 120],
  ['huevo', 'Huevo entero', 'proteinas', 143, 12.6, 0.7, 9.5, 50],
  ['clara-huevo', 'Clara de huevo', 'proteinas', 52, 10.9, 0.7, 0.2, 100],
  ['tofu-firme', 'Tofu firme', 'proteinas', 144, 17.3, 2.8, 8.7, 120],
  ['frijol-negro', 'Frijol negro cocido', 'granos', 132, 8.9, 23.7, 0.5, 150],
  ['lenteja', 'Lenteja cocida', 'granos', 116, 9, 20.1, 0.4, 150],
  ['garbanzo', 'Garbanzo cocido', 'granos', 164, 8.9, 27.4, 2.6, 150],
  ['arroz-blanco', 'Arroz blanco cocido', 'granos', 130, 2.7, 28, 0.3, 180],
  ['arroz-integral', 'Arroz integral cocido', 'granos', 123, 2.7, 25.6, 1, 180],
  ['pasta-cocida', 'Pasta cocida', 'granos', 158, 5.8, 30.9, 0.9, 180],
  ['avena', 'Avena en hojuelas (seca)', 'granos', 389, 16.9, 66.3, 6.9, 40],
  ['pan-integral', 'Pan integral', 'granos', 247, 13, 41, 3.4, 40],
  ['tortilla-maiz', 'Tortilla de maíz', 'granos', 218, 5.7, 44.6, 2.9, 30],
  ['tortilla-harina', 'Tortilla de harina', 'granos', 312, 8.3, 51.3, 8, 40],
  ['papa-cocida', 'Papa cocida', 'granos', 87, 1.9, 20.1, 0.1, 200],
  ['camote-cocido', 'Camote (boniato) cocido', 'granos', 90, 2, 20.7, 0.2, 150],
  ['leche-entera', 'Leche entera', 'lacteos', 61, 3.2, 4.8, 3.3, 240],
  ['leche-semidescremada', 'Leche semidescremada', 'lacteos', 50, 3.4, 5, 1.5, 240],
  ['yogur-griego', 'Yogur griego natural sin azúcar', 'lacteos', 59, 10.2, 3.6, 0.4, 170],
  ['queso-cottage', 'Queso cottage bajo en grasa', 'lacteos', 81, 11, 3.4, 2.3, 150],
  ['queso-panela', 'Queso panela', 'lacteos', 280, 17, 3, 22, 40],
  ['proteina-suero', 'Proteína en polvo (suero)', 'despensa', 375, 80, 7, 5, 30],
  ['platano', 'Plátano', 'frutas_verduras', 89, 1.1, 22.8, 0.3, 120],
  ['manzana', 'Manzana', 'frutas_verduras', 52, 0.3, 13.8, 0.2, 180],
  ['fresas', 'Fresas', 'frutas_verduras', 32, 0.7, 7.7, 0.3, 150],
  ['naranja', 'Naranja', 'frutas_verduras', 47, 0.9, 11.8, 0.1, 150],
  ['aguacate', 'Aguacate', 'frutas_verduras', 160, 2, 8.5, 14.7, 50],
  ['brocoli', 'Brócoli cocido', 'frutas_verduras', 35, 2.4, 7.2, 0.4, 100],
  ['espinaca', 'Espinaca cruda', 'frutas_verduras', 23, 2.9, 3.6, 0.4, 60],
  ['zanahoria', 'Zanahoria cruda', 'frutas_verduras', 41, 0.9, 9.6, 0.2, 80],
  ['jitomate', 'Jitomate (tomate)', 'frutas_verduras', 18, 0.9, 3.9, 0.2, 120],
  ['cebolla', 'Cebolla', 'frutas_verduras', 40, 1.1, 9.3, 0.1, 50],
  ['almendras', 'Almendras', 'despensa', 579, 21.2, 21.6, 49.9, 30],
  ['mantequilla-mani', 'Mantequilla de maní', 'despensa', 588, 25, 20, 50, 15],
  ['aceite-oliva', 'Aceite de oliva', 'despensa', 884, 0, 0, 100, 10],
  ['chocolate-70', 'Chocolate oscuro 70 %', 'despensa', 598, 7.8, 45.9, 42.6, 20],
];

export const ALIMENTOS_BASE: Alimento[] = FILAS.map(([id, nombre, categoria, kcal, proteinaG, carbohidratoG, grasaG, porcionG]) => ({
  id,
  actualizadoEn: 0,
  nombre,
  categoria,
  kcal,
  proteinaG,
  carbohidratoG,
  grasaG,
  porcionG,
}));
