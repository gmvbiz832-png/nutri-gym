import { useMemo, useState } from 'react';
import type { Ejercicio, Equipo, Patron } from '../dominio/tipos';
import { tieneEquipo } from '../dominio/entrenamiento/sustitucion';
import { NOMBRE_MUSCULO, NOMBRE_PATRON } from '../pantallas/entrenar/textos';
import { Interruptor } from './ui';

const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Buscador + filtros + lista de ejercicios. */
export function ListaEjercicios({
  ejercicios,
  equipo,
  onElegir,
  excluir = [],
}: {
  ejercicios: Ejercicio[];
  equipo?: Equipo[];
  onElegir: (e: Ejercicio) => void;
  excluir?: string[];
}) {
  const [texto, setTexto] = useState('');
  const [patron, setPatron] = useState<Patron | 'todos'>('todos');
  const [soloMiEquipo, setSoloMiEquipo] = useState(true);

  const lista = useMemo(() => {
    const q = normalizar(texto.trim());
    return ejercicios.filter(
      (e) =>
        !excluir.includes(e.id) &&
        (patron === 'todos' || e.patron === patron) &&
        (!soloMiEquipo || !equipo || tieneEquipo(e, equipo)) &&
        (!q ||
          normalizar(e.nombre).includes(q) ||
          e.principales.some((m) => normalizar(NOMBRE_MUSCULO[m]).includes(q))),
    );
  }, [ejercicios, texto, patron, soloMiEquipo, equipo, excluir]);

  return (
    <div className="space-y-3">
      <input
        className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
        placeholder="Buscar por nombre o músculo"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        type="search"
      />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(['todos', ...Object.keys(NOMBRE_PATRON)] as (Patron | 'todos')[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPatron(p)}
            className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${
              patron === p ? 'bg-acento text-zinc-950' : 'bg-zinc-200 dark:bg-zinc-800'
            }`}
          >
            {p === 'todos' ? 'Todos' : NOMBRE_PATRON[p]}
          </button>
        ))}
      </div>
      {equipo && (
        <Interruptor activo={soloMiEquipo} onChange={setSoloMiEquipo} texto="Solo con el equipo de hoy" />
      )}
      <p className="text-sm text-zinc-500">{lista.length} ejercicios</p>
      <ul className="divide-y divide-zinc-200 overflow-hidden rounded-3xl bg-white dark:divide-zinc-800 dark:bg-zinc-900">
        {lista.map((e) => {
          const disponible = !equipo || tieneEquipo(e, equipo);
          return (
            <li key={e.id}>
              <button type="button" onClick={() => onElegir(e)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left">
                <span className="flex-1">
                  <span className={`block font-semibold ${disponible ? '' : 'text-zinc-400'}`}>{e.nombre}</span>
                  <span className="block text-sm text-zinc-500">
                    {e.principales.map((m) => NOMBRE_MUSCULO[m]).join(', ')}
                    {!disponible && ' · sin equipo hoy'}
                  </span>
                </span>
                <span className="text-zinc-400" aria-hidden>
                  ›
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Pantalla completa para elegir un ejercicio. */
export function SelectorEjercicio(props: {
  ejercicios: Ejercicio[];
  equipo?: Equipo[];
  excluir?: string[];
  onElegir: (e: Ejercicio) => void;
  onCerrar: () => void;
  titulo?: string;
}) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{props.titulo ?? 'Agregar ejercicio'}</h2>
          <button type="button" onClick={props.onCerrar} className="h-12 rounded-2xl px-4 font-semibold text-acento-oscuro dark:text-acento">
            Cerrar
          </button>
        </div>
        <ListaEjercicios ejercicios={props.ejercicios} equipo={props.equipo} excluir={props.excluir} onElegir={props.onElegir} />
      </div>
    </div>
  );
}
