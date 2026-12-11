import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Opciones, Tarjeta } from '../../componentes/ui';
import { useAlimentos, useRegistrosDia } from '../../estado/comidas';
import { useDespensa, useRecetas } from '../../estado/recetas';
import { hoyISO } from '../../datos/db';
import { macrosPorPorcion, recomendar } from '../../dominio/recetas/recetas';
import { metaDiaria } from '../../dominio/nutricion/metas';
import { cicladoCarbohidratos, totalesDia } from '../../dominio/nutricion/diario';
import type { Momento, Perfil } from '../../dominio/tipos';
import { NOMBRE_MOMENTO } from './textos';
import { db } from '../../datos/db';
import { useLiveQuery } from 'dexie-react-hooks';

const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function Recetas({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const recetas = useRecetas() ?? [];
  const alimentos = useAlimentos() ?? [];
  const despensa = useDespensa();
  const hoy = hoyISO();
  const registros = useRegistrosDia(hoy) ?? [];
  const entrenoHoy = useLiveQuery(async () => (await db.entrenamientos.where({ fecha: hoy }).count()) > 0, [hoy]) ?? false;
  const [vista, setVista] = useState<'hoy' | 'todas' | 'mias'>('hoy');
  const [momento, setMomento] = useState<Momento>(entrenoHoy ? 'preentreno' : 'almuerzo');
  const [texto, setTexto] = useState('');

  const base = metaDiaria({ sexo: perfil.sexo, edad: perfil.edad, alturaCm: perfil.alturaCm, pesoKg: perfil.pesoKg }, perfil.actividad, perfil.objetivo, perfil.nivel);
  const meta = perfil.cicladoCarbohidratos ? cicladoCarbohidratos(base, entrenoHoy, perfil.diasPorSemana) : base;
  const consumido = totalesDia(registros, alimentos);
  const restante = {
    kcal: meta.kcal - consumido.kcal,
    proteinaG: meta.proteinaG - consumido.proteinaG,
    carbohidratoG: meta.carbohidratoG - consumido.carbohidratoG,
    grasaG: meta.grasaG - consumido.grasaG,
  };

  const q = normalizar(texto.trim());
  const lista = useMemo(() => {
    if (vista === 'hoy') {
      return recomendar({ recetas, alimentos, restante, momento, entrenaHoy: entrenoHoy, objetivo: perfil.objetivo, despensa }).map((r) => ({ receta: r.receta, motivos: r.motivos, faltan: r.faltan }));
    }
    return recetas
      .filter((r) => (vista === 'mias' ? r.propia : true))
      .filter((r) => !q || normalizar(r.nombre).includes(q) || r.etiquetas.some((e) => normalizar(e).includes(q)))
      .map((r) => ({ receta: r, motivos: [] as string[], faltan: r.ingredientes.filter((i) => !despensa.has(i.alimentoId)).length }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista, recetas, alimentos, momento, texto, despensa, perfil.objetivo, entrenoHoy, restante.kcal, restante.proteinaG]);

  return (
    <div className="space-y-4 pb-8">
      <button type="button" onClick={() => navegar('/comidas')} className="text-sm text-zinc-500">‹ Comidas</button>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Recetas</h1>
        <Link to="/comidas/receta/nueva" className="h-12 rounded-2xl bg-acento px-4 leading-[3rem] font-semibold text-zinc-950">+ Nueva</Link>
      </div>

      <Opciones
        columnas={3}
        valor={vista}
        onChange={setVista}
        opciones={[
          { valor: 'hoy', etiqueta: 'Para hoy' },
          { valor: 'todas', etiqueta: 'Todas' },
          { valor: 'mias', etiqueta: 'Mías' },
        ]}
      />

      {vista === 'hoy' && (
        <Tarjeta>
          <p className="text-sm text-zinc-500">Te faltan hoy: {Math.max(0, Math.round(restante.kcal))} kcal y {Math.max(0, Math.round(restante.proteinaG))} g de proteína.</p>
          <div className="mt-2">
            <Opciones
              columnas={3}
              valor={momento}
              onChange={setMomento}
              opciones={(['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno'] as Momento[]).map((m) => ({ valor: m, etiqueta: NOMBRE_MOMENTO[m] }))}
            />
          </div>
        </Tarjeta>
      )}

      {vista !== 'hoy' && (
        <input
          type="search"
          placeholder="Buscar por nombre o etiqueta"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
        />
      )}

      <ul className="space-y-2">
        {lista.map(({ receta: r, motivos, faltan }) => {
          const m = macrosPorPorcion(r, alimentos);
          return (
            <li key={r.id}>
              <Link to={`/comidas/receta/${r.id}`} className="block rounded-3xl bg-white p-4 dark:bg-zinc-900">
                <div className="flex items-start gap-3">
                  <span className="text-3xl" aria-hidden>{r.icono}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{r.nombre}</span>
                    <span className="block text-sm text-zinc-500">
                      {r.minutos} min · {r.dificultad === 'facil' ? 'fácil' : 'media'} · {Math.round(m.kcal)} kcal · P {Math.round(m.proteinaG)} g
                    </span>
                    {motivos.length > 0 && <span className="mt-1 block text-sm text-acento-oscuro dark:text-acento">{motivos[0]}</span>}
                    {vista !== 'hoy' && faltan > 0 && <span className="mt-1 block text-xs text-zinc-500">Te faltan {faltan} ingrediente{faltan === 1 ? '' : 's'}</span>}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
        {lista.length === 0 && <p className="text-zinc-500">No hay recetas para esto todavía.</p>}
      </ul>

      <Link to="/comidas/plan" className="block text-center font-semibold text-acento-oscuro dark:text-acento">Plan de la semana</Link>
      <Link to="/comidas/compras" className="block text-center font-semibold text-acento-oscuro dark:text-acento">Compras y despensa</Link>
    </div>
  );
}
