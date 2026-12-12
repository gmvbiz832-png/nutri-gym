import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boton, Opciones, Tarjeta, Titulo } from '../../componentes/ui';
import { usePantallaEncendida } from '../../componentes/pantalla';
import { db, hoyISO } from '../../datos/db';
import { aceptarPunto, distanciaKm, formatearDuracion, formatearRitmo, reducirRuta, ritmoMinKm, rutaASvg, type Punto } from '../../dominio/actividad/gps';
import type { RegistroCardio } from '../../dominio/tipos';
import { guardarCardio } from '../../estado/entrenamiento';
import { NOMBRE_CARDIO } from './textos';

type TipoGps = 'caminata' | 'carrera' | 'bicicleta';
type Estado = 'listo' | 'grabando' | 'pausado' | 'guardar';

/** Cardio al aire libre con GPS: distancia, tiempo, ritmo y la ruta dibujada. */
export default function CardioGps() {
  const navegar = useNavigate();
  const [tipo, setTipo] = useState<TipoGps>('caminata');
  const [estado, setEstado] = useState<Estado>('listo');
  const [ruta, setRuta] = useState<Punto[]>([]);
  const [km, setKm] = useState(0);
  const [segundos, setSegundos] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [intensidad, setIntensidad] = useState<RegistroCardio['intensidad']>('moderada');
  const ultimo = useRef<{ punto: Punto; ms: number } | undefined>(undefined);
  const vigilante = useRef<number | null>(null);
  const recientes = useLiveQuery(() => db.cardio.filter((c) => c.distanciaKm !== undefined).reverse().sortBy('fecha'), []) ?? [];
  usePantallaEncendida(estado === 'grabando');

  // Reloj: suma un segundo mientras graba.
  useEffect(() => {
    if (estado !== 'grabando') return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [estado]);

  const parar = () => {
    if (vigilante.current !== null) navigator.geolocation.clearWatch(vigilante.current);
    vigilante.current = null;
  };
  useEffect(() => parar, []);

  const grabar = () => {
    if (!('geolocation' in navigator)) {
      setError('Este navegador no tiene GPS.');
      return;
    }
    setError(null);
    ultimo.current = undefined; // tras una pausa no se une el tramo
    vigilante.current = navigator.geolocation.watchPosition(
      (pos) => {
        const p: Punto = [pos.coords.latitude, pos.coords.longitude];
        if (!aceptarPunto(ultimo.current, p, pos.timestamp, pos.coords.accuracy)) return;
        if (ultimo.current) {
          const d = distanciaKm(ultimo.current.punto, p);
          setKm((k) => k + d);
        }
        ultimo.current = { punto: p, ms: pos.timestamp };
        setRuta((r) => [...r, p]);
      },
      (e) => setError(e.code === e.PERMISSION_DENIED ? 'Permite la ubicación para esta app en los ajustes del teléfono.' : 'No llega la señal del GPS. Sal a un lugar abierto.'),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    );
    setEstado('grabando');
  };

  const pausar = () => {
    parar();
    setEstado('pausado');
  };

  const guardar = async () => {
    await guardarCardio({
      fecha: hoyISO(),
      tipo,
      minutos: Math.max(1, Math.round(segundos / 60)),
      intensidad,
      distanciaKm: Math.round(km * 100) / 100,
      ruta: reducirRuta(ruta),
    });
    navegar('/entrenar?ver=cardio');
    setEstado('listo');
    setRuta([]);
    setKm(0);
    setSegundos(0);
  };

  const ritmo = ritmoMinKm(km, segundos);
  const velocidad = segundos > 0 ? km / (segundos / 3600) : 0;

  return (
    <div className="space-y-4 pb-8">

      {estado === 'listo' && (
        <Tarjeta>
          <Titulo sub="Deja la app abierta mientras te mueves: con la pantalla bloqueada el teléfono deja de enviar la ubicación.">¿Qué vas a hacer?</Titulo>
          <Opciones columnas={3} valor={tipo} onChange={setTipo} opciones={(['caminata', 'carrera', 'bicicleta'] as TipoGps[]).map((t) => ({ valor: t, etiqueta: NOMBRE_CARDIO[t] }))} />
          <Boton className="mt-4 w-full" onClick={grabar}>Empezar</Boton>
        </Tarjeta>
      )}

      {estado !== 'listo' && (
        <Tarjeta>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Dato valor={km.toFixed(2)} nombre="km" />
            <Dato valor={formatearDuracion(segundos)} nombre="tiempo" />
            <Dato valor={tipo === 'bicicleta' ? velocidad.toFixed(1) : formatearRitmo(ritmo)} nombre={tipo === 'bicicleta' ? 'km/h' : 'min/km'} />
          </div>
          <Mapa ruta={ruta} />
          {estado === 'grabando' && <Boton variante="secundario" className="w-full" onClick={pausar}>Pausar</Boton>}
          {estado === 'pausado' && (
            <div className="grid grid-cols-2 gap-2">
              <Boton onClick={grabar}>Seguir</Boton>
              <Boton variante="secundario" onClick={() => setEstado('guardar')}>Terminar</Boton>
            </div>
          )}
          {estado === 'guardar' && (
            <div className="space-y-3">
              <p className="font-semibold">¿Qué tan duro fue?</p>
              <Opciones columnas={3} valor={intensidad} onChange={setIntensidad} opciones={[{ valor: 'suave', etiqueta: 'Suave' }, { valor: 'moderada', etiqueta: 'Moderada' }, { valor: 'intensa', etiqueta: 'Intensa' }]} />
              <Boton className="w-full" onClick={guardar}>Guardar</Boton>
              <button type="button" className="w-full text-sm text-zinc-500" onClick={() => { setEstado('listo'); setRuta([]); setKm(0); setSegundos(0); }}>Descartar</button>
            </div>
          )}
        </Tarjeta>
      )}

      {error && <p className="text-center text-sm text-orange-500">{error}</p>}

      {estado === 'listo' && recientes.length > 0 && (
        <Tarjeta>
          <Titulo>Tus recorridos</Titulo>
          <ul className="space-y-3">
            {recientes.slice(0, 6).map((c) => (
              <li key={c.id} className="rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
                <p className="font-semibold">
                  {NOMBRE_CARDIO[c.tipo]} · {c.distanciaKm?.toFixed(2)} km · {c.minutos} min
                </p>
                <p className="text-sm text-zinc-500">
                  {new Date(`${c.fecha}T12:00`).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })} · ritmo {formatearRitmo(ritmoMinKm(c.distanciaKm ?? 0, c.minutos * 60))} min/km
                </p>
                {c.ruta && c.ruta.length > 1 && <Mapa ruta={c.ruta} alto={120} />}
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}
    </div>
  );
}

function Dato({ valor, nombre }: { valor: string; nombre: string }) {
  return (
    <div className="rounded-2xl bg-zinc-100 py-3 dark:bg-zinc-800">
      <p className="font-mono text-2xl font-bold tabular-nums">{valor}</p>
      <p className="text-xs text-zinc-500">{nombre}</p>
    </div>
  );
}

function Mapa({ ruta, alto = 200 }: { ruta: Punto[]; alto?: number }) {
  const puntos = rutaASvg(ruta, 320, alto);
  if (!puntos) return <p className="my-4 text-center text-sm text-zinc-500">Buscando señal del GPS…</p>;
  return (
    <svg viewBox={`0 0 320 ${alto}`} className="my-3 w-full" role="img" aria-label="Ruta del recorrido">
      <polyline points={puntos} fill="none" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" className="stroke-acento-oscuro dark:stroke-acento" />
    </svg>
  );
}
