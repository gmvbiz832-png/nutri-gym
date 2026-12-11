import { useMemo, useState } from 'react';
import { Barras, Linea } from '../componentes/Graficos';
import { Tarjeta, Titulo } from '../componentes/ui';
import { aISO, semanaDe } from '../dominio/fechas';
import { metaVigente } from '../dominio/nutricion/metas';
import {
  adherenciaSemanal,
  cumplimientoProteinaPorSemana,
  e1rmHistorial,
  promedioPorSemana,
  seriesDeSemana,
  totalesPorDia,
} from '../dominio/progreso';
import type { Perfil } from '../dominio/tipos';
import { pesoParaMostrar } from '../dominio/unidades';
import { useMedicionesSalud } from '../estado/nutricion';
import { NOMBRE_MUSCULO } from './entrenar/textos';

const SEMANAS = 8;

/** Las últimas `n` semanas (lunes), de la más antigua a la actual. */
function ultimasSemanas(n: number): string[] {
  return Array.from({ length: n }, (_, k) => semanaDe(aISO(new Date(Date.now() - k * 7 * 86400000)))[0]).reverse();
}

const etiquetaSemana = (s: string) => new Date(`${s}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' });

export default function Progreso({ perfil }: { perfil: Perfil }) {
  const datos = useMedicionesSalud();
  const meta = metaVigente(perfil);
  const semanas = useMemo(() => ultimasSemanas(SEMANAS), []);
  const unidad = perfil.unidadPeso;
  const sufijoPeso = unidad === 'kg' ? 'kg' : 'lb';
  const [ejercicioId, setEjercicioId] = useState<string | undefined>(undefined);

  const series = datos?.series ?? [];
  const ejercicios = datos?.ejercicios ?? [];
  const nombre = (id: string) => ejercicios.find((e) => e.id === id)?.nombre ?? id;

  const pesos = useMemo(
    () =>
      promedioPorSemana((datos?.mediciones ?? []).flatMap((m) => (m.pesoKg !== undefined ? [{ fecha: m.fecha, valor: m.pesoKg }] : [])))
        .filter((p) => semanas.includes(p.semana))
        .map((p) => ({ etiqueta: etiquetaSemana(p.semana), valor: pesoParaMostrar(p.valor, unidad) })),
    [datos, semanas, unidad],
  );

  const kcal = useMemo(
    () =>
      promedioPorSemana(totalesPorDia(datos?.registros ?? [], datos?.alimentos ?? [], 'kcal'))
        .filter((p) => semanas.includes(p.semana))
        .map((p) => ({ etiqueta: etiquetaSemana(p.semana), valor: p.valor })),
    [datos, semanas],
  );

  const proteina = useMemo(
    () => cumplimientoProteinaPorSemana(totalesPorDia(datos?.registros ?? [], datos?.alimentos ?? [], 'proteinaG'), meta.proteinaG),
    [datos, meta.proteinaG],
  );
  const proteinaSemanas = proteina.filter((p) => semanas.includes(p.semana));

  const adherencia = useMemo(
    () => adherenciaSemanal(datos?.entrenamientos ?? [], perfil.diasPorSemana, semanas),
    [datos, perfil.diasPorSemana, semanas],
  );

  const conSeries = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const s of series) cuenta.set(s.ejercicioId, (cuenta.get(s.ejercicioId) ?? 0) + 1);
    return [...cuenta].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  }, [series]);
  const elegido = ejercicioId ?? conSeries[0];
  const fuerza = useMemo(
    () =>
      elegido
        ? e1rmHistorial(series, elegido).map((p) => ({ etiqueta: etiquetaSemana(semanaDe(p.fecha)[0]), valor: pesoParaMostrar(p.valor, unidad) }))
        : [],
    [series, elegido, unidad],
  );

  const semanaActual = semanas[semanas.length - 1];
  const musculos = useMemo(
    () =>
      seriesDeSemana(series, ejercicios, semanaActual).map((m) => ({ etiqueta: NOMBRE_MUSCULO[m.musculo], valor: m.series })),
    [series, ejercicios, semanaActual],
  );

  const proteinaActual = proteina.find((p) => p.semana === semanaActual);

  return (
    <div className="space-y-4 pb-8">
      <header>
        <h1 className="text-3xl font-bold">Progreso</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Últimas {SEMANAS} semanas</p>
      </header>

      <Tarjeta>
        <Titulo sub="Promedio semanal de tu peso">Peso</Titulo>
        {pesos.length < 2 ? (
          <p className="text-sm text-zinc-500">Registra tu peso al menos en dos semanas para ver la tendencia.</p>
        ) : (
          <Linea puntos={pesos} formato={(v) => `${v.toFixed(1)} ${sufijoPeso}`} etiquetaAccesible="Peso promedio por semana" />
        )}
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Promedio de los días con comidas registradas">Calorías por semana</Titulo>
        <Barras items={kcal} formato={(v) => `${Math.round(v)} kcal`} maximo={meta.kcal * 1.2} />
        <p className="mt-3 text-sm text-zinc-500">Meta actual: {meta.kcal.toLocaleString('es')} kcal.</p>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Mejor estimación de 1 repetición por día de entreno">Fuerza</Titulo>
        {conSeries.length === 0 ? (
          <p className="text-sm text-zinc-500">Registra series en el gimnasio para ver tu fuerza.</p>
        ) : (
          <>
            <select
              aria-label="Ejercicio"
              value={elegido}
              onChange={(e) => setEjercicioId(e.target.value)}
              className="mb-3 h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
            >
              {conSeries.map((id) => (
                <option key={id} value={id}>{nombre(id)}</option>
              ))}
            </select>
            <Linea puntos={fuerza} formato={(v) => `${v.toFixed(1)} ${sufijoPeso}`} etiquetaAccesible={`1RM estimado de ${nombre(elegido ?? '')}`} />
          </>
        )}
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Series de trabajo por grupo principal, esta semana">Volumen por músculo</Titulo>
        <Barras items={musculos} formato={(v) => `${v} series`} />
      </Tarjeta>

      <Tarjeta>
        <Titulo sub={proteinaActual ? `Esta semana: ${Math.round(proteinaActual.valor)}% de los días registrados` : 'Esta semana aún no hay comidas registradas'}>
          Proteína
        </Titulo>
        <Barras items={proteinaSemanas.map((p) => ({ etiqueta: etiquetaSemana(p.semana), valor: p.valor }))} formato={(v) => `${Math.round(v)}%`} maximo={100} />
        <p className="mt-3 text-sm text-zinc-500">Porcentaje de días en que llegaste al menos al 90% de tu meta de proteína.</p>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Días con entreno frente a los días previstos">Adherencia</Titulo>
        <Barras items={adherencia.map((p) => ({ etiqueta: etiquetaSemana(p.semana), valor: p.valor }))} formato={(v) => `${Math.round(v)}%`} maximo={100} />
      </Tarjeta>
    </div>
  );
}
