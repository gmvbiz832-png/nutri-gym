import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Opciones, Tarjeta, Titulo } from '../../componentes/ui';
import { GENERADOR, NIVELES } from '../../config/constantes';
import { EJERCICIOS_BASE } from '../../datos/semillas/ejercicios';
import { PERFILES_EQUIPO_PREDEFINIDOS } from '../../datos/perfilesEquipo';
import { generarSemana, recuperacionPorGrupo, semanaDeDescarga } from '../../dominio/entrenamiento/generador';
import { semanaMesociclo } from '../../dominio/entrenamiento/mesocicloActual';
import { hoyISO } from '../../datos/db';
import { actualizarPerfil } from '../../estado/perfil';
import { Boton } from '../../componentes/ui';
import type { Perfil } from '../../dominio/tipos';
import { NOMBRE_MUSCULO, NOMBRE_NIVEL_CORTO, NOMBRE_PATRON } from './textos';
import { NOMBRE_OBJETIVO } from '../perfil/textos';
import type { Musculo } from '../../dominio/tipos';
import { useEquipoPorId } from '../../estado/programa';

const METODO_NOMBRE: Record<string, string> = {
  progresion_lineal: 'Progresión lineal',
  doble_progresion: 'Doble progresión',
  ondulante_diaria: 'Periodización ondulante diaria',
  series_rectas: 'Series rectas',
  superserie: 'Superseries',
  drop_set: 'Drop sets',
  tempo: 'Tempo controlado',
};

