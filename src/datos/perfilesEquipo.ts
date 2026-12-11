import type { Equipo, PerfilEquipo } from '../dominio/tipos';

export const NOMBRES_EQUIPO: Record<Equipo, string> = {
  mancuernas: 'Mancuernas',
  kettlebell: 'Kettlebells',
  banco: 'Banco ajustable / plano',
  barra: 'Barra olímpica / EZ y discos',
  rack: 'Rack de sentadilla libre',
  smith: 'Máquina Smith',
  poleas: 'Poleas dobles ajustables',
  jalon_remo: 'Jalón al pecho / remo bajo',
  extension_curl_pierna: 'Extensión / curl de pierna',
  prensa: 'Prensa de piernas',
  press_maquina: 'Press de pecho inclinado / hombro (máquina)',
  barra_dominadas: 'Barra de dominadas',
  paralelas: 'Paralelas para fondos',
  bandas: 'Bandas elásticas',
  peso_corporal: 'Peso corporal',
  cardio: 'Cardio (caminadora, remo, bici, elíptica)',
};

const todo = Object.keys(NOMBRES_EQUIPO) as Equipo[];

/** Perfiles que vienen con la app. "Mi gimnasio" es el equipo visto en el video. */
export const PERFILES_EQUIPO_PREDEFINIDOS: Omit<PerfilEquipo, 'actualizadoEn'>[] = [
  {
    id: 'mi-gimnasio',
    nombre: 'Mi gimnasio',
    predefinido: true,
    equipo: [
      'mancuernas',
      'kettlebell',
      'banco',
      'barra',
      'smith',
      'poleas',
      'jalon_remo',
      'extension_curl_pierna',
      'press_maquina',
      'barra_dominadas',
      'bandas',
      'peso_corporal',
      'cardio',
    ],
  },
  { id: 'gimnasio-completo', nombre: 'Gimnasio completo', predefinido: true, equipo: todo },
  {
    id: 'gimnasio-basico',
    nombre: 'Gimnasio básico',
    predefinido: true,
    equipo: ['mancuernas', 'banco', 'barra', 'poleas', 'barra_dominadas', 'peso_corporal', 'cardio'],
  },
  {
    id: 'casa-mancuernas',
    nombre: 'Casa con mancuernas',
    predefinido: true,
    equipo: ['mancuernas', 'banco', 'peso_corporal'],
  },
  { id: 'bandas', nombre: 'Bandas elásticas', predefinido: true, equipo: ['bandas', 'peso_corporal'] },
  { id: 'peso-corporal', nombre: 'Solo peso corporal', predefinido: true, equipo: ['peso_corporal'] },
];
