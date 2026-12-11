import { useState, type ReactNode } from 'react';
import type { UnidadAltura, UnidadPeso } from '../dominio/tipos';
import { cmAPiesPulgadas, pesoAKg, pesoParaMostrar, piesPulgadasACm, redondear } from '../dominio/unidades';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export function Boton({
  children,
  onClick,
  variante = 'primario',
  disabled,
  type = 'button',
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  variante?: 'primario' | 'secundario' | 'peligro';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        'min-h-14 rounded-2xl px-5 text-lg font-semibold transition active:scale-[0.98] disabled:opacity-40',
        variante === 'primario' && 'bg-acento text-zinc-950',
        variante === 'secundario' && 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100',
        variante === 'peligro' && 'bg-red-600 text-white',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Tarjeta({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-3xl bg-white p-5 shadow-sm dark:bg-zinc-900 dark:shadow-none', className)}>
      {children}
    </section>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="mb-4">
      <h2 className="text-xl font-bold">{children}</h2>
      {sub && <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{sub}</p>}
    </header>
  );
}

export type Opcion<T extends string | number> = { valor: T; etiqueta: string; detalle?: string };

/** Lista de opciones grandes; una sola elegida. */
export function Opciones<T extends string | number>({
  opciones,
  valor,
  onChange,
  columnas = 1,
}: {
  opciones: Opcion<T>[];
  valor: T;
  onChange: (v: T) => void;
  columnas?: 1 | 2 | 3 | 5;
}) {
  const grid = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 5: 'grid-cols-5' }[columnas];
  return (
    <div className={cx('grid gap-2', grid)} role="radiogroup">
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <button
            key={String(o.valor)}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => onChange(o.valor)}
            className={cx(
              'min-h-14 rounded-2xl border-2 px-4 py-3 text-left transition',
              columnas > 1 && 'text-center',
              activo
                ? 'border-acento bg-acento/15'
                : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
            )}
          >
            <span className="block text-base font-semibold">{o.etiqueta}</span>
            {o.detalle && <span className="block text-sm text-zinc-500 dark:text-zinc-400">{o.detalle}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Casillas grandes; varias elegidas. */
export function Casillas<T extends string>({
  opciones,
  valores,
  onChange,
}: {
  opciones: Opcion<T>[];
  valores: T[];
  onChange: (v: T[]) => void;
}) {
  return (
    <div className="grid gap-2">
      {opciones.map((o) => {
        const activo = valores.includes(o.valor);
        return (
          <button
            key={o.valor}
            type="button"
            role="checkbox"
            aria-checked={activo}
            onClick={() => onChange(activo ? valores.filter((v) => v !== o.valor) : [...valores, o.valor])}
            className={cx(
              'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition',
              activo ? 'border-acento bg-acento/15' : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900',
            )}
          >
            <span
              className={cx(
                'grid size-6 shrink-0 place-items-center rounded-md border-2 text-sm font-bold',
                activo ? 'border-acento bg-acento text-zinc-950' : 'border-zinc-400',
              )}
            >
              {activo ? '✓' : ''}
            </span>
            <span>
              <span className="block font-semibold">{o.etiqueta}</span>
              {o.detalle && <span className="block text-sm text-zinc-500 dark:text-zinc-400">{o.detalle}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Etiqueta({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-zinc-600 dark:text-zinc-400">{texto}</span>
      {children}
    </label>
  );
}

const claseInput =
  'h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900';

/** Campo numérico que acepta coma o punto y avisa solo cuando hay un número válido. */
export function Numero({
  valor,
  onChange,
  sufijo,
  decimales = 1,
  placeholder,
  ariaLabel,
}: {
  valor: number | undefined;
  onChange: (v: number | undefined) => void;
  sufijo?: string;
  decimales?: number;
  placeholder?: string;
  ariaLabel?: string;
}) {
  const [texto, setTexto] = useState(valor === undefined ? '' : String(redondear(valor, decimales)));
  // Si el valor cambia desde fuera (por ejemplo, al cambiar de unidad), se actualiza el texto.
  const [anterior, setAnterior] = useState(valor);
  if (valor !== anterior) {
    setAnterior(valor);
    const actual = Number(texto.replace(',', '.'));
    if (valor === undefined ? texto !== '' : Math.abs(actual - valor) > 10 ** -decimales / 2) {
      setTexto(valor === undefined ? '' : String(redondear(valor, decimales)));
    }
  }
  return (
    <div className="relative">
      <input
        className={cx(claseInput, sufijo && 'pr-14')}
        inputMode="decimal"
        type="text"
        value={texto}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.,]/g, '');
          setTexto(t);
          const n = Number(t.replace(',', '.'));
          onChange(t === '' || Number.isNaN(n) ? undefined : n);
        }}
      />
      {sufijo && (
        <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-zinc-500">
          {sufijo}
        </span>
      )}
    </div>
  );
}

/** Peso guardado en kg, mostrado y editado en la unidad del usuario. */
export function CampoPeso({
  kg,
  unidad,
  onChange,
  ariaLabel,
}: {
  kg: number | undefined;
  unidad: UnidadPeso;
  onChange: (kg: number | undefined) => void;
  ariaLabel?: string;
}) {
  return (
    <Numero
      valor={kg === undefined ? undefined : pesoParaMostrar(kg, unidad)}
      onChange={(v) => onChange(v === undefined ? undefined : pesoAKg(v, unidad))}
      sufijo={unidad}
      ariaLabel={ariaLabel}
    />
  );
}

/** Altura guardada en cm; en pies se edita como pies + pulgadas. */
export function CampoAltura({
  cm,
  unidad,
  onChange,
}: {
  cm: number | undefined;
  unidad: UnidadAltura;
  onChange: (cm: number | undefined) => void;
}) {
  if (unidad === 'cm') {
    return <Numero valor={cm} onChange={onChange} sufijo="cm" decimales={0} ariaLabel="Altura en cm" />;
  }
  const { pies, pulgadas } = cm === undefined ? { pies: undefined, pulgadas: undefined } : cmAPiesPulgadas(cm);
  return (
    <div className="grid grid-cols-2 gap-2">
      <Numero
        valor={pies}
        decimales={0}
        sufijo="pies"
        ariaLabel="Pies"
        onChange={(p) => onChange(p === undefined ? undefined : piesPulgadasACm(p, pulgadas ?? 0))}
      />
      <Numero
        valor={pulgadas}
        decimales={0}
        sufijo="pulg"
        ariaLabel="Pulgadas"
        onChange={(i) => onChange(piesPulgadasACm(pies ?? 0, i ?? 0))}
      />
    </div>
  );
}

export function Interruptor({
  activo,
  onChange,
  texto,
  detalle,
}: {
  activo: boolean;
  onChange: (v: boolean) => void;
  texto: string;
  detalle?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onChange(!activo)}
      className="flex min-h-14 w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="block font-semibold">{texto}</span>
        {detalle && <span className="block text-sm text-zinc-500 dark:text-zinc-400">{detalle}</span>}
      </span>
      <span className={cx('relative h-8 w-14 shrink-0 rounded-full transition', activo ? 'bg-acento' : 'bg-zinc-300 dark:bg-zinc-700')}>
        <span className={cx('absolute top-1 size-6 rounded-full bg-white transition', activo ? 'left-7' : 'left-1')} />
      </span>
    </button>
  );
}
