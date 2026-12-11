import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Boton, CampoPeso, Tarjeta, Titulo } from '../componentes/ui';
import { db, hoyISO, nuevoId } from '../datos/db';
import { metaDiaria } from '../dominio/nutricion/metas';
import type { Perfil } from '../dominio/tipos';
import { formatearPeso } from '../dominio/unidades';
import { actualizarPerfil } from '../estado/perfil';
import { Macro } from './Onboarding';
import { NOMBRE_OBJETIVO } from './perfil/textos';

export default function Hoy({ perfil }: { perfil: Perfil }) {
  const meta = metaDiaria(perfil, perfil.actividad, perfil.objetivo, perfil.nivel);
  const texto = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = texto.charAt(0).toUpperCase() + texto.slice(1);
  return (
    <div className="space-y-4">
      <header>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{fecha}</p>
        <h1 className="text-3xl font-bold">Hoy</h1>
      </header>

      <Tarjeta>
        <Titulo sub={NOMBRE_OBJETIVO[perfil.objetivo]}>Meta de comida</Titulo>
        <p className="text-4xl font-bold">{meta.kcal.toLocaleString('es')} kcal</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Macro nombre="Proteína" g={meta.proteinaG} />
          <Macro nombre="Carbohidratos" g={meta.carbohidratoG} />
          <Macro nombre="Grasa" g={meta.grasaG} />
        </div>
      </Tarjeta>

      <RegistroPeso perfil={perfil} />

      <Tarjeta>
        <Titulo>Lo que viene</Titulo>
        <p className="text-zinc-500 dark:text-zinc-400">
          Aquí aparecerán tu sesión de entrenamiento del día, tus comidas y las recetas para antes y después de
          entrenar, a medida que avancemos por las fases.
        </p>
      </Tarjeta>
    </div>
  );
}

function RegistroPeso({ perfil }: { perfil: Perfil }) {
  const hoy = hoyISO();
  const medicionHoy = useLiveQuery(() => db.mediciones.where('fecha').equals(hoy).first(), [hoy]);
  const ultimas = useLiveQuery(() => db.mediciones.orderBy('fecha').reverse().limit(7).toArray(), []) ?? [];
  const [kg, setKg] = useState<number | undefined>(undefined);
  const promedio = (() => {
    const pesos = ultimas.map((m) => m.pesoKg).filter((x): x is number => x !== undefined);
    return pesos.length ? pesos.reduce((a, b) => a + b, 0) / pesos.length : undefined;
  })();

  const guardar = async () => {
    if (!kg) return;
    const ahora = Date.now();
    if (medicionHoy) await db.mediciones.update(medicionHoy.id, { pesoKg: kg, actualizadoEn: ahora });
    else await db.mediciones.add({ id: nuevoId(), actualizadoEn: ahora, fecha: hoy, pesoKg: kg });
    await actualizarPerfil({ pesoKg: kg });
    setKg(undefined);
  };

  return (
    <Tarjeta>
      <Titulo
        sub={
          promedio !== undefined
            ? ultimas.length > 1
              ? `Promedio de tus últimos ${ultimas.length} pesajes: ${formatearPeso(promedio, perfil.unidadPeso)}`
              : 'El promedio semanal aparece desde el segundo pesaje.'
            : undefined
        }
      >
        Peso de hoy
      </Titulo>
      {medicionHoy?.pesoKg !== undefined && (
        <p className="mb-3">
          Registrado: <strong>{formatearPeso(medicionHoy.pesoKg, perfil.unidadPeso)}</strong>
        </p>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <CampoPeso kg={kg} unidad={perfil.unidadPeso} onChange={setKg} ariaLabel="Peso de hoy" />
        <Boton onClick={guardar} disabled={!kg}>
          {medicionHoy ? 'Cambiar' : 'Guardar'}
        </Boton>
      </div>
    </Tarjeta>
  );
}
