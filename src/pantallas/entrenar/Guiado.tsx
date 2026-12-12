import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Ejemplo } from '../../componentes/Ejemplo';
import { Boton, Interruptor, Tarjeta } from '../../componentes/ui';
import { EJERCICIOS_BASE } from '../../datos/semillas/ejercicios';
import { hoyISO } from '../../datos/db';
import { formatearDuracion } from '../../dominio/actividad/gps';
import { duracionSeg, pasosRutina, RUTINAS_GUIADAS } from '../../dominio/actividad/guiados';
import type { Perfil } from '../../dominio/tipos';
import { guardarGuiada } from '../../estado/actividad';
import { usePantallaEncendida } from '../../componentes/pantalla';

const nombre = (id: string) => EJERCICIOS_BASE.find((e) => e.id === id)?.nombre ?? id;

function decir(texto: string, activo: boolean) {
  if (!activo || typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = 'es-ES';
  speechSynthesis.speak(u);
}

/** Reproductor del entrenamiento guiado: cuenta atrás de cada ejercicio y descanso, con voz. */
export default function Guiado({ perfil }: { perfil: Perfil }) {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const rutina = RUTINAS_GUIADAS.find((r) => r.id === id);
  const extra = Number(params.get('extra') ?? 0) || 0;
  const planId = params.get('plan') ?? undefined;
  const pasos = useMemo(() => (rutina ? pasosRutina(rutina, extra) : []), [rutina, extra]);

  const [indice, setIndice] = useState(-1); // -1 = sin empezar
  const [fin, setFin] = useState(0);
  const [pausaRestante, setPausaRestante] = useState<number | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());
  const [voz, setVoz] = useState(true);
  const [terminado, setTerminado] = useState(false);
  const segundosHechos = useRef(0);
  usePantallaEncendida(indice >= 0 && !terminado);

  const paso = pasos[indice];
  const restante = pausaRestante ?? Math.max(0, Math.ceil((fin - ahora) / 1000));

  useEffect(() => {
    if (indice < 0 || terminado || pausaRestante !== null) return;
    const t = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(t);
  }, [indice, terminado, pausaRestante]);

  const irA = (i: number) => {
    if (paso) segundosHechos.current += paso.segundos - restante;
    if (i >= pasos.length) {
      setTerminado(true);
      decir('¡Terminaste! Buen trabajo.', voz);
      if (rutina) void guardarGuiada({ fecha: hoyISO(), rutinaId: rutina.id, segundos: Math.round(segundosHechos.current), planId });
      return;
    }
    const p = pasos[i];
    setIndice(i);
    setPausaRestante(null);
    setFin(Date.now() + p.segundos * 1000);
    setAhora(Date.now());
    decir(p.tipo === 'trabajo' ? `${nombre(p.ejercicioId)}, ${p.segundos} segundos` : `Descansa. Sigue: ${nombre(p.ejercicioId)}`, voz);
  };

  // Al llegar a cero pasa solo al siguiente paso.
  useEffect(() => {
    if (indice >= 0 && !terminado && pausaRestante === null && restante === 0) irA(indice + 1);
    else if (paso?.tipo === 'trabajo' && restante === 3 && pausaRestante === null) decir('Tres', voz);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restante]);

  if (!rutina) return <p>No se encontró este entrenamiento.</p>;
  const ejercicio = paso ? EJERCICIOS_BASE.find((e) => e.id === paso.ejercicioId) : undefined;
  const totalTrabajos = pasos.filter((p) => p.tipo === 'trabajo').length;
  const trabajoActual = pasos.slice(0, indice + 1).filter((p) => p.tipo === 'trabajo').length;

  if (terminado) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">¡Listo!</h1>
        <Tarjeta>
          <p className="text-lg">{rutina.nombre}</p>
          <p className="text-zinc-500">{formatearDuracion(segundosHechos.current)} de trabajo y descanso. Quedó guardado{planId ? ' y avanzaste en tu plan' : ''}.</p>
        </Tarjeta>
        <Boton className="w-full" onClick={() => navegar('/entrenar?ver=guiados')}>Volver</Boton>
      </div>
    );
  }

  if (indice < 0) {
    return (
      <div className="space-y-4 pb-8">
        <button type="button" onClick={() => navegar(-1)} className="text-sm text-zinc-500">‹ Volver</button>
        <h1 className="text-3xl font-bold">{rutina.nombre}</h1>
        <p className="text-zinc-500">
          {Math.round(duracionSeg(pasos) / 60)} min · {rutina.rondas} rondas · {rutina.bloques[0].segundos + extra} s de trabajo por ejercicio
        </p>
        <Tarjeta>
          <ol className="list-decimal space-y-1 pl-5">
            {rutina.bloques.map((b) => <li key={b.ejercicioId}>{nombre(b.ejercicioId)}</li>)}
          </ol>
        </Tarjeta>
        <Tarjeta>
          <Interruptor activo={voz} onChange={setVoz} texto="Indicaciones por voz" detalle="Te dice cada ejercicio y los descansos." />
        </Tarjeta>
        <Boton className="w-full" onClick={() => irA(0)}>Empezar</Boton>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>Ronda {paso.ronda} de {rutina.rondas}</span>
        <span>Ejercicio {trabajoActual} de {totalTrabajos}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full bg-acento" style={{ width: `${(indice / pasos.length) * 100}%` }} />
      </div>

      <Tarjeta className={paso.tipo === 'descanso' ? 'border-2 border-zinc-300 dark:border-zinc-700' : 'border-2 border-acento'}>
        <p className="text-sm font-semibold uppercase text-zinc-500">{paso.tipo === 'trabajo' ? 'Ahora' : 'Descansa · sigue'}</p>
        <h1 className="text-2xl font-bold">{nombre(paso.ejercicioId)}</h1>
        <p className="my-4 text-center font-mono text-7xl font-bold tabular-nums">{restante}</p>
        <div className="grid grid-cols-2 gap-2">
          <Boton
            variante="secundario"
            onClick={() => {
              if (pausaRestante === null) setPausaRestante(restante);
              else {
                setFin(Date.now() + pausaRestante * 1000);
                setAhora(Date.now());
                setPausaRestante(null);
              }
            }}
          >
            {pausaRestante === null ? 'Pausa' : 'Seguir'}
          </Boton>
          <Boton variante="secundario" onClick={() => irA(indice + 1)}>Saltar</Boton>
        </div>
      </Tarjeta>

      {ejercicio && (
        <Tarjeta>
          <Ejemplo ejercicio={ejercicio} perfil={perfil} compacto />
        </Tarjeta>
      )}

      <button type="button" onClick={() => irA(pasos.length)} className="w-full text-sm text-zinc-500">Terminar ahora</button>
    </div>
  );
}
