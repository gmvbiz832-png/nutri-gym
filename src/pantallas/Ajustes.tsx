import { useRef, useState, type ComponentType } from 'react';
import { Boton, Interruptor, Opciones, Tarjeta, Titulo } from '../componentes/ui';
import { descargarJSON, exportarDatos, importarDatos } from '../datos/respaldo';
import { hoyISO } from '../datos/db';
import type { Perfil } from '../dominio/tipos';
import { actualizarPerfil } from '../estado/perfil';
import {
  datosValidos,
  marcasCompletas,
  SeccionActividad,
  SeccionDatos,
  SeccionDisponibilidad,
  SeccionEquipo,
  SeccionMarcas,
  SeccionNivel,
  SeccionObjetivo,
  SeccionUnidades,
  type Borrador,
  type PropsSeccion,
} from './perfil/secciones';

const SECCIONES: { titulo: string; Seccion: ComponentType<PropsSeccion> }[] = [
  { titulo: 'Mis datos', Seccion: SeccionDatos },
  { titulo: 'Objetivo', Seccion: SeccionObjetivo },
  { titulo: 'Experiencia', Seccion: SeccionNivel },
  { titulo: 'Actividad fuera del gimnasio', Seccion: SeccionActividad },
  { titulo: 'Tiempo disponible', Seccion: SeccionDisponibilidad },
  { titulo: 'Equipo', Seccion: SeccionEquipo },
  { titulo: 'Mis marcas', Seccion: SeccionMarcas },
];

export default function Ajustes({ perfil }: { perfil: Perfil }) {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Ajustes</h1>

      <Tarjeta>
        <Titulo>Unidades y apariencia</Titulo>
        <div className="space-y-4">
          <SeccionUnidades p={perfil} set={(c) => actualizarPerfil(c)} />
          <Opciones
            columnas={3}
            valor={perfil.tema}
            onChange={(tema) => actualizarPerfil({ tema })}
            opciones={[
              { valor: 'oscuro', etiqueta: 'Oscuro' },
              { valor: 'claro', etiqueta: 'Claro' },
              { valor: 'sistema', etiqueta: 'Sistema' },
            ]}
          />
          <Interruptor
            activo={perfil.cicladoCarbohidratos}
            onChange={(cicladoCarbohidratos) => actualizarPerfil({ cicladoCarbohidratos })}
            texto="Más carbohidratos los días de entreno"
            detalle="Menos los días de descanso, mismo total semanal."
          />
        </div>
      </Tarjeta>

      {SECCIONES.map((s) => (
        <EditorSeccion key={s.titulo} perfil={perfil} {...s} />
      ))}

      <Respaldo />

      <p className="px-2 pb-4 text-center text-xs text-zinc-500">
        Las recomendaciones de esta app son orientativas y no reemplazan a un médico, nutricionista o entrenador.
      </p>
    </div>
  );
}

/** Cada sección se abre, se edita como borrador y se guarda (así un número a medio escribir no se guarda). */
function EditorSeccion({
  perfil,
  titulo,
  Seccion,
}: {
  perfil: Perfil;
  titulo: string;
  Seccion: ComponentType<PropsSeccion>;
}) {
  const [borrador, setBorrador] = useState<Borrador | null>(null);
  if (!borrador) {
    return (
      <Tarjeta>
        <button type="button" className="flex min-h-12 w-full items-center justify-between" onClick={() => setBorrador(perfil)}>
          <span className="text-lg font-semibold">{titulo}</span>
          <span className="text-acento-oscuro dark:text-acento">Editar</span>
        </button>
      </Tarjeta>
    );
  }
  const valido = datosValidos(borrador) && borrador.perfilesEquipo.length > 0;
  return (
    <Tarjeta>
      <Titulo>{titulo}</Titulo>
      <Seccion p={borrador} set={(c) => setBorrador({ ...borrador, ...c })} />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Boton variante="secundario" onClick={() => setBorrador(null)}>
          Cancelar
        </Boton>
        <Boton
          disabled={!valido}
          onClick={async () => {
            const { edad, alturaCm, pesoKg } = borrador;
            await actualizarPerfil({ ...borrador, edad: edad!, alturaCm: alturaCm!, pesoKg: pesoKg!, marcas: marcasCompletas(borrador.marcas) });
            setBorrador(null);
          }}
        >
          Guardar
        </Boton>
      </div>
    </Tarjeta>
  );
}

function Respaldo() {
  const entrada = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [confirmar, setConfirmar] = useState<unknown>(null);

  const leerArchivo = async (archivo: File) => {
    try {
      setConfirmar(JSON.parse(await archivo.text()));
      setMensaje(null);
    } catch {
      setMensaje({ ok: false, texto: 'No se pudo leer el archivo. ¿Es un .json exportado desde esta app?' });
    }
  };

  return (
    <Tarjeta>
      <Titulo sub="Guarda una copia de todos tus datos o pásalos a otro dispositivo.">Respaldo</Titulo>
      <div className="grid gap-2">
        <Boton
          variante="secundario"
          onClick={async () => descargarJSON(await exportarDatos(), `nutri-gym-${hoyISO()}.json`)}
        >
          Exportar mis datos
        </Boton>
        <Boton variante="secundario" onClick={() => entrada.current?.click()}>
          Importar datos
        </Boton>
        <input
          ref={entrada}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) leerArchivo(f);
            e.target.value = '';
          }}
        />
      </div>
      {confirmar !== null && (
        <div className="mt-4 rounded-2xl bg-red-500/10 p-4">
          <p className="font-semibold">Esto reemplaza todos los datos de este dispositivo. ¿Seguir?</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Boton variante="secundario" onClick={() => setConfirmar(null)}>
              Cancelar
            </Boton>
            <Boton
              variante="peligro"
              onClick={async () => {
                const r = await importarDatos(confirmar);
                setConfirmar(null);
                setMensaje(r.ok ? { ok: true, texto: `Listo: se importaron ${r.registros} registros.` } : { ok: false, texto: r.error });
              }}
            >
              Reemplazar
            </Boton>
          </div>
        </div>
      )}
      {mensaje && (
        <p className={`mt-3 text-sm ${mensaje.ok ? 'text-acento-oscuro dark:text-acento' : 'text-red-500'}`}>{mensaje.texto}</p>
      )}
    </Tarjeta>
  );
}
