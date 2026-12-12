import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Boton, Tarjeta, Titulo } from '../../componentes/ui';
import { Ejemplo } from '../../componentes/Ejemplo';
import { db } from '../../datos/db';
import { NOMBRES_EQUIPO } from '../../datos/perfilesEquipo';
import { historialUnoRM } from '../../dominio/entrenamiento/historial';
import { tieneEquipo } from '../../dominio/entrenamiento/sustitucion';
import type { Perfil } from '../../dominio/tipos';
import { formatearPeso } from '../../dominio/unidades';
import { useEquipo } from '../../estado/entrenamiento';
import { NOMBRE_MUSCULO, NOMBRE_NIVEL_CORTO, NOMBRE_PATRON } from './textos';

export default function DetalleEjercicio({ perfil }: { perfil: Perfil }) {
  const { id = '' } = useParams();
  const navegar = useNavigate();
  const ejercicio = useLiveQuery(() => db.ejercicios.get(id), [id]);
  const alternativas = useLiveQuery(async () => (ejercicio ? (await db.ejercicios.bulkGet(ejercicio.alternativas)).filter((x) => !!x) : []), [ejercicio]);
  const series = useLiveQuery(() => db.series.where({ ejercicioId: id }).toArray(), [id]) ?? [];
  const equipo = useEquipo(perfil.perfilEquipoPrincipal) ?? [];
  if (ejercicio === undefined) return null;
  if (ejercicio === null) return <p>No se encontró el ejercicio.</p>;
  const historial = historialUnoRM(series).slice(-8).reverse();
  const marca = perfil.marcas.find((m) => m.ejercicio === id);

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => navegar(-1)} className="text-sm text-zinc-500">‹ Volver</button>
      <h1 className="text-2xl font-bold">{ejercicio.nombre}</h1>
      <Tarjeta>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="text-zinc-500">Patrón</dt>
          <dd>{NOMBRE_PATRON[ejercicio.patron]} · {ejercicio.compuesto ? 'compuesto' : 'aislamiento'}</dd>
          <dt className="text-zinc-500">Principales</dt>
          <dd>{ejercicio.principales.map((m) => NOMBRE_MUSCULO[m]).join(', ')}</dd>
          {ejercicio.secundarios.length > 0 && (
            <>
              <dt className="text-zinc-500">Secundarios</dt>
              <dd>{ejercicio.secundarios.map((m) => NOMBRE_MUSCULO[m]).join(', ')}</dd>
            </>
          )}
          <dt className="text-zinc-500">Equipo</dt>
          <dd>
            {ejercicio.equipo.map((e) => NOMBRES_EQUIPO[e]).join(' + ')}
            {!tieneEquipo(ejercicio, equipo) && <span className="block text-sm text-orange-500">No está en tu equipo principal</span>}
          </dd>
          <dt className="text-zinc-500">Nivel</dt>
          <dd>{NOMBRE_NIVEL_CORTO[ejercicio.nivel]}</dd>
        </dl>
        {ejercicio.indicaciones && <p className="mt-3 text-zinc-600 dark:text-zinc-300">{ejercicio.indicaciones}</p>}
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Paso a paso, el error más común y una serie de ejemplo para tu objetivo.">Ejemplo</Titulo>
        <Ejemplo ejercicio={ejercicio} perfil={perfil} />
      </Tarjeta>

      {alternativas && alternativas.length > 0 && (
        <Tarjeta>
          <Titulo>Alternativas</Titulo>
          <ul className="space-y-1">
            {alternativas.map((a) => (
              <li key={a.id}>
                <Link to={`/entrenar/ejercicio/${a.id}`} className="flex min-h-12 items-center justify-between">
                  <span>{a.nombre}</span>
                  <span className={`text-sm ${tieneEquipo(a, equipo) ? 'text-acento-oscuro dark:text-acento' : 'text-zinc-400'}`}>
                    {tieneEquipo(a, equipo) ? 'Tienes el equipo' : 'Sin equipo'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}

      <Tarjeta>
        <Titulo sub="Mejor serie de cada día, con la fórmula de Epley (reps + RIR, hasta 10).">1RM estimado</Titulo>
        {historial.length === 0 && !marca && <p className="text-zinc-500">Todavía no hay registros.</p>}
        {marca && <p className="mb-2 text-sm text-zinc-500">Marca inicial: {formatearPeso(marca.pesoKg, perfil.unidadPeso)} × {marca.reps}</p>}
        <ul className="space-y-1">
          {historial.map((h) => (
            <li key={h.fecha} className="flex justify-between">
              <span className="text-zinc-500">{new Date(`${h.fecha}T12:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span>
              <span className="font-semibold">{formatearPeso(h.unoRM, perfil.unidadPeso, 0)}</span>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <div className="grid grid-cols-2 gap-2">
        <Boton variante="secundario" onClick={() => navegar(`/entrenar/ejercicio/${id}/editar`)}>Editar</Boton>
        <Boton variante="secundario" onClick={() => db.ejercicios.update(id, { oculto: !ejercicio.oculto, actualizadoEn: Date.now() })}>
          {ejercicio.oculto ? 'Mostrar' : 'Ocultar'}
        </Boton>
      </div>
    </div>
  );
}
