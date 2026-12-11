import { useNavigate } from 'react-router-dom';
import { ListaEjercicios } from '../../componentes/ListaEjercicios';
import { Boton } from '../../componentes/ui';
import type { Perfil } from '../../dominio/tipos';
import { useEjercicios, useEquipo } from '../../estado/entrenamiento';

export default function Biblioteca({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const ejercicios = useEjercicios(true);
  const equipo = useEquipo(perfil.perfilEquipoPrincipal);
  if (!ejercicios) return null;
  const ocultos = ejercicios.filter((e) => e.oculto).length;
  return (
    <div className="space-y-4">
      <button type="button" onClick={() => navegar('/entrenar')} className="text-sm text-zinc-500">‹ Entrenar</button>
      <h1 className="text-3xl font-bold">Ejercicios</h1>
      <Boton variante="secundario" className="w-full" onClick={() => navegar('/entrenar/ejercicio/nuevo/editar')}>
        + Crear ejercicio
      </Boton>
      <ListaEjercicios
        ejercicios={ejercicios.filter((e) => !e.oculto)}
        equipo={equipo}
        onElegir={(e) => navegar(`/entrenar/ejercicio/${e.id}`)}
      />
      {ocultos > 0 && (
        <details className="rounded-3xl bg-white p-4 dark:bg-zinc-900">
          <summary className="font-semibold">Ocultos ({ocultos})</summary>
          <ul className="mt-2 space-y-1">
            {ejercicios.filter((e) => e.oculto).map((e) => (
              <li key={e.id}>
                <button type="button" className="min-h-12 w-full text-left text-zinc-500" onClick={() => navegar(`/entrenar/ejercicio/${e.id}`)}>
                  {e.nombre}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
