import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boton, Casillas, Tarjeta, Titulo } from '../../componentes/ui';
import { db, nuevoId } from '../../datos/db';
import type { IngredienteReceta, Momento, Paso, Receta } from '../../dominio/tipos';
import { useAlimentos } from '../../estado/comidas';
import { NOMBRE_MOMENTO } from './textos';

const MOMENTOS: Momento[] = ['desayuno', 'almuerzo', 'cena', 'snack', 'preentreno', 'postentreno'];
const CAMPO = 'h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900';

export default function CrearReceta() {
  const navegar = useNavigate();
  const alimentos = [...(useAlimentos() ?? [])].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const [nombre, setNombre] = useState('');
  const [icono, setIcono] = useState('🍽️');
  const [momentos, setMomentos] = useState<Momento[]>(['almuerzo']);
  const [minutos, setMinutos] = useState(15);
  const [porciones, setPorciones] = useState(1);
  const [ingredientes, setIngredientes] = useState<IngredienteReceta[]>([]);
  const [alimentoSel, setAlimentoSel] = useState('');
  const [gramos, setGramos] = useState(100);
  const [pasosTexto, setPasosTexto] = useState('');
  const [utensilios, setUtensilios] = useState('');
  const [error, setError] = useState<string | null>(null);

  const nombreDe = (id: string) => alimentos.find((a) => a.id === id)?.nombre ?? id;

  function agregarIngrediente() {
    if (!alimentoSel || gramos <= 0) return;
    setIngredientes((lista) => [...lista.filter((i) => i.alimentoId !== alimentoSel), { alimentoId: alimentoSel, gramos }]);
    setAlimentoSel('');
    setGramos(100);
  }

  async function guardar() {
    const pasos: Paso[] = pasosTexto.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!nombre.trim()) return setError('Ponle un nombre a la receta.');
    if (momentos.length === 0) return setError('Elige al menos un momento del día.');
    if (ingredientes.length === 0) return setError('Agrega al menos un ingrediente.');
    if (pasos.length === 0) return setError('Escribe al menos un paso (uno por línea).');
    const id = nuevoId();
    const receta: Receta = {
      id,
      actualizadoEn: Date.now(),
      nombre: nombre.trim(),
      icono: icono.trim() || '🍽️',
      momentos,
      minutos,
      dificultad: minutos > 20 ? 'media' : 'facil',
      porciones: Math.max(1, porciones),
      ingredientes,
      utensilios: utensilios.split(',').map((u) => u.trim()).filter(Boolean),
      pasos,
      conservacionDias: 1,
      mealPrep: false,
      sustituciones: [],
      etiquetas: [],
      propia: true,
      favorita: false,
      oculta: false,
    };
    await db.recetas.add(receta);
    navegar(`/comidas/receta/${id}`, { replace: true });
  }

  return (
    <div className="space-y-4 pb-10">
      <button type="button" onClick={() => navegar(-1)} className="text-sm text-zinc-500">‹ Volver</button>
      <h1 className="text-3xl font-bold">Nueva receta</h1>

      <Tarjeta>
        <Titulo>Datos</Titulo>
        <div className="space-y-3">
          <div className="grid grid-cols-[4rem_1fr] gap-2">
            <input aria-label="Icono" value={icono} onChange={(e) => setIcono(e.target.value)} className={`${CAMPO} px-0 text-center text-2xl`} maxLength={4} />
            <input aria-label="Nombre de la receta" placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} className={CAMPO} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm text-zinc-500">Minutos de preparación
              <input type="number" inputMode="numeric" min={1} value={minutos} onChange={(e) => setMinutos(Number(e.target.value))} className={`${CAMPO} mt-1`} />
            </label>
            <label className="text-sm text-zinc-500">Porciones
              <input type="number" inputMode="numeric" min={1} value={porciones} onChange={(e) => setPorciones(Number(e.target.value))} className={`${CAMPO} mt-1`} />
            </label>
          </div>
          <div>
            <p className="mb-2 text-sm text-zinc-500">Momentos del día</p>
            <Casillas
              opciones={MOMENTOS.map((m) => ({ valor: m, etiqueta: NOMBRE_MOMENTO[m] }))}
              valores={momentos}
              onChange={setMomentos}
            />
          </div>
        </div>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Los gramos son crudos o sin cocer, para la porción total de la receta">Ingredientes</Titulo>
        <div className="space-y-3">
          <select aria-label="Alimento" value={alimentoSel} onChange={(e) => setAlimentoSel(e.target.value)} className={CAMPO}>
            <option value="">Elige un alimento</option>
            {alimentos.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input aria-label="Gramos" type="number" inputMode="numeric" min={0} value={gramos} onChange={(e) => setGramos(Number(e.target.value))} className={`${CAMPO} w-32`} />
            <Boton className="flex-1" onClick={agregarIngrediente} disabled={!alimentoSel}>Agregar</Boton>
          </div>
          {ingredientes.length > 0 && (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {ingredientes.map((i) => (
                <li key={i.alimentoId} className="flex items-center justify-between py-2">
                  <span>{nombreDe(i.alimentoId)} · {i.gramos} g</span>
                  <button type="button" onClick={() => setIngredientes((l) => l.filter((x) => x.alimentoId !== i.alimentoId))} className="h-10 rounded-xl px-3 text-sm text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800">Quitar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Tarjeta>

      <Tarjeta>
        <Titulo sub="Un paso por línea">Pasos</Titulo>
        <textarea aria-label="Pasos" rows={6} value={pasosTexto} onChange={(e) => setPasosTexto(e.target.value)} className="w-full rounded-2xl border-2 border-zinc-200 bg-white p-4 text-base outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900" />
        <label className="mt-3 block text-sm text-zinc-500">Utensilios (separados por comas)
          <input value={utensilios} onChange={(e) => setUtensilios(e.target.value)} className={`${CAMPO} mt-1`} />
        </label>
      </Tarjeta>

      {error && <p role="alert" className="rounded-2xl bg-red-100 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
      <Boton className="w-full" onClick={guardar}>Guardar receta</Boton>
    </div>
  );
}
