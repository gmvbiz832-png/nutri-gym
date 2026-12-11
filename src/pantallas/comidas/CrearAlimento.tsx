import { useState } from 'react';
import { Boton, Etiqueta, Numero, Opciones } from '../../componentes/ui';
import { guardarAlimento } from '../../estado/comidas';
import type { CategoriaSuper } from '../../dominio/tipos';
import { CATEGORIA_NOMBRE } from '../../estado/comidas';

export function CrearAlimento({ onListo, onCancelar }: { onListo: (id: string) => void; onCancelar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<CategoriaSuper>('despensa');
  const [kcal, setKcal] = useState<number | undefined>();
  const [proteinaG, setP] = useState<number | undefined>();
  const [carbohidratoG, setC] = useState<number | undefined>();
  const [grasaG, setG] = useState<number | undefined>();
  const [porcionG, setPorcion] = useState<number | undefined>(100);
  const valido = nombre.trim() && kcal !== undefined && proteinaG !== undefined && carbohidratoG !== undefined && grasaG !== undefined && porcionG;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-lg space-y-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
        <button type="button" onClick={onCancelar} className="text-sm text-zinc-500">‹ Volver</button>
        <h2 className="text-2xl font-bold">Alimento propio</h2>
        <p className="text-sm text-zinc-500">Escribe los valores por 100 g, como aparecen en la etiqueta.</p>
        <Etiqueta texto="Nombre">
          <input className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Etiqueta>
        <Etiqueta texto="Categoría (para la lista de compras)">
          <Opciones columnas={2} valor={categoria} onChange={setCategoria} opciones={(Object.keys(CATEGORIA_NOMBRE) as CategoriaSuper[]).map((c) => ({ valor: c, etiqueta: CATEGORIA_NOMBRE[c] }))} />
        </Etiqueta>
        <div className="grid grid-cols-2 gap-2">
          <Etiqueta texto="kcal"><Numero valor={kcal} onChange={setKcal} decimales={0} /></Etiqueta>
          <Etiqueta texto="Porción (g)"><Numero valor={porcionG} onChange={setPorcion} decimales={0} /></Etiqueta>
          <Etiqueta texto="Proteína (g)"><Numero valor={proteinaG} onChange={setP} /></Etiqueta>
          <Etiqueta texto="Carbohidratos (g)"><Numero valor={carbohidratoG} onChange={setC} /></Etiqueta>
          <Etiqueta texto="Grasa (g)"><Numero valor={grasaG} onChange={setG} /></Etiqueta>
        </div>
        <Boton
          className="w-full"
          disabled={!valido}
          onClick={async () => {
            const id = crypto.randomUUID();
            await guardarAlimento({ id, nombre: nombre.trim(), categoria, kcal: kcal!, proteinaG: proteinaG!, carbohidratoG: carbohidratoG!, grasaG: grasaG!, porcionG: porcionG!, propio: true });
            onListo(id);
          }}
        >
          Guardar y usar
        </Boton>
      </div>
    </div>
  );
}

