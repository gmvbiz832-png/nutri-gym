import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Boton, Opciones, Tarjeta, Titulo } from '../../componentes/ui';
import { db } from '../../datos/db';
import type { Perfil } from '../../dominio/tipos';
import { iniciarEntrenamiento, useEntrenamientoActivo } from '../../estado/entrenamiento';
import { NOMBRE_CARDIO } from './textos';

export function useNombresEquipo() {
  return useLiveQuery(async () => Object.fromEntries((await db.perfilesEquipo.toArray()).map((p) => [p.id, p.nombre])), []) ?? {};
}

export default function Entrenar({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const activo = useEntrenamientoActivo();
  const nombresEquipo = useNombresEquipo();
  const [equipoHoy, setEquipoHoy] = useState(perfil.perfilEquipoPrincipal);
  const historial = useLiveQuery(async () => {
    const lista = await db.entrenamientos.orderBy('fecha').reverse().filter((e) => e.fin !== undefined).limit(15).toArray();
    return Promise.all(
      lista.map(async (e) => ({
        e,
        series: await db.series.where({ entrenamientoId: e.id }).count(),
        cardio: await db.cardio.where({ entrenamientoId: e.id }).toArray(),
      })),
    );
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Entrenar</h1>

      {activo ? (
        <Tarjeta className="border-2 border-acento">
          <Titulo sub={`Empezado a las ${new Date(activo.inicio).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`}>
            Tienes un entrenamiento en curso
          </Titulo>
          <Boton className="w-full" onClick={() => navegar(`/entrenar/sesion/${activo.id}`)}>
            Continuar
          </Boton>
        </Tarjeta>
      ) : (
        <Tarjeta>
          <Titulo sub="Elige tus ejercicios sobre la marcha. Tu rutina generada llega en la fase 3.">Entrenamiento libre</Titulo>
          {perfil.perfilesEquipo.length > 1 && (
            <div className="mb-3">
              <p className="mb-1 text-sm font-medium text-zinc-500">¿Dónde entrenas hoy?</p>
              <Opciones
                valor={equipoHoy}
                onChange={setEquipoHoy}
                opciones={perfil.perfilesEquipo.map((id) => ({ valor: id, etiqueta: nombresEquipo[id] ?? id }))}
              />
            </div>
          )}
          <Boton className="w-full" onClick={async () => navegar(`/entrenar/sesion/${await iniciarEntrenamiento(equipoHoy)}`)}>
            Empezar entrenamiento
          </Boton>
        </Tarjeta>
      )}

      <Link to="/entrenar/programa" className="block">
        <Tarjeta className="flex items-center justify-between">
          <span>
            <span className="block text-lg font-semibold">Mi programa</span>
            <span className="block text-sm text-zinc-500">Tu semana según tus días, con descansos por músculo</span>
          </span>
          <span className="text-2xl text-zinc-400">›</span>
        </Tarjeta>
      </Link>

      <Link to="/entrenar/biblioteca" className="block">
        <Tarjeta className="flex items-center justify-between">
          <span>
            <span className="block text-lg font-semibold">Biblioteca de ejercicios</span>
            <span className="block text-sm text-zinc-500">Buscar, ver alternativas, crear y ocultar</span>
          </span>
          <span className="text-2xl text-zinc-400">›</span>
        </Tarjeta>
      </Link>

      <Tarjeta>
        <Titulo>Historial</Titulo>
        {historial?.length ? (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {historial.map(({ e, series, cardio }) => (
              <li key={e.id}>
                <Link to={`/entrenar/sesion/${e.id}`} className="flex min-h-14 items-center justify-between py-2">
                  <span>
                    <span className="block font-semibold">
                      {new Date(`${e.fecha}T12:00`).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                    <span className="block text-sm text-zinc-500">
                      {e.ejercicios.length} ejercicios · {series} series
                      {cardio.length > 0 && ` · ${cardio.map((c) => `${NOMBRE_CARDIO[c.tipo]} ${c.minutos} min`).join(', ')}`}
                      {e.fin && ` · ${Math.round((e.fin - e.inicio) / 60000)} min`}
                    </span>
                  </span>
                  <span className="text-zinc-400">›</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-zinc-500">Todavía no hay entrenamientos registrados.</p>
        )}
      </Tarjeta>
    </div>
  );
}
