import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SelectorEjercicio } from '../../componentes/ListaEjercicios';
import { Boton, CampoPeso, Numero, Opciones, Tarjeta } from '../../componentes/ui';
import { db } from '../../datos/db';
import { ultimaVez } from '../../dominio/entrenamiento/historial';
import { sustitutos } from '../../dominio/entrenamiento/sustitucion';
import { mejorUnoRM } from '../../dominio/entrenamiento/unoRM';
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

  if (entrenamiento === undefined || !ejercicios) return null;
  if (entrenamiento === null) return <p>No se encontró este entrenamiento.</p>;
  const enCurso = entrenamiento.fin === undefined;
  const porId = Object.fromEntries(ejercicios.map((e) => [e.id, e]));

  return (
    <div className="space-y-4 pb-8">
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
          />
        ) : null,
      )}

      <Boton variante="secundario" className="w-full" onClick={() => setElegir(true)}>
        + Agregar ejercicio
      </Boton>

      <Cardio entrenamiento={entrenamiento} registros={cardio} />

      {enCurso ? (
        <Boton className="w-full" onClick={async () => {
          if (series.length === 0 && cardio.length === 0) await borrarEntrenamiento(entrenamiento.id);
          else await terminarEntrenamiento(entrenamiento.id);
          navegar('/entrenar');
        }}>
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
}: {
  ejercicio: Ejercicio;
  todos: Ejercicio[];
  equipo: Equipo[];
  entrenamiento: RegistroEntrenamiento;
  series: SerieRegistrada[];
  perfil: Perfil;
}) {
  const anteriores = useLiveQuery(() => db.series.where({ ejercicioId: ejercicio.id }).toArray(), [ejercicio.id]) ?? [];
  const ultima = ultimaVez(anteriores, entrenamiento.id);
  const base = series.at(-1) ?? ultima.at(series.length) ?? ultima.at(-1);
  const [pesoKg, setPesoKg] = useState<number | undefined>(base?.pesoKg);
  const [reps, setReps] = useState<number | undefined>(base?.reps);
  const [rir, setRir] = useState<number>(base?.rir ?? 2);
  const [cambiar, setCambiar] = useState(false);
  const [menu, setMenu] = useState(false);
  const rm = mejorUnoRM(series);
  const corporal = ejercicio.carga === 'corporal' || ejercicio.carga === 'bandas';

  // Si cambia la última serie (por ejemplo, al registrar), propone los mismos valores para la siguiente.
  const [ultimaId, setUltimaId] = useState(base?.id);
  if (base?.id !== ultimaId) {
    setUltimaId(base?.id);
    setPesoKg(base?.pesoKg);
    setReps(base?.reps);
    if (base?.rir !== undefined) setRir(base.rir);
  }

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
  };

  return (
    <Tarjeta>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{ejercicio.nombre}</h2>
          {ultima.length > 0 ? (
            <p className="text-sm text-zinc-500">Última vez: {resumenSeries(ultima, perfil.unidadPeso)}</p>
          ) : (
            <p className="text-sm text-zinc-500">Primera vez con este ejercicio</p>
          )}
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
