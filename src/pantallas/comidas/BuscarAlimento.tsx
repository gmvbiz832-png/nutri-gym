import { useState } from 'react';
import { Boton, Etiqueta, Numero, Opciones } from '../../componentes/ui';
import type { Alimento, Momento } from '../../dominio/tipos';
import { macrosDe } from '../../dominio/nutricion/diario';
import { alternarFavorito, agregarComida, useAlimentos, useRecientes } from '../../estado/comidas';
import { NOMBRE_MOMENTO } from './textos';
import { CrearAlimento } from './CrearAlimento';
import { BuscarEnInternet } from './BuscarEnInternet';

type Vista = 'recientes' | 'favoritos' | 'todos';

const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Hoja para elegir un alimento, poner los gramos y guardarlo en el momento del día. */
export function BuscarAlimento({ fecha, momento, onCerrar }: { fecha: string; momento: Momento; onCerrar: () => void }) {
  const alimentos = useAlimentos() ?? [];
  const recientes = useRecientes(10) ?? [];
  const [vista, setVista] = useState<Vista>('recientes');
  const [texto, setTexto] = useState('');
  const [elegido, setElegido] = useState<Alimento | null>(null);
  const [creando, setCreando] = useState(false);

  if (creando) return <CrearAlimento onListo={(id) => { setCreando(false); const a = alimentos.find((x) => x.id === id); if (a) setElegido(a); }} onCancelar={() => setCreando(false)} />;

  if (elegido) return <PonerGramos alimento={elegido} fecha={fecha} momento={momento} onListo={onCerrar} onVolver={() => setElegido(null)} />;

  const q = normalizar(texto.trim());
  // Al escribir, la búsqueda cubre todos los alimentos; sin texto, se muestra la pestaña elegida.
  const porVista =
    q ? alimentos : vista === 'recientes'
      ? recientes.map((id) => alimentos.find((a) => a.id === id)).filter((a): a is Alimento => !!a)
      : vista === 'favoritos'
        ? alimentos.filter((a) => a.favorito)
        : alimentos;
  const lista = porVista.filter((a) => !q || normalizar(a.nombre).includes(q));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{NOMBRE_MOMENTO[momento]}</h2>
          <button type="button" onClick={onCerrar} className="h-12 rounded-2xl px-4 font-semibold text-acento-oscuro dark:text-acento">Cerrar</button>
        </div>
        <input
          type="search"
          placeholder="Buscar alimento"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="mb-3 h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
        />
        <Opciones
          columnas={3}
          valor={vista}
          onChange={setVista}
          opciones={[
            { valor: 'recientes', etiqueta: 'Recientes' },
            { valor: 'favoritos', etiqueta: 'Favoritos' },
            { valor: 'todos', etiqueta: 'Todos' },
          ]}
        />
        <ul className="mt-3 divide-y divide-zinc-200 overflow-hidden rounded-3xl bg-white dark:divide-zinc-800 dark:bg-zinc-900">
          {lista.map((a) => (
            <li key={a.id} className="flex items-center">
              <button type="button" onClick={() => setElegido(a)} className="flex min-h-16 flex-1 flex-col px-4 py-3 text-left">
                <span className="font-semibold">{a.nombre}</span>
                <span className="text-sm text-zinc-500">
                  {Math.round(a.kcal)} kcal / 100 g · P {a.proteinaG} · C {a.carbohidratoG} · G {a.grasaG}
                  {a.propio && ' · propio'}
                </span>
              </button>
              <button
                type="button"
                aria-label={a.favorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                onClick={() => alternarFavorito(a.id)}
                className="h-14 w-14 shrink-0 text-2xl text-acento-oscuro dark:text-acento"
              >
                {a.favorito ? '★' : '☆'}
              </button>
            </li>
          ))}
          {lista.length === 0 && <li className="px-4 py-6 text-zinc-500">Nada que mostrar. Prueba otra búsqueda.</li>}
        </ul>
        <BuscarEnInternet texto={texto} onElegir={setElegido} />
        <div className="mt-4">
          <Boton variante="secundario" className="w-full" onClick={() => setCreando(true)}>+ Crear alimento propio</Boton>
        </div>
      </div>
    </div>
  );
}

function PonerGramos({ alimento, fecha, momento, onListo, onVolver }: { alimento: Alimento; fecha: string; momento: Momento; onListo: () => void; onVolver: () => void }) {
  const [gramos, setGramos] = useState<number | undefined>(alimento.porcionG);
  const m = macrosDe(alimento, gramos ?? 0);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-lg space-y-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
        <button type="button" onClick={onVolver} className="text-sm text-zinc-500">‹ Buscar otro</button>
        <h2 className="text-2xl font-bold">{alimento.nombre}</h2>
        <Etiqueta texto={`Cantidad (porción habitual: ${alimento.porcionG} g)`}>
          <Numero valor={gramos} onChange={setGramos} sufijo="g" decimales={0} ariaLabel="Gramos" />
        </Etiqueta>
        <div className="grid grid-cols-4 gap-2 text-center">
          <Cifra nombre="kcal" v={Math.round(m.kcal)} />
          <Cifra nombre="Proteína" v={Math.round(m.proteinaG)} />
          <Cifra nombre="Carbs" v={Math.round(m.carbohidratoG)} />
          <Cifra nombre="Grasa" v={Math.round(m.grasaG)} />
        </div>
        <Boton className="w-full" disabled={!gramos} onClick={async () => { await agregarComida(fecha, momento, alimento.id, gramos!); onListo(); }}>
          Agregar a {NOMBRE_MOMENTO[momento].toLowerCase()}
        </Boton>
      </div>
    </div>
  );
}

function Cifra({ nombre, v }: { nombre: string; v: number }) {
  return (
    <div className="rounded-2xl bg-zinc-100 py-3 dark:bg-zinc-800">
      <p className="text-xl font-bold">{v}</p>
      <p className="text-xs text-zinc-500">{nombre}</p>
    </div>
  );
}

