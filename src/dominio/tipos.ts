/**
 * Modelo de datos. Todo se guarda en kg y cm; la interfaz convierte a lb / pies si el perfil lo pide.
 * Cada registro tiene `id` (texto único) y `actualizadoEn` para poder sincronizar más adelante.
 */

export type Sexo = 'hombre' | 'mujer';
export type NivelActividad = 'sedentario' | 'ligero' | 'moderado' | 'alto';
export type Objetivo =
  | 'fuerza'
  | 'hipertrofia'
  | 'perdida_grasa'
  | 'recomposicion'
  | 'resistencia'
  | 'salud';
export type Nivel = 'principiante' | 'intermedio' | 'avanzado';
export type UnidadPeso = 'kg' | 'lb';
export type UnidadAltura = 'cm' | 'pie';
export type Tema = 'sistema' | 'oscuro' | 'claro';

export type Equipo =
  | 'mancuernas'
  | 'kettlebell'
  | 'banco'
  | 'barra'
  | 'rack'
  | 'smith'
  | 'poleas'
  | 'jalon_remo'
  | 'extension_curl_pierna'
  | 'prensa'
  | 'press_maquina'
  | 'barra_dominadas'
  | 'paralelas'
  | 'bandas'
  | 'peso_corporal'
  | 'cardio';

export interface Base {
  id: string;
  actualizadoEn: number;
}

export interface PerfilEquipo extends Base {
  nombre: string;
  equipo: Equipo[];
  predefinido?: boolean;
}

export interface Marca {
  ejercicio: string; // id del ejercicio
  pesoKg: number;
  reps: number;
}

export interface Perfil extends Base {
  sexo: Sexo;
  edad: number;
  alturaCm: number;
  pesoKg: number;
  actividad: NivelActividad;
  objetivo: Objetivo;
  nivel: Nivel;
  diasPorSemana: number;
  minutosPorSesion: number;
  perfilesEquipo: string[]; // ids de PerfilEquipo disponibles
  perfilEquipoPrincipal: string;
  horaEntreno: 'manana' | 'tarde' | 'noche';
  unidadPeso: UnidadPeso;
  unidadAltura: UnidadAltura;
  tema: Tema;
  cicladoCarbohidratos: boolean;
  marcas: Marca[];
}

export interface MedicionCorporal extends Base {
  fecha: string; // YYYY-MM-DD
  pesoKg?: number;
  cinturaCm?: number;
}
