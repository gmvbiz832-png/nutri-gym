import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SelectorEjercicio } from '../../componentes/ListaEjercicios';
import { Boton, CampoPeso, Numero, Opciones, Tarjeta } from '../../componentes/ui';
import { Ejemplo } from '../../componentes/Ejemplo';
import { ZONAS_CARGA } from '../../config/constantes';
import { db } from '../../datos/db';
import { sesionesAnteriores, ultimaVez } from '../../dominio/entrenamiento/historial';
import { prescripcionBase } from '../../dominio/entrenamiento/generador';
import { sustitutos } from '../../dominio/entrenamiento/sustitucion';
import { mejorUnoRM } from '../../dominio/entrenamiento/unoRM';
import { decidirProgresion, fallosSeguidos, textoDecision, type Decision } from '../../dominio/entrenamiento/progresion';
import type { Ejercicio, Equipo, Perfil, RegistroEntrenamiento, SerieRegistrada, TipoCardio } from '../../dominio/tipos';
import { formatearPeso } from '../../dominio/unidades';
import {
  agregarEjercicio,
  borrarEntrenamiento,
  borrarSerie,
  guardarCardio,
  guardarSerie,
  quitarEjercicio,
  reemplazarEjercicio,
  terminarEntrenamiento,
  useEjercicios,
  useEquipo,
} from '../../estado/entrenamiento';
import { NOMBRE_CARDIO } from './textos';

export default function Sesion({ perfil }: { perfil: Perfil }) {
  const { id = '' } = useParams();
  const navegar = useNavigate();
  const entrenamiento = useLiveQuery(() => db.entrenamientos.get(id), [id]);
  const ejercicios = useEjercicios(true);
  const equipo = useEquipo(entrenamiento?.perfilEquipoId);
  const series = useLiveQuery(() => db.series.where({ entrenamientoId: id }).toArray(), [id]) ?? [];
  const cardio = useLiveQuery(() => db.cardio.where({ entrenamientoId: id }).toArray(), [id]) ?? [];
  const [elegir, setElegir] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const [descansoHasta, setDescansoHasta] = useState<number | null>(null);

  if (entrenamiento === undefined || !ejercicios) return null;
  if (entrenamiento === null) return <p>No se encontró este entrenamiento.</p>;
  const enCurso = entrenamiento.fin === undefined;
  const porId = Object.fromEntries(ejercicios.map((e) => [e.id, e]));

  const iniciarDescanso = (segundos: number) => setDescansoHasta(Date.now() + segundos * 1000);

  return (
    <div className="space-y-4 pb-40">
      <header className="flex items-end justify-between">
        <div>
          <button type="button" onClick={() => navegar('/entrenar')} className="mb-1 text-sm text-zinc-500">
            ‹ Entrenar
          </button>
          <h1 className="text-2xl font-bold">{enCurso ? 'Entrenamiento en curso' : 'Entrenamiento'}</h1>
          <p className="text-sm text-zinc-500">
            {new Date(`${entrenamiento.fecha}T12:00`).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        {enCurso && <Cronometro desde={entrenamiento.inicio} />}
      </header>

      {entrenamiento.ejercicios.map((ejId) =>
        porId[ejId] ? (
          <BloqueEjercicio
            key={ejId}
            ejercicio={porId[ejId]}
            todos={ejercicios}
            equipo={equipo ?? []}
            entrenamiento={entrenamiento}
            series={series.filter((s) => s.ejercicioId === ejId).sort((a, b) => a.orden - b.orden)}
            perfil={perfil}
            alRegistrar={iniciarDescanso}
          />
        ) : null,
      )}

      <Boton variante="secundario" className="w-full" onClick={() => setElegir(true)}>
        + Agregar ejercicio
      </Boton>

      <Cardio entrenamiento={entrenamiento} registros={cardio} />

      {enCurso ? (
        <Boton
          className="w-full"
          onClick={async () => {
            if (series.length === 0 && cardio.length === 0) await borrarEntrenamiento(entrenamiento.id);
            else await terminarEntrenamiento(entrenamiento.id);
            navegar('/entrenar');
          }}
        >
          {series.length === 0 && cardio.length === 0 ? 'Cancelar entrenamiento' : 'Terminar entrenamiento'}
        </Boton>
      ) : confirmarBorrar ? (
        <div className="grid grid-cols-2 gap-2">
          <Boton variante="secundario" onClick={() => setConfirmarBorrar(false)}>No</Boton>
          <Boton variante="peligro" onClick={async () => { await borrarEntrenamiento(entrenamiento.id); navegar('/entrenar'); }}>Sí, borrar</Boton>
        </div>
      ) : (
        <Boton variante="secundario" className="w-full" onClick={() => setConfirmarBorrar(true)}>
          Borrar este entrenamiento
        </Boton>
      )}

      {descansoHasta && <RelojDescanso finMs={descansoHasta} onCambiar={setDescansoHasta} onCerrar={() => setDescansoHasta(null)} />}

      {elegir && (
        <SelectorEjercicio
          ejercicios={ejercicios.filter((e) => !e.oculto)}
          equipo={equipo}
          excluir={entrenamiento.ejercicios}
          onCerrar={() => setElegir(false)}
          onElegir={async (e) => {
            await agregarEjercicio(entrenamiento.id, e.id);
            setElegir(false);
          }}
        />
      )}
    </div>
  );
}

/** Temporizador de descanso fijo abajo: suma o resta 15 s, vibra al terminar. */
function RelojDescanso({ finMs, onCambiar, onCerrar }: { finMs: number; onCambiar: (f: number) => void; onCerrar: () => void }) {
  const [ahora, setAhora] = useState(() => Date.now());
  const restante = Math.max(0, Math.round((finMs - ahora) / 1000));
  const listo = restante === 0;
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (listo && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.([200, 100, 200]);
  }, [listo]);
  const mm = String(Math.floor(restante / 60)).padStart(2, '0');
  const ss = String(restante % 60).padStart(2, '0');
  return (
    <div className={`fixed inset-x-0 bottom-20 z-40 mx-auto max-w-lg px-4`} role="timer" aria-live="polite">
      <div className={`flex items-center gap-2 rounded-3xl p-3 shadow-lg ${listo ? 'bg-acento text-zinc-950' : 'bg-zinc-900 text-zinc-100 dark:bg-zinc-800'}`}>
        <span className="min-w-24 font-mono text-3xl font-bold tabular-nums">{listo ? '¡Listo!' : `${mm}:${ss}`}</span>
        <span className="flex-1 text-sm opacity-80">{listo ? 'Siguiente serie' : ''}</span>
        {!listo && (
          <>
            <button type="button" className="h-12 rounded-2xl bg-white/10 px-3 font-semibold" onClick={() => onCambiar(finMs - 15000)}>−15</button>
            <button type="button" className="h-12 rounded-2xl bg-white/10 px-3 font-semibold" onClick={() => onCambiar(finMs + 15000)}>+15</button>
          </>
        )}
        <button type="button" className="h-12 rounded-2xl bg-white/20 px-4 font-semibold" onClick={onCerrar}>
          {listo ? 'OK' : 'Saltar'}
        </button>
      </div>
    </div>
  );
}

