import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tarjeta, Titulo } from '../../componentes/ui';
import { db, hoyISO } from '../../datos/db';
import { metaDiaria } from '../../dominio/nutricion/metas';
import { cicladoCarbohidratos, macrosDe, ORDEN_MOMENTOS, progreso, sumar, totalesDia } from '../../dominio/nutricion/diario';
import type { Momento, Perfil, RegistroComida } from '../../dominio/tipos';
import { borrarComida, useAlimentos, useRegistrosDia } from '../../estado/comidas';
import { BuscarAlimento } from './BuscarAlimento';
import { NOMBRE_MOMENTO } from './textos';

export default function Comidas({ perfil }: { perfil: Perfil }) {
  const hoy = hoyISO();
  const registros = useRegistrosDia(hoy) ?? [];
  const alimentos = useAlimentos() ?? [];
  const entrenoHoy = useLiveQuery(async () => (await db.entrenamientos.where({ fecha: hoy }).count()) > 0, [hoy]) ?? false;
  const [momento, setMomento] = useState<Momento | null>(null);

  const base = metaDiaria(
    { sexo: perfil.sexo, edad: perfil.edad, alturaCm: perfil.alturaCm, pesoKg: perfil.pesoKg },
    perfil.actividad,
    perfil.objetivo,
    perfil.nivel,
  );
  const meta = perfil.cicladoCarbohidratos ? cicladoCarbohidratos(base, entrenoHoy, perfil.diasPorSemana) : base;
  const consumido = totalesDia(registros, alimentos);
  const porMomento = (m: Momento) => registros.filter((r) => r.momento === m);

  return (
    <div className="space-y-4 pb-8">
      <header>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
          {perfil.cicladoCarbohidratos && (entrenoHoy ? ' · día de entreno' : ' · día de descanso')}
        </p>
        <h1 className="text-3xl font-bold">Comidas</h1>
      </header>

      <nav className="grid grid-cols-3 gap-2 text-center text-sm font-semibold">
        <Link to="/comidas/recetas" className="rounded-2xl bg-white py-3 dark:bg-zinc-900">Recetas</Link>
        <Link to="/comidas/plan" className="rounded-2xl bg-white py-3 dark:bg-zinc-900">Plan</Link>
        <Link to="/comidas/compras" className="rounded-2xl bg-white py-3 dark:bg-zinc-900">Compras</Link>
      </nav>

      <Tarjeta>
        <Titulo>Hoy</Titulo>
        <div className="space-y-3">
          <Barra nombre="Calorías" valor={consumido.kcal} meta={meta.kcal} unidad="kcal" />
          <Barra nombre="Proteína" valor={consumido.proteinaG} meta={meta.proteinaG} unidad="g" />
          <Barra nombre="Carbohidratos" valor={consumido.carbohidratoG} meta={meta.carbohidratoG} unidad="g" />
          <Barra nombre="Grasa" valor={consumido.grasaG} meta={meta.grasaG} unidad="g" />
        </div>
      </Tarjeta>

      {ORDEN_MOMENTOS.map((m) => {
        const lista = porMomento(m);
        const total = sumar(lista.map((r) => {
          const a = alimentos.find((x) => x.id === r.alimentoId);
          return a ? macrosDe(a, r.gramos) : { kcal: 0, proteinaG: 0, carbohidratoG: 0, grasaG: 0 };
        }));
        return (
          <Tarjeta key={m}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-bold">{NOMBRE_MOMENTO[m]}</h2>
              <span className="text-sm text-zinc-500">{Math.round(total.kcal)} kcal</span>
            </div>
            {lista.length > 0 && (
              <ul className="mt-2 space-y-1">
                {lista.map((r) => (
                  <Linea key={r.id} registro={r} nombre={alimentos.find((a) => a.id === r.alimentoId)?.nombre ?? 'Alimento borrado'} />
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setMomento(m)} className="mt-3 h-12 w-full rounded-2xl bg-zinc-200 font-semibold dark:bg-zinc-800">
              + Agregar
            </button>
          </Tarjeta>
        );
      })}

      <p className="text-center text-xs text-zinc-500">
        Valores de referencia, aproximados. Revisa la etiqueta de tu marca. Meta basada en tu perfil: {meta.kcal} kcal.
      </p>

      {momento && <BuscarAlimento fecha={hoy} momento={momento} onCerrar={() => setMomento(null)} />}
    </div>
  );
}

function Barra({ nombre, valor, meta, unidad }: { nombre: string; valor: number; meta: number; unidad: string }) {
  const p = Math.min(1, progreso(valor, meta));
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-semibold">{nombre}</span>
        <span className="tabular-nums text-zinc-500">
          {Math.round(valor)} / {meta} {unidad}
        </span>
      </div>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full rounded-full bg-acento transition-all" style={{ width: `${p * 100}%` }} />
      </div>
    </div>
  );
}

function Linea({ registro, nombre }: { registro: RegistroComida; nombre: string }) {
  return (
    <li className="flex items-center justify-between rounded-xl bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
      <span>
        {nombre} <span className="text-zinc-500">· {registro.gramos} g</span>
      </span>
      <button type="button" onClick={() => borrarComida(registro.id)} className="h-9 w-9 text-zinc-400" aria-label="Quitar">
        ✕
      </button>
    </li>
  );
}
