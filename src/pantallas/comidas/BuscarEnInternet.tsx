import { useEffect, useRef, useState } from 'react';
import { Boton } from '../../componentes/ui';
import { buscarPorCodigo, buscarPorNombre, codigoValido } from '../../datos/openFoodFacts';
import type { Alimento } from '../../dominio/tipos';
import { guardarAlimentoExterno } from '../../estado/comidas';

type Resultado = Omit<Alimento, 'actualizadoEn'>;

const MENSAJE_RED = 'No se pudo conectar. Esta búsqueda necesita internet; tu lista de alimentos sí funciona sin conexión.';

/** Busca en Open Food Facts (por nombre o código de barras) y guarda el elegido en tu lista. */
export function BuscarEnInternet({ texto, onElegir }: { texto: string; onElegir: (a: Alimento) => void }) {
  const [resultados, setResultados] = useState<Resultado[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [escaneando, setEscaneando] = useState(false);

  const correr = async (f: () => Promise<Resultado[]>) => {
    setCargando(true);
    setAviso(null);
    try {
      const r = await f();
      setResultados(r);
      if (r.length === 0) setAviso('No se encontró nada con datos completos. Prueba otro nombre o crea el alimento.');
    } catch {
      setAviso(MENSAJE_RED);
    } finally {
      setCargando(false);
    }
  };

  const porCodigo = (c: string) => correr(async () => {
    const a = await buscarPorCodigo(c);
    return a ? [a] : [];
  });

  const elegir = async (r: Resultado) => onElegir(await guardarAlimentoExterno(r));

  return (
    <div className="mt-4 space-y-3 rounded-3xl bg-white p-4 dark:bg-zinc-900">
      <p className="font-semibold">Buscar en internet</p>
      <p className="text-sm text-zinc-500">Open Food Facts: millones de productos con su etiqueta nutricional. Lo que elijas queda guardado en tu lista.</p>
      {texto.trim().length >= 2 && (
        <Boton variante="secundario" className="w-full" disabled={cargando} onClick={() => correr(() => buscarPorNombre(texto.trim()))}>
          Buscar «{texto.trim()}»
        </Boton>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <input
          inputMode="numeric"
          placeholder="Código de barras"
          aria-label="Código de barras"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
          className="h-14 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg outline-none focus:border-acento dark:border-zinc-800 dark:bg-zinc-900"
        />
        <Boton variante="secundario" disabled={!codigoValido(codigo) || cargando} onClick={() => porCodigo(codigo)}>Buscar</Boton>
      </div>
      {'BarcodeDetector' in window && (
        <Boton variante="secundario" className="w-full" onClick={() => setEscaneando(!escaneando)}>
          {escaneando ? 'Cerrar cámara' : 'Escanear con la cámara'}
        </Boton>
      )}
      {escaneando && (
        <Escaner
          onCodigo={(c) => {
            setEscaneando(false);
            setCodigo(c);
            void porCodigo(c);
          }}
          onError={() => {
            setEscaneando(false);
            setAviso('No se pudo abrir la cámara. Escribe el código a mano.');
          }}
        />
      )}
      {cargando && <p className="text-sm text-zinc-500">Buscando…</p>}
      {aviso && <p className="text-sm text-orange-500">{aviso}</p>}
      {resultados && resultados.length > 0 && (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {resultados.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => elegir(r)} className="flex min-h-16 w-full flex-col py-3 text-left">
                <span className="font-semibold">{r.nombre}</span>
                <span className="text-sm text-zinc-500">
                  {r.kcal} kcal / 100 g · P {r.proteinaG} · C {r.carbohidratoG} · G {r.grasaG}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface Detector {
  detect(fuente: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}

/** Lector de códigos de barras con la cámara (solo en navegadores que traen BarcodeDetector, como Chrome en Android). */
function Escaner({ onCodigo, onError }: { onCodigo: (c: string) => void; onError: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let stream: MediaStream | undefined;
    let activo = true;
    const Clase = (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const detector = new Clase({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (!video.current || !activo) return;
        video.current.srcObject = stream;
        await video.current.play();
        while (activo) {
          const codigos = await detector.detect(video.current);
          const c = codigos.find((x) => codigoValido(x.rawValue));
          if (c) {
            onCodigo(c.rawValue);
            return;
          }
          await new Promise((r) => setTimeout(r, 300));
        }
      } catch {
        if (activo) onError();
      }
    })();
    return () => {
      activo = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <video ref={video} className="aspect-video w-full rounded-2xl bg-black object-cover" muted playsInline />;
}
