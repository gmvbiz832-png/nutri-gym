import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boton, CampoPeso, Tarjeta, Titulo } from '../componentes/ui';
import { EJERCICIOS_BASE } from '../datos/semillas/ejercicios';
import { db, hoyISO, nuevoId } from '../datos/db';
import { generarSemana, type SesionPlan } from '../dominio/entrenamiento/generador';
import { alertasNutricion, caidaFuerzaPct, propuestaAjuste, rendimientoBajo, tendenciaSemanal, volumenesRecientes, type Propuesta } from '../dominio/nutricion/ajuste';
import { cicladoCarbohidratos, macrosDe, totalesDia } from '../dominio/nutricion/diario';
import { gastoTotal, metaVigente } from '../dominio/nutricion/metas';
import { recomendar } from '../dominio/recetas/recetas';
import type { Perfil } from '../dominio/tipos';
import { formatearPeso } from '../dominio/unidades';
import { useAlimentos, useRegistrosDia } from '../estado/comidas';
import { useEquipoPorId } from '../estado/programa';
import { useDespensa, useRecetas } from '../estado/recetas';
import { aplicarAjusteCalorias, posponerAjuste, useMedicionesSalud } from '../estado/nutricion';
import { actualizarPerfil } from '../estado/perfil';
import { Macro } from './Onboarding';
import { TarjetaBienestar } from './Bienestar';
import { NOMBRE_OBJETIVO } from './perfil/textos';
import { NOMBRE_MOMENTO } from './comidas/textos';

const diaDeHoy = () => (new Date().getDay() + 6) % 7; // lunes = 0

