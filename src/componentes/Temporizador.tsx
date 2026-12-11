import { useEffect, useState } from 'react';

/** Temporizador de un paso de receta: "Iniciar 10 min", cuenta regresiva y aviso al terminar. */
export function Temporizador({ segundos }: { segundos: number }) {
  const [fin, setFin] = useState<number | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (fin === null) return;
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, [fin]);
  const restante = fin === null ? segundos : Math.max(0, Math.round((fin - ahora) / 1000));
  const terminado = fin !== null && restante === 0;
  const mm = String(Math.floor(restante / 60)).padStart(2, '0');
  const ss = String(restante % 60).padStart(2, '0');
  return (
    <div className="mt-2 flex items-center gap-2">
      {fin === null ? (
        <button type="button" onClick={() => { setFin(Date.now() + segundos * 1000); setAhora(Date.now()); }} className="h-11 rounded-2xl bg-acento px-4 font-semibold text-zinc-950">
          Iniciar {Math.round(segundos / 60)} min
        </button>
      ) : (
        <>
          <span className={`font-mono text-2xl font-bold tabular-nums ${terminado ? 'text-acento-oscuro dark:text-acento' : ''}`}>
            {terminado ? '¡Listo!' : `${mm}:${ss}`}
          </span>
          <button type="button" onClick={() => setFin(null)} className="h-11 rounded-2xl bg-zinc-200 px-4 font-semibold dark:bg-zinc-800">
            Reiniciar
          </button>
        </>
      )}
    </div>
  );
}
