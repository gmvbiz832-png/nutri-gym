import { useState } from 'react';
import { Boton, Numero, Opciones, Tarjeta, Titulo } from '../componentes/ui';
import { hoyISO } from '../datos/db';
import { preparacion, promedio } from '../dominio/actividad/bienestar';
import { guardarBienestar, useBienestar } from '../estado/actividad';

const COLOR = { alta: 'text-acento-oscuro dark:text-acento', media: 'text-amber-500', baja: 'text-orange-500' };

/** Sueño, pulso en reposo y pasos de hoy, con la preparación para entrenar. */
export function TarjetaBienestar() {
  const hoy = hoyISO();
  const registros = useBienestar(15) ?? [];
  const deHoy = registros.find((r) => r.fecha === hoy);
  const fcPromedio = promedio(registros.filter((r) => r.fecha < hoy).slice(-7).map((r) => r.fcReposo));
  const prep = preparacion({ horasSueno: deHoy?.horasSueno, calidadSueno: deHoy?.calidadSueno, fcHoy: deHoy?.fcReposo, fcPromedio });
  const [editando, setEditando] = useState(false);
  const [horas, setHoras] = useState<number | undefined>(undefined);
  const [calidad, setCalidad] = useState(3);
  const [fc, setFc] = useState<number | undefined>(undefined);
  const [pasos, setPasos] = useState<number | undefined>(undefined);

  const abrir = () => {
    setHoras(deHoy?.horasSueno);
    setCalidad(deHoy?.calidadSueno ?? 3);
    setFc(deHoy?.fcReposo);
    setPasos(deHoy?.pasos);
    setEditando(true);
  };

  const guardar = async () => {
    await guardarBienestar(hoy, { horasSueno: horas, calidadSueno: horas !== undefined ? calidad : undefined, fcReposo: fc, pasos: pasos === undefined ? undefined : Math.round(pasos) });
    setEditando(false);
  };

  return (
    <Tarjeta>
      <Titulo sub="Anótalo al despertar (puedes copiarlo de tu reloj).">Sueño y corazón</Titulo>
      {prep ? (
        <div className="mb-3">
          <p className={`text-4xl font-bold ${COLOR[prep.nivel]}`}>{prep.puntos}<span className="text-lg text-zinc-500"> / 100</span></p>
          <p className="font-semibold">{prep.consejo}</p>
          <p className="text-sm text-zinc-500">{prep.motivos.join(' · ')}{deHoy?.pasos !== undefined && ` · ${deHoy.pasos.toLocaleString('es')} pasos`}</p>
          {deHoy?.fcReposo !== undefined && fcPromedio === undefined && <p className="text-sm text-zinc-500">El pulso cuenta desde que tengas registros de días anteriores.</p>}
        </div>
      ) : (
        !editando && <p className="mb-3 text-zinc-500">Anota cómo dormiste y tu pulso en reposo y te diré si hoy conviene entrenar fuerte o suave.</p>
      )}
      {editando ? (
        <div className="space-y-3">
          <Numero valor={horas} onChange={setHoras} sufijo="horas" ariaLabel="Horas de sueño" placeholder="Horas de sueño" />
          <div>
            <p className="mb-1 text-sm font-medium text-zinc-500">¿Qué tal dormiste?</p>
            <Opciones columnas={5} valor={calidad} onChange={setCalidad} opciones={[1, 2, 3, 4, 5].map((n) => ({ valor: n, etiqueta: ['😫', '😕', '😐', '🙂', '😄'][n - 1] }))} />
          </div>
          <Numero valor={fc} onChange={setFc} sufijo="lpm" decimales={0} ariaLabel="Pulso en reposo" placeholder="Pulso en reposo" />
          <Numero valor={pasos} onChange={setPasos} sufijo="pasos" decimales={0} ariaLabel="Pasos de ayer o de hoy" placeholder="Pasos" />
          <div className="grid grid-cols-2 gap-2">
            <Boton onClick={guardar}>Guardar</Boton>
            <Boton variante="secundario" onClick={() => setEditando(false)}>Cancelar</Boton>
          </div>
        </div>
      ) : (
        <Boton variante="secundario" className="w-full" onClick={abrir}>{deHoy ? 'Cambiar' : 'Anotar'}</Boton>
      )}
    </Tarjeta>
  );
}