export default function Hoy({ perfil }: { perfil: Perfil }) {
  const hoy = hoyISO();
  const texto = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = texto.charAt(0).toUpperCase() + texto.slice(1);

  const alimentos = useAlimentos() ?? [];
  const registros = useRegistrosDia(hoy) ?? [];
  const entrenoRegistrado = useLiveQuery(async () => (await db.entrenamientos.where({ fecha: hoy }).count()) > 0, [hoy]) ?? false;
  const sesion = useSesionHoy(perfil);
  const recetas = useRecetas() ?? [];
  const despensa = useDespensa();
  const salud = useMedicionesSalud();

  const base = metaVigente(perfil);
  const meta = perfil.cicladoCarbohidratos ? cicladoCarbohidratos(base, entrenoRegistrado, perfil.diasPorSemana) : base;
  const consumido = totalesDia(registros, alimentos);
  const restante = {
    kcal: meta.kcal - consumido.kcal,
    proteinaG: meta.proteinaG - consumido.proteinaG,
    carbohidratoG: meta.carbohidratoG - consumido.carbohidratoG,
    grasaG: meta.grasaG - consumido.grasaG,
  };

  const analisis = useMemo(() => {
    const mediciones = salud?.mediciones ?? [];
    const pesajes = mediciones.flatMap((m) => (m.pesoKg !== undefined ? [{ fecha: m.fecha, valor: m.pesoKg }] : []));
    const cinturas = mediciones.flatMap((m) => (m.cinturaCm !== undefined ? [{ fecha: m.fecha, valor: m.cinturaCm }] : []));
    const porId = new Map((salud?.alimentos ?? []).map((a) => [a.id, a]));
    const proteinaPorDia = new Map<string, number>();
    for (const r of salud?.registros ?? []) {
      const a = porId.get(r.alimentoId);
      if (a) proteinaPorDia.set(r.fecha, (proteinaPorDia.get(r.fecha) ?? 0) + macrosDe(a, r.gramos).proteinaG);
    }
    const compuestos = new Set((salud?.ejercicios ?? []).filter((e) => e.compuesto).map((e) => e.id));
    const series = salud?.series ?? [];
    const volumenes = volumenesRecientes(series);
    const fuerzaCaidaPct = caidaFuerzaPct(series, compuestos, hoy);
    const gasto = gastoTotal(perfil, perfil.actividad);
    const propuesta: Propuesta = propuestaAjuste({
      objetivo: perfil.objetivo,
      hoy,
      pesoKg: perfil.pesoKg,
      pesajes,
      cinturas,
      ultimoAjusteISO: perfil.ultimoAjusteISO,
      fuerzaCaidaPct,
    });
    const alertas = alertasNutricion({
      objetivo: perfil.objetivo,
      hoy,
      pesoKg: perfil.pesoKg,
      pesajes,
      proteina: [...proteinaPorDia].map(([fecha, consumidaG]) => ({ fecha, consumidaG, metaG: meta.proteinaG })),
      ajustePct: ((meta.kcal - gasto) / gasto) * 100,
      rendimientoBajo: rendimientoBajo(volumenes),
    });
    return { pesajes, cinturas, propuesta, alertas, tendencia: tendenciaSemanal(pesajes, hoy) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [salud, hoy, perfil.objetivo, perfil.pesoKg, perfil.actividad, perfil.ultimoAjusteISO, meta.kcal, meta.proteinaG]);

  const recomendacion = (momento: 'preentreno' | 'postentreno') =>
    recomendar({ recetas, alimentos, restante, momento, entrenaHoy: true, objetivo: perfil.objetivo, despensa })[0]?.receta;
  const recetaPre = sesion ? recomendacion('preentreno') : undefined;
  const recetaPost = sesion ? recomendacion('postentreno') : undefined;

  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{fecha}</p>
        <h1 className="text-3xl font-bold">Hoy</h1>
      </header>

      <Tarjeta>
        <Titulo sub={sesion ? `${sesion.ejercicios.length} ejercicios · unos ${sesion.duracionMin} min` : 'Hoy no toca entrenar según tu programa'}>
          {sesion ? sesion.nombre : 'Día de descanso'}
        </Titulo>
        {sesion ? (
          <Link to="/entrenar?ver=programa" className="block h-14 rounded-2xl bg-acento leading-[3.5rem] text-center font-semibold text-zinc-950">
            Ver rutina de hoy
          </Link>
        ) : (
          <p className="text-zinc-500 dark:text-zinc-400">Tus músculos se recuperan. Revisa el descanso por grupo en Mi programa.</p>
        )}
      </Tarjeta>

      <TarjetaBienestar />

      <Tarjeta>
        <Titulo sub={NOMBRE_OBJETIVO[perfil.objetivo]}>Meta de comida</Titulo>
        <p className="text-4xl font-bold">{meta.kcal.toLocaleString('es')} kcal</p>
        <p className="mt-1 text-sm text-zinc-500">
          Llevas {Math.round(consumido.kcal)} kcal. Te quedan {Math.max(0, Math.round(restante.kcal))} kcal y {Math.max(0, Math.round(restante.proteinaG))} g de proteína.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Macro nombre="Proteína" g={meta.proteinaG} />
          <Macro nombre="Carbohidratos" g={meta.carbohidratoG} />
          <Macro nombre="Grasa" g={meta.grasaG} />
        </div>
        <Link to="/comidas" className="mt-4 block text-center font-semibold text-acento-oscuro dark:text-acento">Ir a comidas</Link>
      </Tarjeta>

      {sesion && (recetaPre || recetaPost) && (
        <Tarjeta>
          <Titulo sub="Según lo que te falta hoy">Antes y después de entrenar</Titulo>
          <div className="space-y-2">
            {recetaPre && <RecetaSugerida momento="preentreno" receta={recetaPre} />}
            {recetaPost && <RecetaSugerida momento="postentreno" receta={recetaPost} />}
          </div>
        </Tarjeta>
      )}

      {analisis.alertas.length > 0 && (
        <Tarjeta>
          <Titulo>Para revisar</Titulo>
          <ul className="list-disc space-y-2 pl-5">
            {analisis.alertas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Tarjeta>
      )}

      <TarjetaAjuste perfil={perfil} propuesta={analisis.propuesta} kcalActual={base.kcal} />

      <RegistroPeso perfil={perfil} tendencia={analisis.tendencia} />
    </div>
  );
}

function RecetaSugerida({ momento, receta }: { momento: 'preentreno' | 'postentreno'; receta: { id: string; nombre: string; icono: string } }) {
  return (
    <Link to={`/comidas/receta/${receta.id}`} className="flex items-center gap-3 rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
      <span className="text-2xl" aria-hidden>{receta.icono}</span>
      <span className="flex-1">
        <span className="block text-sm text-zinc-500">{NOMBRE_MOMENTO[momento]}</span>
        <span className="font-semibold">{receta.nombre}</span>
      </span>
    </Link>
  );
}

function TarjetaAjuste({ perfil, propuesta, kcalActual }: { perfil: Perfil; propuesta: Propuesta; kcalActual: number }) {
  if (propuesta.tipo === 'esperar') {
    return (
      <Tarjeta>
        <Titulo sub={propuesta.motivo}>Ajuste de calorías</Titulo>
      </Tarjeta>
    );
  }
  if (propuesta.tipo === 'mantener') {
    return (
      <Tarjeta>
        <Titulo sub={propuesta.motivo}>Ajuste de calorías</Titulo>
        <Boton variante="secundario" className="w-full" onClick={() => posponerAjuste()}>Revisar en dos semanas</Boton>
      </Tarjeta>
    );
  }
  const nueva = Math.round(kcalActual * (1 + propuesta.pct / 100));
  return (
    <Tarjeta>
      <Titulo sub={propuesta.motivo}>Propuesta de ajuste</Titulo>
      <p className="mb-3 text-lg">
        {propuesta.pct > 0 ? 'Sube' : 'Baja'} {Math.abs(propuesta.pct)}%: de {kcalActual.toLocaleString('es')} a {nueva.toLocaleString('es')} kcal.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Boton onClick={() => aplicarAjusteCalorias(perfil, propuesta.pct)}>Aplicar</Boton>
        <Boton variante="secundario" onClick={() => posponerAjuste()}>Mantener</Boton>
      </div>
    </Tarjeta>
  );
}

function RegistroPeso({ perfil, tendencia }: { perfil: Perfil; tendencia: number | undefined }) {
  const hoy = hoyISO();
  const medicionHoy = useLiveQuery(() => db.mediciones.where('fecha').equals(hoy).first(), [hoy]);
  const ultimas = useLiveQuery(() => db.mediciones.orderBy('fecha').reverse().limit(7).toArray(), []) ?? [];
  const [kg, setKg] = useState<number | undefined>(undefined);
  const [cintura, setCintura] = useState<number | undefined>(undefined);
  const pesos = ultimas.map((m) => m.pesoKg).filter((x): x is number => x !== undefined);
  const promedio = pesos.length ? pesos.reduce((a, b) => a + b, 0) / pesos.length : undefined;
  const imperial = perfil.unidadAltura === 'pie';
  const unidadCintura = imperial ? 'pulgadas' : 'cm';

  const guardar = async () => {
    if (!kg) return;
    const ahora = Date.now();
    if (medicionHoy) await db.mediciones.update(medicionHoy.id, { pesoKg: kg, actualizadoEn: ahora });
    else await db.mediciones.add({ id: nuevoId(), actualizadoEn: ahora, fecha: hoy, pesoKg: kg });
    await actualizarPerfil({ pesoKg: kg });
    setKg(undefined);
  };

  const guardarCintura = async () => {
    if (!cintura) return;
    const cm = imperial ? cintura * 2.54 : cintura;
    const ahora = Date.now();
    if (medicionHoy) await db.mediciones.update(medicionHoy.id, { cinturaCm: cm, actualizadoEn: ahora });
    else await db.mediciones.add({ id: nuevoId(), actualizadoEn: ahora, fecha: hoy, cinturaCm: cm });
    setCintura(undefined);
  };

  const subtitulo =
    promedio !== undefined
      ? ultimas.length > 1
        ? `Promedio de tus últimos ${ultimas.length} pesajes: ${formatearPeso(promedio, perfil.unidadPeso)}`
        : 'El promedio aparece desde el segundo pesaje.'
      : undefined;

  return (
    <Tarjeta>
      <Titulo sub={subtitulo}>Peso de hoy</Titulo>
      {medicionHoy?.pesoKg !== undefined && (
        <p className="mb-3">
          Registrado: <strong>{formatearPeso(medicionHoy.pesoKg, perfil.unidadPeso)}</strong>
          {tendencia !== undefined && <span className="block text-sm text-zinc-500">Tendencia: {tendencia > 0 ? '+' : ''}{formatearPeso(tendencia, perfil.unidadPeso)} por semana</span>}
        </p>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <CampoPeso kg={kg} unidad={perfil.unidadPeso} onChange={setKg} ariaLabel="Peso de hoy" />
        <Boton onClick={guardar} disabled={!kg}>
          {medicionHoy ? 'Cambiar' : 'Guardar'}
        </Boton>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Cintura (opcional, en {unidadCintura})</p>
        <p className="text-sm text-zinc-500">Si la cintura baja aunque el peso no, vas avanzando.</p>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <input
            aria-label="Cintura de hoy"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            value={cintura ?? ''}
            onChange={(e) => setCintura(e.target.value === '' ? undefined : Number(e.target.value))}
            className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
          />
          <Boton variante="secundario" onClick={guardarCintura} disabled={!cintura}>Guardar</Boton>
        </div>
      </div>
    </Tarjeta>
  );
}

function useSesionHoy(perfil: Perfil): SesionPlan | null {
  const equipo = useEquipoPorId(perfil.perfilEquipoPrincipal);
  return useMemo(() => {
    if (!equipo) return null;
    const plan = generarSemana({
      objetivo: perfil.objetivo,
      nivel: perfil.nivel,
      diasPorSemana: perfil.diasPorSemana,
      minutosPorSesion: perfil.minutosPorSesion,
      equipo,
      ejercicios: EJERCICIOS_BASE,
    });
    return plan.sesiones.find((s) => s.dia === diaDeHoy()) ?? null;
  }, [equipo, perfil.objetivo, perfil.nivel, perfil.diasPorSemana, perfil.minutosPorSesion]);
}
