import { Link, useNavigate } from 'react-router-dom';
import { Boton, Tarjeta, Titulo } from '../../componentes/ui';
import { NOMBRES_EQUIPO } from '../../datos/perfilesEquipo';
import { avancePlan, duracionSeg, pasosRutina, PLANES_GUIADOS, RUTINAS_GUIADAS } from '../../dominio/actividad/guiados';
import type { Perfil } from '../../dominio/tipos';
import { hoyISO } from '../../datos/db';
import { useGuiadas } from '../../estado/actividad';
import { actualizarPerfil } from '../../estado/perfil';

const nombreRutina = (id: string) => RUTINAS_GUIADAS.find((r) => r.id === id)?.nombre ?? id;

/** Entrenamientos guiados con temporizador y planes de varias semanas. */
export default function Guiados({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const hechas = useGuiadas() ?? [];
  const planActivo = PLANES_GUIADOS.find((p) => p.id === perfil.planGuiado?.id);
  const completadasPlan = planActivo ? hechas.filter((h) => h.planId === planActivo.id && h.fecha >= perfil.planGuiado!.inicioISO).length : 0;
  const avance = planActivo ? avancePlan(planActivo, completadasPlan) : null;

  return (
    <div className="space-y-4 pb-8">
      <p className="text-zinc-500 dark:text-zinc-400">La app te dice qué hacer, cuánto tiempo y cuándo descansar, con voz y el ejemplo de cada ejercicio.</p>

      {planActivo && avance && (
        <Tarjeta className="border-2 border-acento">
          <Titulo sub={avance.terminado ? '¡Terminaste el plan!' : `Semana ${avance.semana} de ${planActivo.semanas.length} · sesión ${avance.sesion} de ${planActivo.semanas[0].length}`}>
            {planActivo.nombre}
          </Titulo>
          <div className="mb-3 grid gap-1" style={{ gridTemplateColumns: `repeat(${planActivo.semanas[0].length}, 1fr)` }}>
            {planActivo.semanas.flat().map((id, i) => (
              <span
                key={i}
                title={nombreRutina(id)}
                className={`h-3 rounded-full ${i < avance.hechas ? 'bg-acento' : i === avance.hechas ? 'bg-acento/40' : 'bg-zinc-200 dark:bg-zinc-800'}`}
              />
            ))}
          </div>
          {!avance.terminado && (
            <Boton className="w-full" onClick={() => navegar(`/entrenar/guiado/${avance.rutinaId}?plan=${planActivo.id}&extra=${avance.extraSegundos}`)}>
              Hacer: {nombreRutina(avance.rutinaId)}
            </Boton>
          )}
          <button type="button" className="mt-3 w-full text-sm text-zinc-500" onClick={() => actualizarPerfil({ planGuiado: undefined })}>
            Dejar este plan
          </button>
        </Tarjeta>
      )}

      <Tarjeta>
        <Titulo sub="Avanzas al completar cada sesión; cada semana el trabajo dura unos segundos más.">Planes de varias semanas</Titulo>
        <ul className="space-y-3">
          {PLANES_GUIADOS.map((p) => (
            <li key={p.id} className="rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
              <p className="font-semibold">{p.nombre}</p>
              <p className="text-sm text-zinc-500">{p.descripcion}</p>
              {perfil.planGuiado?.id !== p.id && (
                <button
                  type="button"
                  onClick={() => actualizarPerfil({ planGuiado: { id: p.id, inicioISO: hoyISO() } })}
                  className="mt-2 h-11 rounded-2xl bg-acento px-4 font-semibold text-zinc-950"
                >
                  Empezar plan
                </button>
              )}
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta>
        <Titulo>Sesiones sueltas</Titulo>
        <ul className="space-y-2">
          {RUTINAS_GUIADAS.map((r) => (
            <li key={r.id}>
              <Link to={`/entrenar/guiado/${r.id}`} className="flex min-h-16 items-center justify-between rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
                <span>
                  <span className="block font-semibold">{r.nombre}</span>
                  <span className="block text-sm text-zinc-500">
                    {Math.round(duracionSeg(pasosRutina(r)) / 60)} min · {r.equipo.map((e) => NOMBRES_EQUIPO[e]).join(', ')} · {r.descripcion}
                  </span>
                </span>
                <span className="text-zinc-400">›</span>
              </Link>
            </li>
          ))}
        </ul>
      </Tarjeta>

      {hechas.length > 0 && (
        <Tarjeta>
          <Titulo>Últimas sesiones guiadas</Titulo>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {hechas.slice(0, 8).map((h) => (
              <li key={h.id} className="flex justify-between py-2">
                <span>{nombreRutina(h.rutinaId)}</span>
                <span className="text-sm text-zinc-500">
                  {new Date(`${h.fecha}T12:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' })} · {Math.round(h.segundos / 60)} min
                </span>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
    </div>
  );
}