function Cronometro({ desde }: { desde: number }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((ahora - desde) / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return <span className="font-mono text-2xl font-bold tabular-nums">{mm}:{ss}</span>;
}

const resumenSeries = (series: SerieRegistrada[], unidad: Perfil['unidadPeso']) =>
  series.map((s) => `${formatearPeso(s.pesoKg, unidad)} × ${s.reps}${s.rir !== undefined ? ` (RIR ${s.rir})` : ''}`).join(' · ');

function BloqueEjercicio({
  ejercicio,
  todos,
  equipo,
  entrenamiento,
  series,
  perfil,
  alRegistrar,
}: {
  ejercicio: Ejercicio;
  todos: Ejercicio[];
  equipo: Equipo[];
  entrenamiento: RegistroEntrenamiento;
  series: SerieRegistrada[];
  perfil: Perfil;
  alRegistrar: (segundosDescanso: number) => void;
}) {
  const anteriores = useLiveQuery(() => db.series.where({ ejercicioId: ejercicio.id }).toArray(), [ejercicio.id]) ?? [];
  const ultima = ultimaVez(anteriores, entrenamiento.id);
  const corporal = ejercicio.carga === 'corporal' || ejercicio.carga === 'bandas';
  const compuesto = ejercicio.compuesto;
  const pres = prescripcionBase(perfil.objetivo, perfil.nivel, compuesto);
  const zona = ZONAS_CARGA[perfil.objetivo];
  const repsObjetivo = compuesto || !zona.repsAislamiento ? zona.reps : zona.repsAislamiento;
  const rm = mejorUnoRM(series);

  // Sugerencia de hoy: reglas de progresión sobre la última sesión anterior.
  const decision: Decision = useMemo(() => {
    const sesiones = sesionesAnteriores(anteriores, entrenamiento.id);
    const ultimas = sesiones[0] ?? [];
    return decidirProgresion({
      series: ultimas.map((s) => ({ pesoKg: s.pesoKg, reps: s.reps, rir: s.rir })),
      repsObjetivo,
      rirObjetivo: pres.rir,
      doble: perfil.nivel !== 'principiante',
      zona: ejercicio.zona === 'core' ? 'torso' : ejercicio.zona,
      carga: ejercicio.carga,
      fallosSeguidos: fallosSeguidos(sesiones.map((ses) => ses.map((s) => ({ pesoKg: s.pesoKg, reps: s.reps, rir: s.rir }))), repsObjetivo.min, pres.rir),
      unidad: perfil.unidadPeso,
    });
  }, [anteriores, entrenamiento.id, repsObjetivo, pres.rir, perfil.nivel, perfil.unidadPeso, ejercicio]);
  const formato = (kg: number) => formatearPeso(kg, perfil.unidadPeso);
  const sugerencia = textoDecision(decision, formato, `${repsObjetivo.min}–${repsObjetivo.max} reps`);

  // Valores de los campos: lo que escribes, o si no escribes nada, la última serie de hoy,
  // y si no hay, la sugerencia de hoy. Así no depende de cuándo llega el historial.
  const base = series.at(-1);
  const pesoSugerido = decision.accion === 'subir_peso' || decision.accion === 'bajar_peso' ? decision.pesoKg : ultima[0]?.pesoKg;
  const repsSugeridas = decision.accion === 'subir_reps' ? decision.repsObjetivo : (ultima[0]?.reps ?? repsObjetivo.min);
  const [pesoEscrito, setPesoEscrito] = useState<number | undefined>(undefined);
  const [repsEscritas, setRepsEscritas] = useState<number | undefined>(undefined);
  const [rirEscrito, setRirEscrito] = useState<number | undefined>(undefined);
  const pesoKg = pesoEscrito ?? base?.pesoKg ?? pesoSugerido;
  const reps = repsEscritas ?? base?.reps ?? repsSugeridas;
  const rir = rirEscrito ?? base?.rir ?? pres.rir;
  const setPesoKg = setPesoEscrito;
  const setReps = setRepsEscritas;
  const setRir = setRirEscrito;
  const [cambiar, setCambiar] = useState(false);
  const [menu, setMenu] = useState(false);
  const [verEjemplo, setVerEjemplo] = useState(false);

  const registrar = async () => {
    if (!reps) return;
    await guardarSerie({
      entrenamientoId: entrenamiento.id,
      ejercicioId: ejercicio.id,
      fecha: entrenamiento.fecha,
      orden: (series.at(-1)?.orden ?? -1) + 1,
      pesoKg: pesoKg ?? 0,
      reps,
      rir,
    });
    setPesoEscrito(undefined);
    setRepsEscritas(undefined);
    setRirEscrito(undefined);
    alRegistrar(pres.descansoSeg);
  };

  return (
    <Tarjeta>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{ejercicio.nombre}</h2>
          {ultima.length > 0 ? (
            <>
              <p className="text-sm font-semibold text-acento-oscuro dark:text-acento">Hoy: {sugerencia}</p>
              <p className="text-sm text-zinc-500">Última vez: {resumenSeries(ultima, perfil.unidadPeso)}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-acento-oscuro dark:text-acento">
              Primera vez: empieza con un peso que te deje {pres.rir} reps en reserva
            </p>
          )}
          <p className="text-xs text-zinc-500">
            Meta: {pres.series} series × {repsObjetivo.min}–{repsObjetivo.max} reps · RIR {pres.rir} · descanso {Math.round(pres.descansoSeg / 60 * 10) / 10} min
          </p>
        </div>
        <button type="button" onClick={() => setMenu(!menu)} className="h-10 w-10 shrink-0 rounded-full bg-zinc-100 text-xl dark:bg-zinc-800" aria-label="Opciones">
          ⋯
        </button>
      </div>

      {menu && (
        <div className="mb-3 grid grid-cols-2 gap-2">
          <Boton variante="secundario" onClick={() => { setCambiar(true); setMenu(false); }}>Cambiar</Boton>
          <Boton variante="secundario" onClick={() => quitarEjercicio(entrenamiento.id, ejercicio.id)}>Quitar</Boton>
        </div>
      )}

      <button type="button" onClick={() => setVerEjemplo(!verEjemplo)} className="mb-2 text-sm font-semibold text-acento-oscuro dark:text-acento">
        {verEjemplo ? 'Ocultar ejemplo' : 'Ver ejemplo'}
      </button>
      {verEjemplo && (
        <div className="mb-3 rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
          <Ejemplo ejercicio={ejercicio} perfil={perfil} compacto />
        </div>
      )}

      {series.length > 0 && (
        <ol className="mb-3 space-y-1">
          {series.map((s, i) => (
            <li key={s.id} className="flex items-center justify-between rounded-xl bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
              <span className="font-mono tabular-nums">
                <span className="mr-2 text-zinc-500">{i + 1}</span>
                {corporal && s.pesoKg === 0 ? '' : `${formatearPeso(s.pesoKg, perfil.unidadPeso)} × `}
                {s.reps} reps{s.rir !== undefined && <span className="text-zinc-500"> · RIR {s.rir}</span>}
              </span>
              <button type="button" onClick={() => borrarSerie(s.id)} className="h-9 w-9 text-zinc-400" aria-label="Borrar serie">
                ✕
              </button>
            </li>
          ))}
        </ol>
      )}

      <div className="grid grid-cols-2 gap-2">
        <CampoPeso kg={pesoKg} unidad={perfil.unidadPeso} onChange={setPesoKg} ariaLabel={corporal ? 'Peso extra' : 'Peso'} />
        <Numero valor={reps} onChange={setReps} sufijo="reps" decimales={0} ariaLabel="Repeticiones" />
      </div>
      <div className="mt-2">
        <p className="mb-1 text-xs text-zinc-500">RIR: repeticiones que te quedaban en reserva</p>
        <Opciones columnas={5} valor={rir} onChange={setRir} opciones={[0, 1, 2, 3, 4].map((n) => ({ valor: n, etiqueta: n === 4 ? '4+' : String(n) }))} />
      </div>
      <Boton className="mt-3 w-full" onClick={registrar} disabled={!reps}>
        Registrar serie {series.length + 1}
      </Boton>
      {rm !== null && !corporal && (
        <p className="mt-2 text-center text-sm text-zinc-500">1RM estimado hoy: {formatearPeso(rm, perfil.unidadPeso, 0)}</p>
      )}

      {cambiar && (
        <SelectorEjercicio
          titulo="Cambiar por"
          ejercicios={sustitutos(ejercicio, todos, { nivel: perfil.nivel })}
          equipo={equipo}
          excluir={entrenamiento.ejercicios}
          onCerrar={() => setCambiar(false)}
          onElegir={async (e) => {
            await reemplazarEjercicio(entrenamiento.id, ejercicio.id, e.id);
            setCambiar(false);
          }}
        />
      )}
    </Tarjeta>
  );
}

function Cardio({ entrenamiento, registros }: { entrenamiento: RegistroEntrenamiento; registros: { id: string; tipo: TipoCardio; minutos: number; intensidad: string }[] }) {
  const [abierto, setAbierto] = useState(false);
  const [tipo, setTipo] = useState<TipoCardio>('caminadora');
  const [minutos, setMinutos] = useState<number | undefined>(20);
  const [intensidad, setIntensidad] = useState<'suave' | 'moderada' | 'intensa'>('moderada');
  return (
    <Tarjeta>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Cardio</h2>
        {!abierto && (
          <button type="button" className="h-10 font-semibold text-acento-oscuro dark:text-acento" onClick={() => setAbierto(true)}>
            + Agregar
          </button>
        )}
      </div>
      {registros.length > 0 && (
        <ul className="mt-2 space-y-1">
          {registros.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-xl bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
              <span>{NOMBRE_CARDIO[c.tipo]} · {c.minutos} min · {c.intensidad}</span>
              <button type="button" className="h-9 w-9 text-zinc-400" aria-label="Borrar" onClick={() => db.cardio.delete(c.id)}>✕</button>
            </li>
          ))}
        </ul>
      )}
      {abierto && (
        <div className="mt-3 space-y-3">
          <Opciones columnas={3} valor={tipo} onChange={setTipo} opciones={(Object.keys(NOMBRE_CARDIO) as TipoCardio[]).map((t) => ({ valor: t, etiqueta: NOMBRE_CARDIO[t] }))} />
          <Numero valor={minutos} onChange={setMinutos} sufijo="min" decimales={0} ariaLabel="Minutos" />
          <Opciones columnas={3} valor={intensidad} onChange={setIntensidad} opciones={[{ valor: 'suave', etiqueta: 'Suave' }, { valor: 'moderada', etiqueta: 'Moderada' }, { valor: 'intensa', etiqueta: 'Intensa' }]} />
          <div className="grid grid-cols-2 gap-2">
            <Boton variante="secundario" onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton disabled={!minutos} onClick={async () => {
              await guardarCardio({ fecha: entrenamiento.fecha, entrenamientoId: entrenamiento.id, tipo, minutos: minutos!, intensidad });
              setAbierto(false);
            }}>Guardar</Boton>
          </div>
        </div>
      )}
    </Tarjeta>
  );
}

