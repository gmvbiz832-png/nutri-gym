import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Secciones } from '../../componentes/Secciones';
import Biblioteca from './Biblioteca';
import CardioGps from './CardioGps';
import Guiados from './Guiados';
import Programa from './Programa';
import { Boton, Opciones, Tarjeta, Titulo } from '../../componentes/ui';
import { db } from '../../datos/db';
import type { Perfil } from '../../dominio/tipos';
import { iniciarEntrenamiento, useEntrenamientoActivo } from '../../estado/entrenamiento';
import { NOMBRE_CARDIO } from './textos';

export function useNombresEquipo() {
  return useLiveQuery(async () => Object.fromEntries((await db.perfilesEquipo.toArray()).map((p) => [p.id, p.nombre])), []) ?? {};
}

/** Entrenar: todo en una pantalla, con pestañas. */
export default function Entrenar({ perfil }: { perfil: Perfil }) {
  return (
    <Secciones
      titulo="Entrenar"
      secciones={[
        { id: 'hoy', texto: 'Gym', contenido: () => <Gimnasio perfil={perfil} /> },
        { id: 'programa', texto: 'Programa', contenido: () => <Programa perfil={perfil} /> },
        { id: 'guiados', texto: 'Guiados', contenido: () => <Guiados perfil={perfil} /> },
        { id: 'cardio', texto: 'GPS', contenido: () => <CardioGps /> },
        { id: 'ejercicios', texto: 'Ejercicios', contenido: () => <Biblioteca perfil={perfil} /> },
      ]}
    />
  );
}

function Gimnasio({ perfil }: { perfil: Perfil }) {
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
          <Titulo sub="Elige tus ejercicios sobre la marcha. Tu rutina de la semana está en Programa.">Entrenamiento libre</Titulo>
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
