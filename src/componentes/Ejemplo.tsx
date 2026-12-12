import { ejemploDe, videoDe } from '../datos/semillas/ejemplos';
import { prescripcionBase } from '../dominio/entrenamiento/generador';
import type { Ejercicio, Perfil } from '../dominio/tipos';

/** Ejemplo del ejercicio: pasos, error común, una serie de ejemplo para tu objetivo y un enlace a video. */
export function Ejemplo({ ejercicio, perfil, compacto }: { ejercicio: Ejercicio; perfil: Perfil; compacto?: boolean }) {
  const ej = ejemploDe(ejercicio);
  const p = prescripcionBase(perfil.objetivo, perfil.nivel, ejercicio.compuesto);
  const esCore = ejercicio.patron === 'core' && /plancha|granjero/.test(ejercicio.id);
  return (
    <div className={compacto ? 'space-y-2 text-sm' : 'space-y-3'}>
      <ol className="list-decimal space-y-1 pl-5">
        {ej.pasos.map((paso) => (
          <li key={paso}>{paso}</li>
        ))}
      </ol>
      <p className="rounded-2xl bg-orange-500/10 p-3 text-sm">
        <strong>Evita:</strong> {ej.error}
      </p>
      <p className="rounded-2xl bg-acento/15 p-3 text-sm">
        <strong>Ejemplo para ti:</strong>{' '}
        {esCore
          ? `${p.series} series de 30–45 segundos, descansando ${Math.round(p.descansoSeg / 60 * 10) / 10} min.`
          : `${p.series} series de ${p.repsMin}–${p.repsMax} repeticiones, dejando ${p.rir} en reserva y descansando ${Math.round(p.descansoSeg / 60 * 10) / 10} min.`}
      </p>
      {ej.general && <p className="text-xs text-zinc-500">Ejemplo general del patrón, porque este ejercicio lo creaste tú.</p>}
      <a href={videoDe(ejercicio.nombre)} target="_blank" rel="noreferrer" className="inline-block text-sm font-semibold text-acento-oscuro dark:text-acento">
        Ver videos de ejemplo ↗
      </a>
    </div>
  );
}
