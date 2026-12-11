/** Línea simple en SVG. Los valores se ven al tocar cada punto. */
export function Linea({
  puntos,
  formato,
  altura = 180,
  etiquetaAccesible,
}: {
  puntos: { etiqueta: string; valor: number }[];
  formato: (v: number) => string;
  altura?: number;
  etiquetaAccesible: string;
}) {
  if (puntos.length === 0) return <p className="text-sm text-zinc-500">Aún no hay datos.</p>;
  const W = 320;
  const H = altura;
  const pad = 28;
  const valores = puntos.map((p) => p.valor);
  let min = Math.min(...valores);
  let max = Math.max(...valores);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const x = (i: number) => (puntos.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (puntos.length - 1));
  const y = (v: number) => H - pad - ((v - min) / (max - min)) * (H - 2 * pad);
  const trazo = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={etiquetaAccesible}>
      <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} className="stroke-zinc-300 dark:stroke-zinc-700" />
      {puntos.length > 1 && <path d={trazo} fill="none" strokeWidth={2.5} strokeLinejoin="round" className="stroke-acento-oscuro dark:stroke-acento" />}
      {puntos.map((p, i) => (
        <circle key={`${p.etiqueta}-${i}`} cx={x(i)} cy={y(p.valor)} r={4} className="fill-acento-oscuro dark:fill-acento">
          <title>{`${p.etiqueta}: ${formato(p.valor)}`}</title>
        </circle>
      ))}
      <text x={pad} y={12} className="fill-zinc-500 text-[11px]">{formato(max)}</text>
      <text x={pad} y={H - pad + 14} className="fill-zinc-500 text-[11px]">{puntos[0].etiqueta}</text>
      <text x={W - pad} y={H - pad + 14} textAnchor="end" className="fill-zinc-500 text-[11px]">{puntos[puntos.length - 1].etiqueta}</text>
    </svg>
  );
}

/** Barras horizontales con su valor. */
export function Barras({ items, formato, maximo }: { items: { etiqueta: string; valor: number }[]; formato: (v: number) => string; maximo?: number }) {
  if (items.length === 0) return <p className="text-sm text-zinc-500">Aún no hay datos.</p>;
  const max = maximo ?? Math.max(...items.map((i) => i.valor), 1);
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.etiqueta} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2 text-sm">
          <span className="truncate text-zinc-500 dark:text-zinc-400">{i.etiqueta}</span>
          <span className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <span className="block h-full rounded-full bg-acento" style={{ width: `${Math.min(100, (i.valor / max) * 100)}%` }} />
          </span>
          <span className="tabular-nums font-semibold">{formato(i.valor)}</span>
        </li>
      ))}
    </ul>
  );
}
