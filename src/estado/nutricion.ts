import { useLiveQuery } from 'dexie-react-hooks';
import { AJUSTE_CALORIAS } from '../config/constantes';
import { db, hoyISO } from '../datos/db';
import type { Perfil } from '../dominio/tipos';
import { actualizarPerfil } from './perfil';

/** Aplica un cambio de calorías (en % de la meta) y marca la revisión de hoy. */
export async function aplicarAjusteCalorias(perfil: Perfil, pct: number, hoy = hoyISO()) {
  const nuevo = Math.min(AJUSTE_CALORIAS.acumuladoMaxPct, Math.max(AJUSTE_CALORIAS.acumuladoMinPct, (perfil.ajusteCaloriasPct ?? 0) + pct));
  await actualizarPerfil({ ajusteCaloriasPct: nuevo, ultimoAjusteISO: hoy });
}

/** Mantiene las calorías y pospone la próxima revisión dos semanas. */
export async function posponerAjuste(hoy = hoyISO()) {
  await actualizarPerfil({ ultimoAjusteISO: hoy });
}

/** Mediciones de peso y cintura, con sus fechas. */
export function useMedicionesSalud() {
  return useLiveQuery(async () => {
    const [mediciones, registros, alimentos, series, ejercicios, entrenamientos] = await Promise.all([
      db.mediciones.toArray(),
      db.registrosComida.toArray(),
      db.alimentos.toArray(),
      db.series.toArray(),
      db.ejercicios.toArray(),
      db.entrenamientos.toArray(),
    ]);
    return { mediciones, registros, alimentos, series, ejercicios, entrenamientos };
  }, []);
}
