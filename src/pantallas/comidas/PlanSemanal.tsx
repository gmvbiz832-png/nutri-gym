import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Boton, Tarjeta, Titulo } from '../../componentes/ui';
import { hoyISO } from '../../datos/db';
import { semanaDe } from '../../dominio/fechas';
import { metaDiaria } from '../../dominio/nutricion/metas';
import { recomendar } from '../../dominio/recetas/recetas';
import type { Momento, Perfil } from '../../dominio/tipos';
import { useAlimentos } from '../../estado/comidas';
import { ponerEnPlan, quitarDelPlan, useDespensa, usePlan, useRecetas } from '../../estado/recetas';
import { NOMBRE_MOMENTO } from './textos';

const MOMENTOS_PLAN: Momento[] = ['desayuno', 'almuerzo', 'cena'];
const rangoSemana = (dias: string[]) => {
  const f = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long' });
  return `Del ${f(dias[0])} al ${f(dias[6])}`;
};
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function PlanSemanal({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const hoy = hoyISO();
  const dias = semanaDe(hoy);
  const plan = usePlan(dias[0], dias[6]) ?? [];
  const recetas = useRecetas() ?? [];
  const alimentos = useAlimentos() ?? [];
  const despensa = useDespensa();
  const [abierto, setAbierto] = useState<{ fecha: string; momento: Momento } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const porId = new Map(recetas.map((r) => [r.id, r]));
  const entrada = (fecha: string, m: Momento) => plan.find((e) => e.fecha === fecha && e.momento === m);

  async function llenarHuecos() {
    const base = metaDiaria(
      { sexo: perfil.sexo, edad: perfil.edad, alturaCm: perfil.alturaCm, pesoKg: perfil.pesoKg },
      perfil.actividad,
      perfil.objetivo,
      perfil.nivel,
    );
    // Cada comida del plan reparte la meta diaria entre tres momentos.
    const porComida = { kcal: base.kcal / 3, proteinaG: base.proteinaG / 3, carbohidratoG: base.carbohidratoG / 3, grasaG: base.grasaG / 3 };
    const usadas = new Set(plan.map((e) => e.recetaId));
    let llenados = 0;
    for (const fecha of dias) {
      for (const m of MOMENTOS_PLAN) {
        if (entrada(fecha, m)) continue;
        const sugerencias = recomendar({ recetas, alimentos, restante: porComida, momento: m, entrenaHoy: false, objetivo: perfil.objetivo, despensa });
        const elegida = sugerencias.find((s) => !usadas.has(s.receta.id)) ?? sugerencias[0];
        if (!elegida) continue;
        await ponerEnPlan(fecha, m, elegida.receta.id, 1);
        usadas.add(elegida.receta.id);
        llenados++;
      }
    }
    setAviso(llenados > 0 ? `Agregué ${llenados} comida${llenados === 1 ? '' : 's'} con sugerencias. Puedes cambiarlas.` : 'No hay huecos para llenar.');
  }

  return (
    <div className="space-y-4 pb-8">
      <button type="button" onClick={() => navegar('/comidas/recetas')} className="text-sm text-zinc-500">‹ Recetas</button>
      <h1 className="text-3xl font-bold">Plan de la semana</h1>
      <p className="text-sm text-zinc-500">{rangoSemana(dias)}. Elige una receta por comida; las sugerencias evitan repetir.</p>
      <Boton className="w-full" onClick={llenarHuecos}>Llenar huecos con sugerencias</Boton>
      {aviso && <p className="text-center text-sm text-acento-oscuro dark:text-acento">{aviso}</p>}

      {dias.map((fecha, i) => (
        <Tarjeta key={fecha}>
          <Titulo sub={fecha === hoy ? 'Hoy' : undefined}>{DIAS[i]}</Titulo>
          <ul className="space-y-3">
            {MOMENTOS_PLAN.map((m) => {
              const e = entrada(fecha, m);
              const r = e ? porId.get(e.recetaId) : undefined;
              const estaAbierto = abierto?.fecha === fecha && abierto.momento === m;
              return (
                <li key={m}>
                  <span className="text-sm font-medium text-zinc-500">{NOMBRE_MOMENTO[m]}</span>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 font-semibold">
                      {r ? <Link to={`/comidas/receta/${r.id}`}>{r.icono} {r.nombre}</Link> : <span className="text-zinc-400">Sin receta</span>}
                    </span>
                    <button type="button" onClick={() => setAbierto(estaAbierto ? null : { fecha, momento: m })} className="h-10 rounded-xl bg-zinc-200 px-3 text-sm font-semibold dark:bg-zinc-800">
                      {e ? 'Cambiar' : 'Elegir'}
                    </button>
                    {e && (
                      <button type="button" onClick={() => quitarDelPlan(e.id)} aria-label="Quitar de la comida" className="h-10 w-10 rounded-xl bg-zinc-200 dark:bg-zinc-800">×</button>
                    )}
                  </div>
                  {estaAbierto && (
                    <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto rounded-2xl bg-zinc-100 p-2 dark:bg-zinc-800">
                      {recetas.filter((x) => x.momentos.includes(m)).map((x) => (
                        <li key={x.id}>
                          <button
                            type="button"
                            className="w-full rounded-xl p-3 text-left hover:bg-white dark:hover:bg-zinc-900"
                            onClick={async () => {
                              await ponerEnPlan(fecha, m, x.id, 1);
                              setAbierto(null);
                            }}
                          >
                            {x.icono} {x.nombre}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </Tarjeta>
      ))}

      <Link to="/comidas/compras" className="block text-center font-semibold text-acento-oscuro dark:text-acento">Ver lista de compras de la semana</Link>
    </div>
  );
}
