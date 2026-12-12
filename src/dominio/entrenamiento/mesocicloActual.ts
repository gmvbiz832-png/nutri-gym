import { diasEntre } from '../nutricion/ajuste';

/** Semana del mesociclo en la que estás (la última es de descarga). Al terminar, empieza uno nuevo. */
export function semanaMesociclo(inicioISO: string, hoyISO: string, semanas: number) {
  const dias = Math.max(0, diasEntre(inicioISO, hoyISO));
  const ciclo = Math.floor(dias / (semanas * 7));
  const semana = Math.floor((dias % (semanas * 7)) / 7) + 1;
  return { semana, total: semanas, descarga: semana === semanas, ciclo: ciclo + 1 };
}
