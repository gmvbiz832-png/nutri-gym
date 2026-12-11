import { useLiveQuery } from 'dexie-react-hooks';
import { PERFIL } from '../../config/constantes';
import { CampoAltura, CampoPeso, Casillas, Etiqueta, Numero, Opciones } from '../../componentes/ui';
import { db } from '../../datos/db';
import { NOMBRES_EQUIPO, PERFILES_EQUIPO_PREDEFINIDOS } from '../../datos/perfilesEquipo';
import { unoRMEpley } from '../../dominio/entrenamiento/unoRM';
import type { Marca, Perfil } from '../../dominio/tipos';
import { formatearPeso } from '../../dominio/unidades';
import { EJERCICIOS_MARCAS, OPCIONES_ACTIVIDAD, OPCIONES_NIVEL, OPCIONES_OBJETIVO } from './textos';

/** Perfil a medio llenar durante el onboarding. */
export type Borrador = Omit<Perfil, 'id' | 'actualizadoEn' | 'edad' | 'alturaCm' | 'pesoKg'> & {
  edad?: number;
  alturaCm?: number;
  pesoKg?: number;
};

export type PropsSeccion = { p: Borrador; set: (cambio: Partial<Borrador>) => void };

export function SeccionUnidades({ p, set }: PropsSeccion) {
  return (
    <div className="space-y-4">
      <Etiqueta texto="Peso">
        <Opciones
          columnas={2}
          valor={p.unidadPeso}
          onChange={(unidadPeso) => set({ unidadPeso })}
          opciones={[
            { valor: 'lb', etiqueta: 'Libras (lb)' },
            { valor: 'kg', etiqueta: 'Kilos (kg)' },
          ]}
        />
      </Etiqueta>
      <Etiqueta texto="Altura">
        <Opciones
          columnas={2}
          valor={p.unidadAltura}
          onChange={(unidadAltura) => set({ unidadAltura })}
          opciones={[
            { valor: 'pie', etiqueta: 'Pies y pulgadas' },
            { valor: 'cm', etiqueta: 'Centímetros' },
          ]}
        />
      </Etiqueta>
    </div>
  );
}

export function SeccionDatos({ p, set }: PropsSeccion) {
  return (
    <div className="space-y-4">
      <Etiqueta texto="Sexo">
        <Opciones
          columnas={2}
          valor={p.sexo}
          onChange={(sexo) => set({ sexo })}
          opciones={[
            { valor: 'hombre', etiqueta: 'Hombre' },
            { valor: 'mujer', etiqueta: 'Mujer' },
          ]}
        />
      </Etiqueta>
      <Etiqueta texto="Edad">
        <Numero valor={p.edad} onChange={(edad) => set({ edad })} sufijo="años" decimales={0} />
      </Etiqueta>
      <Etiqueta texto="Altura">
        <CampoAltura cm={p.alturaCm} unidad={p.unidadAltura} onChange={(alturaCm) => set({ alturaCm })} />
      </Etiqueta>
      <Etiqueta texto="Peso actual">
        <CampoPeso kg={p.pesoKg} unidad={p.unidadPeso} onChange={(pesoKg) => set({ pesoKg })} />
      </Etiqueta>
    </div>
  );
}

export const datosValidos = (p: Borrador) =>
  p.edad !== undefined &&
  p.edad >= PERFIL.edad.min &&
  p.edad <= PERFIL.edad.max &&
  p.alturaCm !== undefined &&
  p.alturaCm >= PERFIL.alturaCm.min &&
  p.alturaCm <= PERFIL.alturaCm.max &&
  p.pesoKg !== undefined &&
  p.pesoKg >= PERFIL.pesoKg.min &&
  p.pesoKg <= PERFIL.pesoKg.max;

export function SeccionActividad({ p, set }: PropsSeccion) {
  return <Opciones valor={p.actividad} onChange={(actividad) => set({ actividad })} opciones={OPCIONES_ACTIVIDAD} />;
}

export function SeccionObjetivo({ p, set }: PropsSeccion) {
  return <Opciones valor={p.objetivo} onChange={(objetivo) => set({ objetivo })} opciones={OPCIONES_OBJETIVO} />;
}

export function SeccionNivel({ p, set }: PropsSeccion) {
  return <Opciones valor={p.nivel} onChange={(nivel) => set({ nivel })} opciones={OPCIONES_NIVEL} />;
}

