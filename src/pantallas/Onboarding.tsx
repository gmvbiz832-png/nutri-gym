import { useState, type ComponentType } from 'react';
import { Boton, Tarjeta } from '../componentes/ui';
import { UNIDADES } from '../config/constantes';
import { metaDiaria } from '../dominio/nutricion/metas';
import { guardarPerfil } from '../estado/perfil';
import {
  datosValidos,
  marcasCompletas,
  SeccionActividad,
  SeccionDatos,
  SeccionDisponibilidad,
  SeccionEquipo,
  SeccionMarcas,
  SeccionNivel,
  SeccionObjetivo,
  SeccionUnidades,
  type Borrador,
  type PropsSeccion,
} from './perfil/secciones';
import { NOMBRE_NIVEL, NOMBRE_OBJETIVO } from './perfil/textos';
import { db, hoyISO, nuevoId } from '../datos/db';

const inicial: Borrador = {
  sexo: 'hombre',
  actividad: 'ligero',
  objetivo: 'perdida_grasa',
  nivel: 'intermedio',
  diasPorSemana: 4,
  minutosPorSesion: 60,
  perfilesEquipo: ['mi-gimnasio'],
  perfilEquipoPrincipal: 'mi-gimnasio',
  horaEntreno: 'manana',
  unidadPeso: UNIDADES.pesoPorDefecto,
  unidadAltura: UNIDADES.alturaPorDefecto,
  tema: 'oscuro',
  cicladoCarbohidratos: false,
  marcas: [],
};

type Paso = { titulo: string; sub?: string; Seccion: ComponentType<PropsSeccion>; valido?: (p: Borrador) => boolean };

const PASOS: Paso[] = [
  { titulo: '¿Qué unidades usas?', sub: 'Puedes cambiarlas cuando quieras en Ajustes.', Seccion: SeccionUnidades },
  { titulo: 'Tus datos', sub: 'Para calcular tus calorías.', Seccion: SeccionDatos, valido: datosValidos },
  { titulo: 'Actividad fuera del gimnasio', Seccion: SeccionActividad },
  { titulo: 'Objetivo principal', Seccion: SeccionObjetivo },
  { titulo: 'Experiencia entrenando', Seccion: SeccionNivel },
  { titulo: 'Tu tiempo', Seccion: SeccionDisponibilidad },
  {
    titulo: 'Equipo disponible',
    sub: '"Mi gimnasio" es el equipo que se ve en tu video.',
    Seccion: SeccionEquipo,
    valido: (p) => p.perfilesEquipo.length > 0,
  },
  {
    titulo: 'Tus marcas (opcional)',
    sub: 'Peso × repeticiones de una serie reciente y exigente. Sirve para calcular tus pesos de inicio.',
    Seccion: SeccionMarcas,
  },
];

export default function Onboarding() {
  const [paso, setPaso] = useState(0);
  const [p, setP] = useState<Borrador>(inicial);
  const [guardando, setGuardando] = useState(false);
  const set = (cambio: Partial<Borrador>) => setP((a) => ({ ...a, ...cambio }));
  const esResumen = paso === PASOS.length;
  const actual = PASOS[paso];

  const terminar = async () => {
    if (!datosValidos(p)) return;
    setGuardando(true);
    const perfil = { ...p, edad: p.edad!, alturaCm: p.alturaCm!, pesoKg: p.pesoKg!, marcas: marcasCompletas(p.marcas) };
    await db.mediciones.add({ id: nuevoId(), actualizadoEn: Date.now(), fecha: hoyISO(), pesoKg: perfil.pesoKg });
    await guardarPerfil(perfil);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6">
      <div className="mb-6 flex gap-1" aria-label={`Paso ${paso + 1} de ${PASOS.length + 1}`}>
        {[...PASOS, null].map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= paso ? 'bg-acento' : 'bg-zinc-300 dark:bg-zinc-800'}`} />
        ))}
      </div>

      {esResumen ? (
        <Resumen p={p} />
      ) : (
        <>
          <h1 className="text-2xl font-bold">{actual.titulo}</h1>
          {actual.sub && <p className="mt-1 text-zinc-500 dark:text-zinc-400">{actual.sub}</p>}
          <div className="mt-6 flex-1">
            <actual.Seccion p={p} set={set} />
          </div>
        </>
      )}

      <div className="sticky bottom-0 mt-6 grid grid-cols-[auto_1fr] gap-2 bg-zinc-50 pt-2 pb-[env(safe-area-inset-bottom)] dark:bg-zinc-950">
        <Boton variante="secundario" onClick={() => setPaso(paso - 1)} disabled={paso === 0 || guardando}>
          Atrás
        </Boton>
        {esResumen ? (
          <Boton onClick={terminar} disabled={guardando}>
            Empezar
          </Boton>
        ) : (
          <Boton onClick={() => setPaso(paso + 1)} disabled={actual.valido ? !actual.valido(p) : false}>
            {paso === PASOS.length - 1 && marcasCompletas(p.marcas).length === 0 ? 'Saltar' : 'Siguiente'}
          </Boton>
        )}
      </div>
    </div>
  );
}

function Resumen({ p }: { p: Borrador }) {
  const meta = metaDiaria(
    { sexo: p.sexo, edad: p.edad!, alturaCm: p.alturaCm!, pesoKg: p.pesoKg! },
    p.actividad,
    p.objetivo,
    p.nivel,
  );
  return (
    <div className="flex-1 space-y-4">
      <h1 className="text-2xl font-bold">Listo</h1>
      <p className="text-zinc-500 dark:text-zinc-400">
        {NOMBRE_OBJETIVO[p.objetivo]} · {NOMBRE_NIVEL[p.nivel]} · {p.diasPorSemana} días de {p.minutosPorSesion} min
      </p>
      <Tarjeta>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Tu meta diaria de comida</p>
        <p className="mt-1 text-4xl font-bold">{meta.kcal.toLocaleString('es')} kcal</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Macro nombre="Proteína" g={meta.proteinaG} />
          <Macro nombre="Carbohidratos" g={meta.carbohidratoG} />
          <Macro nombre="Grasa" g={meta.grasaG} />
        </div>
      </Tarjeta>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Todo esto se puede cambiar después en Ajustes. Las recomendaciones son orientativas y no reemplazan a un
        médico, nutricionista o entrenador.
      </p>
    </div>
  );
}

export function Macro({ nombre, g }: { nombre: string; g: number }) {
  return (
    <div className="rounded-2xl bg-zinc-100 py-3 dark:bg-zinc-800">
      <p className="text-2xl font-bold">{g} g</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{nombre}</p>
    </div>
  );
}
