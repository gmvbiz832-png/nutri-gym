import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tarjeta, Titulo } from '../../componentes/ui';
import { hoyISO } from '../../datos/db';
import { semanaDe } from '../../dominio/fechas';
import { listaCompras, ORDEN_CATEGORIA } from '../../dominio/recetas/recetas';
import { CATEGORIA_NOMBRE, useAlimentos } from '../../estado/comidas';
import { alternarDespensa, useDespensa, usePlan, useRecetas } from '../../estado/recetas';

const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const claveMarcadas = (semana: string) => `nutri-gym-compras-${semana}`;

function leerMarcadas(semana: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(claveMarcadas(semana)) ?? '[]') as string[];
  } catch {
    return [];
  }
}

export default function Compras() {
  const navegar = useNavigate();
  const dias = semanaDe(hoyISO());
  const plan = usePlan(dias[0], dias[6]) ?? [];
  const recetas = useRecetas() ?? [];
  const alimentos = useAlimentos() ?? [];
  const despensa = useDespensa();
  const [marcadas, setMarcadas] = useState<string[]>(() => leerMarcadas(dias[0]));
  const [filtro, setFiltro] = useState('');

  const planes = plan.flatMap((e) => {
    const receta = recetas.find((r) => r.id === e.recetaId);
    return receta ? [{ receta, porciones: e.porciones }] : [];
  });
  const lineas = listaCompras(planes, alimentos, despensa);

  function alternarMarcada(id: string) {
    const nuevas = marcadas.includes(id) ? marcadas.filter((x) => x !== id) : [...marcadas, id];
    setMarcadas(nuevas);
    try {
      localStorage.setItem(claveMarcadas(dias[0]), JSON.stringify(nuevas));
    } catch {
      // Sin almacenamiento disponible, la marca solo dura mientras la pantalla está abierta.
    }
  }

  const q = normalizar(filtro.trim());
  const despensaVisible = alimentos.filter((a) => !a.oculto && (!q || normalizar(a.nombre).includes(q)));

  return (
    <div className="space-y-4 pb-8">
      <button type="button" onClick={() => navegar('/comidas')} className="text-sm text-zinc-500">‹ Comidas</button>
      <h1 className="text-3xl font-bold">Compras</h1>

      <Titulo sub={planes.length ? 'Lo que falta para las recetas del plan de esta semana' : undefined}>Lista de la semana</Titulo>
      {planes.length === 0 && <p className="text-zinc-500">Tu plan de esta semana está vacío. Agrega recetas en el plan.</p>}
      {planes.length > 0 && lineas.length === 0 && <p className="text-zinc-500">Tienes todo en tu despensa para el plan de esta semana.</p>}
      {ORDEN_CATEGORIA.map((cat) => {
        const items = lineas.filter((l) => l.categoria === cat);
        if (items.length === 0) return null;
        return (
          <Tarjeta key={cat}>
            <h3 className="font-bold">{CATEGORIA_NOMBRE[cat]}</h3>
            <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
              {items.map((l) => {
                const hecho = marcadas.includes(l.alimentoId);
                return (
                  <li key={l.alimentoId}>
                    <label className="flex items-center justify-between gap-3 py-3">
                      <span className="flex items-center gap-3">
                        <input type="checkbox" className="size-6 accent-lime-600" checked={hecho} onChange={() => alternarMarcada(l.alimentoId)} />
                        <span className={hecho ? 'text-zinc-400 line-through' : ''}>{l.nombre}</span>
                      </span>
                      <span className="font-mono text-sm tabular-nums text-zinc-600 dark:text-zinc-300">{Math.round(l.gramos)} g</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Tarjeta>
        );
      })}

      <Titulo sub="Marca lo que ya tienes en casa. Esos ingredientes salen de la lista de compras.">Lo que tengo en casa</Titulo>
      <input
        type="search"
        placeholder="Buscar alimento"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
      />
      {ORDEN_CATEGORIA.map((cat) => {
        const items = despensaVisible.filter((a) => a.categoria === cat);
        if (items.length === 0) return null;
        return (
          <Tarjeta key={cat}>
            <h3 className="font-bold">{CATEGORIA_NOMBRE[cat]}</h3>
            <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
              {items.map((a) => {
                const tengo = despensa.has(a.id);
                return (
                  <li key={a.id}>
                    <label className="flex items-center gap-3 py-3">
                      <input type="checkbox" className="size-6 accent-lime-600" checked={tengo} onChange={() => alternarDespensa(a.id, !tengo)} />
                      <span>{a.nombre}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Tarjeta>
        );
      })}
    </div>
  );
}
