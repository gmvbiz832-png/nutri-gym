import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Boton, Opciones, Tarjeta, Titulo } from '../../componentes/ui';
import { Temporizador } from '../../componentes/Temporizador';
import { hoyISO } from '../../datos/db';
import { macrosPorPorcion, escalar, faltantes } from '../../dominio/recetas/recetas';
import type { Momento, Paso } from '../../dominio/tipos';
import { useAlimentos } from '../../estado/comidas';
import { alternarFavoritaReceta, registrarReceta, ponerEnPlan, useDespensa, useRecetaPorId } from '../../estado/recetas';
import { NOMBRE_MOMENTO } from './textos';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../datos/db';

export default function RecetaDetalle() {
  const { id = '' } = useParams();
  const navegar = useNavigate();
  const receta = useRecetaPorId(id);
  const alimentos = useAlimentos() ?? [];
  const [porciones, setPorciones] = useState<number | undefined>(undefined);
  const [momento, setMomento] = useState<Momento | undefined>(undefined);
  const [hecho, setHecho] = useState<string | null>(null);
  const despensa = useDespensa();
  const nombres = useLiveQuery(async () => Object.fromEntries((await db.alimentos.toArray()).map((a) => [a.id, a.nombre])), []) ?? {};
  if (receta === undefined) return null;
  if (receta === null) return <p>No se encontró la receta.</p>;

  const n = porciones ?? receta.porciones;
  const escalada = escalar(receta, n);
  const m = macrosPorPorcion(escalada, alimentos);
  const falta = faltantes(receta, despensa);
  const momentoElegido = momento ?? receta.momentos[0];

  return (
    <div className="space-y-4 pb-10">
      <button type="button" onClick={() => navegar(-1)} className="text-sm text-zinc-500">‹ Volver</button>
      <div className="flex items-start gap-3">
        <span className="text-5xl" aria-hidden>{receta.icono}</span>
        <div>
          <h1 className="text-2xl font-bold">{receta.nombre}</h1>
          <p className="text-sm text-zinc-500">
            {receta.minutos} min de preparación · {receta.dificultad === 'facil' ? 'fácil' : 'media'} · {receta.momentos.map((x) => NOMBRE_MOMENTO[x]).join(', ')}
          </p>
        </div>
      </div>

      <Tarjeta>
        <Titulo sub="Por porción, con los ingredientes de abajo">Macros</Titulo>
        <div className="grid grid-cols-4 gap-2 text-center">
          <Cifra nombre="kcal" v={Math.round(m.kcal)} />
          <Cifra nombre="Proteína" v={Math.round(m.proteinaG)} />
          <Cifra nombre="Carbs" v={Math.round(m.carbohidratoG)} />
          <Cifra nombre="Grasa" v={Math.round(m.grasaG)} />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-semibold">Porciones</span>
          <div className="flex items-center gap-2">
            <button type="button" className="h-12 w-12 rounded-2xl bg-zinc-200 text-xl font-bold dark:bg-zinc-800" onClick={() => setPorciones(Math.max(1, n - 1))} aria-label="Menos porciones">−</button>
            <span className="w-10 text-center text-xl font-bold tabular-nums">{n}</span>
            <button type="button" className="h-12 w-12 rounded-2xl bg-zinc-200 text-xl font-bold dark:bg-zinc-800" onClick={() => setPorciones(Math.min(8, n + 1))} aria-label="Más porciones">+</button>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub={falta.length ? `Te faltan ${falta.length} ingrediente${falta.length === 1 ? '' : 's'} en tu despensa` : 'Tienes todo en tu despensa'}>Ingredientes</Titulo>
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {escalada.ingredientes.map((i) => (
            <li key={i.alimentoId} className="flex items-center justify-between py-2">
              <span>
                {nombres[i.alimentoId] ?? i.alimentoId}
                {i.casero && <span className="block text-sm text-zinc-500">{i.casero}</span>}
              </span>
              <span className="font-mono tabular-nums text-zinc-600 dark:text-zinc-300">{i.gramos > 0 ? `${Math.round(i.gramos)} g` : ''}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">Sin cocinar aún: sal, pimienta y especias al gusto.</p>
      </Tarjeta>

      <Tarjeta>
        <Titulo>Utensilios</Titulo>
        <p>{receta.utensilios.join(' · ')}</p>
      </Tarjeta>

      <Tarjeta>
        <Titulo>Pasos</Titulo>
        <ol className="space-y-4">
          {receta.pasos.map((p: Paso, i) => {
            const texto = typeof p === 'string' ? p : p[0];
            const seg = typeof p === 'string' ? undefined : p[1];
            return (
              <li key={i} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-acento font-bold text-zinc-950">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-base">{texto}</p>
                  {seg && <Temporizador segundos={seg} />}
                </div>
              </li>
            );
          })}
        </ol>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub={receta.mealPrep ? `Se conserva ${receta.conservacionDias} días en el refrigerador. Sirve para preparar con anticipación.` : receta.conservacionDias > 0 ? `Se conserva ${receta.conservacionDias} día en el refrigerador.` : 'Mejor se come recién preparada.'}>
          Conservación
        </Titulo>
        {receta.sustituciones.length > 0 && (
          <p className="text-sm">
            <span className="font-semibold">Puedes cambiar: </span>
            {receta.sustituciones.map((s) => nombres[s] ?? s).join(', ')}
          </p>
        )}
      </Tarjeta>

      <Tarjeta>
        <Titulo>Lo preparé</Titulo>
        <div className="space-y-3">
          <Opciones
            columnas={3}
            valor={momentoElegido}
            onChange={setMomento}
            opciones={receta.momentos.map((x) => ({ valor: x, etiqueta: NOMBRE_MOMENTO[x] }))}
          />
          <Boton
            className="w-full"
            onClick={async () => {
              await registrarReceta(receta, hoyISO(), momentoElegido, n);
              setHecho('Registrado en tus comidas de hoy.');
            }}
          >
            Lo preparé: registrar {n} porción{n === 1 ? '' : 'es'}
          </Boton>
          {hecho && <p className="text-center text-sm text-acento-oscuro dark:text-acento">{hecho}</p>}
          <Boton variante="secundario" className="w-full" onClick={async () => { await ponerEnPlan(hoyISO(), momentoElegido, receta.id, n); setHecho('Agregada al plan de hoy.'); }}>
            Agregar al plan de hoy
          </Boton>
        </div>
      </Tarjeta>

      <div className="grid grid-cols-2 gap-2">
        <Boton variante="secundario" onClick={() => alternarFavoritaReceta(receta.id)}>{receta.favorita ? '★ Favorita' : '☆ Favorita'}</Boton>
        <Boton variante="secundario" onClick={() => db.recetas.update(receta.id, { oculta: true, actualizadoEn: Date.now() }).then(() => navegar('/comidas?ver=recetas'))}>
          Ocultar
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

