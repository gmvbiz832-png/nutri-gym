import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Boton, Casillas, Etiqueta, Opciones } from '../../componentes/ui';
import { db, nuevoId } from '../../datos/db';
import { NOMBRES_EQUIPO } from '../../datos/perfilesEquipo';
import type { Ejercicio, Equipo, Musculo, Patron } from '../../dominio/tipos';
import { tipoCarga, zonaDe } from '../../datos/semillas/ejercicios';
import { sustitutos } from '../../dominio/entrenamiento/sustitucion';
import { NOMBRE_MUSCULO, NOMBRE_NIVEL_CORTO, NOMBRE_PATRON } from './textos';

const vacio: Omit<Ejercicio, 'id' | 'actualizadoEn'> = {
  nombre: '',
  patron: 'aislamiento',
  principales: [],
  secundarios: [],
  equipo: [],
  carga: 'corporal',
  nivel: 'principiante',
  compuesto: false,
  zona: 'torso',
  alternativas: [],
  personalizado: true,
};

export default function EditorEjercicio() {
  const { id = 'nuevo' } = useParams();
  const navegar = useNavigate();
  const existente = useLiveQuery(async (): Promise<Ejercicio | null> => (id === 'nuevo' ? null : ((await db.ejercicios.get(id)) ?? null)), [id]);
  if (existente === undefined) return null;
  return <Formulario inicial={existente ?? { ...vacio, id: '', actualizadoEn: 0 }} onListo={(nuevo) => navegar(`/entrenar/ejercicio/${nuevo}`, { replace: true })} />;
}

function Formulario({ inicial, onListo }: { inicial: Ejercicio; onListo: (id: string) => void }) {
  const navegar = useNavigate();
  const [e, setE] = useState(inicial);
  const set = (c: Partial<Ejercicio>) => setE({ ...e, ...c });
  const musculos = (Object.keys(NOMBRE_MUSCULO) as Musculo[]).map((m) => ({ valor: m, etiqueta: NOMBRE_MUSCULO[m] }));
  const valido = e.nombre.trim() && e.principales.length > 0;

  const guardar = async () => {
    const id = e.id || nuevoId();
    const listo: Ejercicio = {
      ...e,
      id,
      nombre: e.nombre.trim(),
      equipo: e.equipo.length ? e.equipo : ['peso_corporal'],
      carga: tipoCarga(e.equipo),
      compuesto: e.patron !== 'aislamiento' && e.patron !== 'core',
      zona: zonaDe(e.patron, e.principales),
      actualizadoEn: Date.now(),
    };
    if (listo.alternativas.length === 0) {
      listo.alternativas = sustitutos(listo, await db.ejercicios.toArray()).slice(0, 3).map((x) => x.id);
    }
    await db.ejercicios.put(listo);
    onListo(id);
  };

  return (
    <div className="space-y-5 pb-8">
      <button type="button" onClick={() => navegar(-1)} className="text-sm text-zinc-500">‹ Volver</button>
      <h1 className="text-2xl font-bold">{inicial.id ? 'Editar ejercicio' : 'Nuevo ejercicio'}</h1>
      <Etiqueta texto="Nombre">
        <input
          className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
          value={e.nombre}
          onChange={(ev) => set({ nombre: ev.target.value })}
        />
      </Etiqueta>
      <Etiqueta texto="Patrón de movimiento">
        <Opciones columnas={2} valor={e.patron} onChange={(patron: Patron) => set({ patron })} opciones={(Object.keys(NOMBRE_PATRON) as Patron[]).map((p) => ({ valor: p, etiqueta: NOMBRE_PATRON[p] }))} />
      </Etiqueta>
      <Etiqueta texto="Nivel recomendado">
        <Opciones columnas={3} valor={e.nivel} onChange={(nivel) => set({ nivel })} opciones={(['principiante', 'intermedio', 'avanzado'] as const).map((n) => ({ valor: n, etiqueta: NOMBRE_NIVEL_CORTO[n] }))} />
      </Etiqueta>
      <details open={!inicial.id}>
        <summary className="mb-2 font-semibold">Músculos principales ({e.principales.length})</summary>
        <Casillas valores={e.principales} onChange={(principales) => set({ principales, secundarios: e.secundarios.filter((m) => !principales.includes(m)) })} opciones={musculos} />
      </details>
      <details>
        <summary className="mb-2 font-semibold">Músculos secundarios ({e.secundarios.length})</summary>
        <Casillas valores={e.secundarios} onChange={(secundarios) => set({ secundarios })} opciones={musculos.filter((m) => !e.principales.includes(m.valor))} />
      </details>
      <details open={!inicial.id}>
        <summary className="mb-2 font-semibold">Equipo necesario ({e.equipo.length})</summary>
        <Casillas valores={e.equipo} onChange={(equipo) => set({ equipo })} opciones={(Object.keys(NOMBRES_EQUIPO) as Equipo[]).map((q) => ({ valor: q, etiqueta: NOMBRES_EQUIPO[q] }))} />
      </details>
      <div className="grid grid-cols-2 gap-2">
        <Boton variante="secundario" onClick={() => navegar(-1)}>Cancelar</Boton>
        <Boton disabled={!valido} onClick={guardar}>Guardar</Boton>
      </div>
    </div>
  );
}
