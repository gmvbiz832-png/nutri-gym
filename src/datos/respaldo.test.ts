import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { BaseDatos } from './db';
import { exportarDatos, importarDatos } from './respaldo';
import type { Perfil } from '../dominio/tipos';
import { EJERCICIOS_BASE } from './semillas/ejercicios';
import { ALIMENTOS_BASE } from './semillas/alimentos';

const perfil: Perfil = {
  id: 'yo', actualizadoEn: 1, sexo: 'hombre', edad: 30, alturaCm: 178, pesoKg: 82, actividad: 'ligero',
  objetivo: 'perdida_grasa', nivel: 'intermedio', diasPorSemana: 4, minutosPorSesion: 60,
  perfilesEquipo: ['mi-gimnasio'], perfilEquipoPrincipal: 'mi-gimnasio', horaEntreno: 'manana',
  unidadPeso: 'lb', unidadAltura: 'pie', tema: 'oscuro', cicladoCarbohidratos: false,
  marcas: [{ ejercicio: 'press-banca', pesoKg: 80, reps: 5 }],
};

const bases: BaseDatos[] = [];
const nueva = async () => {
  const b = new BaseDatos(`prueba-${Math.random()}`);
  await b.open();
  bases.push(b);
  return b;
};
afterEach(async () => {
  for (const b of bases.splice(0)) await b.delete();
});

describe('respaldo JSON', () => {
  it('una base nueva trae los perfiles de equipo y los ejercicios base', async () => {
    const b = await nueva();
    expect(await b.perfilesEquipo.get('mi-gimnasio')).toBeTruthy();
    expect(await b.ejercicios.count()).toBe(EJERCICIOS_BASE.length);
    expect(await b.alimentos.count()).toBe(ALIMENTOS_BASE.length);
  });

  it('incluye entrenamientos y series en el respaldo', async () => {
    const origen = await nueva();
    await origen.entrenamientos.add({ id: 'e1', actualizadoEn: 1, fecha: '2026-12-11', inicio: 1, perfilEquipoId: 'mi-gimnasio', origen: 'libre', ejercicios: ['press-banca-smith'] });
    await origen.series.add({ id: 's1', actualizadoEn: 1, entrenamientoId: 'e1', ejercicioId: 'press-banca-smith', fecha: '2026-12-11', orden: 0, pesoKg: 60, reps: 8, rir: 2 });
    const respaldo = JSON.parse(JSON.stringify(await exportarDatos(origen)));
    const destino = await nueva();
    expect((await importarDatos(respaldo, destino)).ok).toBe(true);
    expect(await destino.series.get('s1')).toMatchObject({ pesoKg: 60, reps: 8, rir: 2 });
  });

  it('incluye sesiones guiadas, bienestar y cardio con GPS', async () => {
    const origen = await nueva();
    await origen.guiados.add({ id: 'g1', actualizadoEn: 1, fecha: '2026-12-12', rutinaId: 'core-express', segundos: 600, planId: 'base-casa-4' });
    await origen.bienestar.add({ id: 'b1', actualizadoEn: 1, fecha: '2026-12-12', horasSueno: 7.5, calidadSueno: 4, fcReposo: 58, pasos: 9000 });
    await origen.cardio.add({ id: 'c1', actualizadoEn: 1, fecha: '2026-12-12', tipo: 'carrera', minutos: 30, intensidad: 'moderada', distanciaKm: 5.1, ruta: [[4.6, -74.08], [4.61, -74.08]] });
    const respaldo = JSON.parse(JSON.stringify(await exportarDatos(origen)));
    const destino = await nueva();
    expect((await importarDatos(respaldo, destino)).ok).toBe(true);
    expect(await destino.guiados.get('g1')).toMatchObject({ planId: 'base-casa-4' });
    expect(await destino.bienestar.get('b1')).toMatchObject({ fcReposo: 58 });
    expect(await destino.cardio.get('c1')).toMatchObject({ distanciaKm: 5.1 });
  });

  it('importa un respaldo de la versión 1 sin perder la biblioteca de ejercicios', async () => {
    const b = await nueva();
    const v1 = { app: 'nutri-gym', version: 1, exportadoEn: '', datos: { perfil: [perfil], perfilesEquipo: [], mediciones: [] } };
    expect((await importarDatos(v1, b)).ok).toBe(true);
    expect(await b.ejercicios.count()).toBe(EJERCICIOS_BASE.length);
  });

  it('exportar e importar devuelve los mismos datos', async () => {
    const origen = await nueva();
    await origen.perfil.add(perfil);
    await origen.mediciones.add({ id: 'm1', actualizadoEn: 1, fecha: '2026-12-11', pesoKg: 82, cinturaCm: 90 });
    const respaldo = JSON.parse(JSON.stringify(await exportarDatos(origen)));

    const destino = await nueva();
    const r = await importarDatos(respaldo, destino);
    expect(r.ok).toBe(true);
    expect(await destino.perfil.get('yo')).toEqual(perfil);
    expect(await destino.mediciones.count()).toBe(1);
  });

  it('rechaza un archivo inválido sin borrar los datos actuales', async () => {
    const b = await nueva();
    await b.perfil.add(perfil);
    const r = await importarDatos({ app: 'otra cosa' }, b);
    expect(r.ok).toBe(false);
    expect(await b.perfil.count()).toBe(1);
  });

  it('rechaza un respaldo de una versión más nueva', async () => {
    const b = await nueva();
    const respaldo = { ...(await exportarDatos(b)), version: 99 };
    expect((await importarDatos(respaldo, b)).ok).toBe(false);
  });
});
