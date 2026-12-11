import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect } from 'react';
import { db, ID_PERFIL } from '../datos/db';
import type { Perfil } from '../dominio/tipos';

/** undefined = cargando, null = todavía no hay perfil (mostrar onboarding). */
export function usePerfil(): Perfil | null | undefined {
  return useLiveQuery(async () => (await db.perfil.get(ID_PERFIL)) ?? null, []);
}

export async function guardarPerfil(perfil: Omit<Perfil, 'id' | 'actualizadoEn'>) {
  await db.perfil.put({ ...perfil, id: ID_PERFIL, actualizadoEn: Date.now() });
}

export async function actualizarPerfil(cambio: Partial<Perfil>) {
  await db.perfil.update(ID_PERFIL, { ...cambio, actualizadoEn: Date.now() });
}

/** Aplica el modo oscuro / claro según el perfil (por defecto, oscuro). */
export function useTema(tema: Perfil['tema'] | undefined) {
  useEffect(() => {
    const raiz = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => {
      const oscuro = tema === 'oscuro' || tema === undefined || (tema === 'sistema' && media.matches);
      raiz.classList.toggle('dark', oscuro);
    };
    aplicar();
    media.addEventListener('change', aplicar);
    return () => media.removeEventListener('change', aplicar);
  }, [tema]);
}