export function SeccionDisponibilidad({ p, set }: PropsSeccion) {
  return (
    <div className="space-y-4">
      <Etiqueta texto="Días por semana">
        <Opciones
          columnas={5}
          valor={p.diasPorSemana}
          onChange={(diasPorSemana) => set({ diasPorSemana })}
          opciones={PERFIL.diasPorSemana.map((d) => ({ valor: d, etiqueta: String(d) }))}
        />
      </Etiqueta>
      <Etiqueta texto="Minutos por sesión">
        <Opciones
          columnas={5}
          valor={p.minutosPorSesion}
          onChange={(minutosPorSesion) => set({ minutosPorSesion })}
          opciones={PERFIL.minutosPorSesion.map((m) => ({ valor: m, etiqueta: String(m) }))}
        />
      </Etiqueta>
      <Etiqueta texto="¿Cuándo sueles entrenar?">
        <Opciones
          columnas={3}
          valor={p.horaEntreno}
          onChange={(horaEntreno) => set({ horaEntreno })}
          opciones={[
            { valor: 'manana', etiqueta: 'Mañana' },
            { valor: 'tarde', etiqueta: 'Tarde' },
            { valor: 'noche', etiqueta: 'Noche' },
          ]}
        />
      </Etiqueta>
    </div>
  );
}

export function SeccionEquipo({ p, set }: PropsSeccion) {
  const orden = PERFILES_EQUIPO_PREDEFINIDOS.map((e) => e.id);
  const perfiles = (useLiveQuery(() => db.perfilesEquipo.toArray(), []) ?? []).sort(
    (a, b) => (orden.indexOf(a.id) + 1 || 99) - (orden.indexOf(b.id) + 1 || 99),
  );
  const disponibles = perfiles.filter((e) => p.perfilesEquipo.includes(e.id));
  return (
    <div className="space-y-4">
      <Etiqueta texto="¿Dónde puedes entrenar? (marca todos los que apliquen)">
        <Casillas
          valores={p.perfilesEquipo}
          onChange={(perfilesEquipo) => {
            const principal = perfilesEquipo.includes(p.perfilEquipoPrincipal)
              ? p.perfilEquipoPrincipal
              : (perfilesEquipo[0] ?? '');
            set({ perfilesEquipo, perfilEquipoPrincipal: principal });
          }}
          opciones={perfiles.map((e) => ({
            valor: e.id,
            etiqueta: e.nombre,
            detalle:
              e.equipo.length <= 4
                ? e.equipo.map((q) => NOMBRES_EQUIPO[q]).join(', ')
                : `${e.equipo.length} tipos de equipo: ${e.equipo.slice(0, 3).map((q) => NOMBRES_EQUIPO[q].toLowerCase()).join(', ')}…`,
          }))}
        />
      </Etiqueta>
      {disponibles.length > 1 && (
        <Etiqueta texto="¿Cuál usas normalmente? (puedes cambiarlo cada sesión)">
          <Opciones
            valor={p.perfilEquipoPrincipal}
            onChange={(perfilEquipoPrincipal) => set({ perfilEquipoPrincipal })}
            opciones={disponibles.map((e) => ({ valor: e.id, etiqueta: e.nombre }))}
          />
        </Etiqueta>
      )}
    </div>
  );
}

export function SeccionMarcas({ p, set }: PropsSeccion) {
  const marca = (id: string) => p.marcas.find((m) => m.ejercicio === id);
  const cambiar = (id: string, cambio: Partial<Marca>) => {
    const actual = marca(id) ?? { ejercicio: id, pesoKg: 0, reps: 0 };
    const nueva = { ...actual, ...cambio };
    const resto = p.marcas.filter((m) => m.ejercicio !== id);
    set({ marcas: nueva.pesoKg > 0 || nueva.reps > 0 ? [...resto, nueva] : resto });
  };
  return (
    <div className="space-y-5">
      {EJERCICIOS_MARCAS.map((e) => {
        const m = marca(e.id);
        const rm = m && m.pesoKg > 0 && m.reps > 0 ? unoRMEpley(m.pesoKg, m.reps) : null;
        return (
          <div key={e.id}>
            <p className="mb-1 font-semibold">{e.nombre}</p>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <CampoPeso
                kg={m?.pesoKg || undefined}
                unidad={p.unidadPeso}
                ariaLabel={`Peso en ${e.nombre}`}
                onChange={(pesoKg) => cambiar(e.id, { pesoKg: pesoKg ?? 0 })}
              />
              <span className="text-zinc-500">×</span>
              <Numero
                valor={m?.reps || undefined}
                decimales={0}
                sufijo="reps"
                ariaLabel={`Repeticiones en ${e.nombre}`}
                onChange={(reps) => cambiar(e.id, { reps: reps ?? 0 })}
              />
            </div>
            {m && m.pesoKg > 0 && m.reps > 0 && (
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {rm ? `1RM estimado: ${formatearPeso(rm, p.unidadPeso, 0)}` : 'Con más de 10 reps no se estima el 1RM.'}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Marcas con peso y reps completos (las incompletas no se guardan). */
export const marcasCompletas = (marcas: Marca[]) => marcas.filter((m) => m.pesoKg > 0 && m.reps > 0);
