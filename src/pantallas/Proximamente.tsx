import { Tarjeta } from '../componentes/ui';

export default function Proximamente({ titulo, fase, texto }: { titulo: string; fase: number; texto: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{titulo}</h1>
      <Tarjeta>
        <p className="text-sm font-semibold text-acento-oscuro dark:text-acento">Llega en la fase {fase}</p>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">{texto}</p>
      </Tarjeta>
    </div>
  );
}