export default function Programa({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const [dias, setDias] = useState(perfil.diasPorSemana);
  const [minutos, setMinutos] = useState(perfil.minutosPorSesion);
  const [equipoId, setEquipoId] = useState(perfil.perfilEquipoPrincipal);
  const equipo = useEquipoPorId(equipoId);

  const semanas = NIVELES[perfil.nivel].semanasMesociclo;
  const ciclo = perfil.inicioMesocicloISO ? semanaMesociclo(perfil.inicioMesocicloISO, hoyISO(), semanas) : null;
  const descarga = ciclo?.descarga ?? false;
  const plan = useMemo(() => {
    const p = equipo
        ? generarSemana({
            objetivo: perfil.objetivo,
            nivel: perfil.nivel,
            diasPorSemana: dias,
            minutosPorSesion: minutos,
            equipo,
            ejercicios: EJERCICIOS_BASE,
          })
        : null;
    return p && descarga ? semanaDeDescarga(p) : p;
  }, [perfil.objetivo, perfil.nivel, dias, minutos, equipo, descarga]);
  const recuperacion = useMemo(() => (plan ? recuperacionPorGrupo(plan) : []), [plan]);

  return (
    <div className="space-y-4 pb-8">
      <p className="text-zinc-500 dark:text-zinc-400">
        {NOMBRE_OBJETIVO[perfil.objetivo]} · {NOMBRE_NIVEL_CORTO[perfil.nivel]} · {NIVELES[perfil.nivel].semanasMesociclo} semanas, la última de descarga
      </p>

      <Tarjeta className={descarga ? 'border-2 border-acento' : undefined}>
        {ciclo ? (
          <>
            <Titulo sub={descarga ? 'Semana de descarga: menos series y más repeticiones en reserva. La rutina de abajo ya está ajustada.' : `La semana ${semanas} es de descarga. Ciclo número ${ciclo.ciclo}.`}>
              Semana {ciclo.semana} de {semanas}
            </Titulo>
            <div className="mb-3 grid gap-1" style={{ gridTemplateColumns: `repeat(${semanas}, 1fr)` }}>
              {Array.from({ length: semanas }, (_, i) => (
                <span key={i} className={`h-3 rounded-full ${i < ciclo.semana ? 'bg-acento' : 'bg-zinc-200 dark:bg-zinc-800'}`} />
              ))}
            </div>
            <button type="button" className="text-sm text-zinc-500" onClick={() => actualizarPerfil({ inicioMesocicloISO: hoyISO() })}>
              Empezar un ciclo nuevo hoy
            </button>
          </>
        ) : (
          <>
            <Titulo sub={`Tu programa dura ${semanas} semanas y la última es de descarga. Marca el inicio y la app te dirá en qué semana vas.`}>Tu ciclo</Titulo>
            <Boton className="w-full" onClick={() => actualizarPerfil({ inicioMesocicloISO: hoyISO() })}>Empezar ciclo hoy</Boton>
          </>
        )}
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Cambia aquí los días o el tiempo para ver la rutina de nuevo. Lo que pongas en Ajustes queda como valor por defecto.">
          Tu semana
        </Titulo>
        <div className="space-y-3">
          <Opciones columnas={5} valor={dias} onChange={setDias} opciones={[2, 3, 4, 5, 6].map((d) => ({ valor: d, etiqueta: `${d} días` }))} />
          <Opciones columnas={5} valor={minutos} onChange={setMinutos} opciones={[30, 45, 60, 75, 90].map((m) => ({ valor: m, etiqueta: `${m} min` }))} />
          <Opciones
            valor={equipoId}
            onChange={setEquipoId}
            opciones={perfil.perfilesEquipo.map((id) => ({
              valor: id,
              etiqueta: PERFILES_EQUIPO_PREDEFINIDOS.find((p) => p.id === id)?.nombre ?? id,
            }))}
          />
        </div>
      </Tarjeta>

      {!plan && <p className="text-zinc-500">Cargando…</p>}

      {plan && (
        <>
          <CalendarioSemana plan={plan} />

          <Tarjeta>
            <Titulo sub="Días de descanso entre sesiones que entrenan el mismo grupo. Mínimo 1 día completo.">
              Recuperación por músculo
            </Titulo>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {recuperacion.map((r) => (
                <li key={r.grupo} className="flex items-center justify-between py-2">
                  <span>{NOMBRE_MUSCULO[r.grupo as Musculo]}</span>
                  <span className={r.ok ? 'text-zinc-700 dark:text-zinc-300' : 'font-semibold text-red-500'}>
                    {r.diasDescanso.join(' · ')} {r.diasDescanso.length === 1 ? 'día' : 'días'} {r.ok ? '' : '(insuficiente)'}
                  </span>
                </li>
              ))}
            </ul>
          </Tarjeta>

          {plan.sesiones.map((s) => (
            <Tarjeta key={s.nombre}>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold">{s.nombre}</h2>
                <span className="text-sm text-zinc-500">
                  {GENERADOR.diasSemana[s.dia]} · {s.duracionMin} min de {s.minutosObjetivo}
                </span>
              </div>
              {s.ajustes.length > 0 && (
                <p className="mt-1 text-sm text-orange-500">{s.ajustes.join(' · ')}</p>
              )}
              <ol className="mt-3 space-y-2">
                {s.ejercicios.map((e) => (
                  <li key={e.ejercicio.id} className="rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
                    <button
                      type="button"
                      onClick={() => navegar(`/entrenar/ejercicio/${e.ejercicio.id}`)}
                      className="block w-full text-left"
                    >
                      <span className="font-semibold">{e.ejercicio.nombre}</span>
                      <span className="block text-sm text-zinc-500">
                        {NOMBRE_PATRON[e.ejercicio.patron]} · {e.compuesto ? 'compuesto' : 'aislamiento'}
                      </span>
                    </button>
                    <p className="mt-1 font-mono text-sm tabular-nums">
                      {e.prescripcion.series} series × {e.prescripcion.repsMin}–{e.prescripcion.repsMax} reps · RIR {e.prescripcion.rir} ·{' '}
                      {e.prescripcion.pctRM}% 1RM · descanso {Math.round(e.prescripcion.descansoSeg / 60 * 10) / 10} min
                    </p>
                    {e.superserieCon && <p className="text-xs text-acento-oscuro dark:text-acento">Superserie con el siguiente</p>}
                  </li>
                ))}
              </ol>
            </Tarjeta>
          ))}

          {plan.sinEjercicio.length > 0 && (
            <Tarjeta>
              <Titulo sub="Tu equipo no tiene un ejercicio para estos huecos. Agrega equipo en Ajustes o elige otro perfil.">Huecos sin cubrir</Titulo>
              <ul className="list-inside list-disc text-sm">{plan.sinEjercicio.map((x) => <li key={x}>{x}</li>)}</ul>
            </Tarjeta>
          )}

          <Tarjeta>
            <Titulo sub={`Método sugerido para tu nivel. Puedes cambiarlo en una próxima versión.`}>Método</Titulo>
            <p>{METODO_NOMBRE[plan.metodoGeneral] ?? plan.metodoGeneral}</p>
            <p className="mt-2 text-sm text-zinc-500">
              Volumen semanal por músculo: {Object.entries(plan.volumen).map(([g, v]) => `${NOMBRE_MUSCULO[g as Musculo]} ${v}`).join(' · ')}
            </p>
          </Tarjeta>
        </>
      )}
    </div>
  );
}

function CalendarioSemana({ plan }: { plan: ReturnType<typeof generarSemana> }) {
  return (
    <div className="grid grid-cols-7 gap-1 text-center text-xs">
      {GENERADOR.diasSemana.map((nombre, i) => {
        const sesion = plan.sesiones.find((s) => s.dia === i);
        return (
          <div key={nombre} className="flex flex-col items-center gap-1">
            <span className="text-zinc-500">{nombre.slice(0, 2)}</span>
            <span
              className={`grid h-12 w-full place-items-center rounded-xl text-[11px] font-semibold leading-tight ${
                sesion ? 'bg-acento text-zinc-950' : 'bg-zinc-200 text-zinc-400 dark:bg-zinc-800'
              }`}
            >
              {sesion ? sesion.nombre.replace(' A', '').replace(' B', '').replace(' C', '') : 'Libre'}
            </span>
          </div>
        );
      })}
    </div>
  );
}


