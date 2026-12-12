import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface Seccion {
  id: string;
  texto: string;
  contenido: () => ReactNode;
}

/** Pestañas dentro de una sección principal. La elegida queda en la dirección (?ver=…) para poder volver a ella. */
export function Secciones({ titulo, subtitulo, secciones }: { titulo: string; subtitulo?: ReactNode; secciones: Seccion[] }) {
  const [params, setParams] = useSearchParams();
  const activa = secciones.find((s) => s.id === params.get('ver')) ?? secciones[0];
  return (
    <div className="space-y-4">
      <header>
        {subtitulo && <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitulo}</p>}
        <h1 className="text-3xl font-bold">{titulo}</h1>
      </header>
      <nav className="sticky top-0 z-10 -mx-4 bg-zinc-50/95 px-4 py-2 backdrop-blur dark:bg-zinc-950/95">
        <ul className="flex gap-1 overflow-x-auto rounded-2xl bg-zinc-200 p-1 dark:bg-zinc-800" role="tablist">
          {secciones.map((s) => (
            <li key={s.id} className="flex-1">
              <button
                type="button"
                role="tab"
                aria-selected={s.id === activa.id}
                onClick={() => setParams(s.id === secciones[0].id ? {} : { ver: s.id }, { replace: true })}
                className={`h-10 w-full whitespace-nowrap rounded-xl px-2 text-[13px] font-semibold ${
                  s.id === activa.id ? 'bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-zinc-50' : 'text-zinc-500'
                }`}
              >
                {s.texto}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div key={activa.id}>{activa.contenido()}</div>
    </div>
  );
}
