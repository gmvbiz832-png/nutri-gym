import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Ajustes from './pantallas/Ajustes';
import Hoy from './pantallas/Hoy';
import Onboarding from './pantallas/Onboarding';
import Proximamente from './pantallas/Proximamente';
import Biblioteca from './pantallas/entrenar/Biblioteca';
import Comidas from './pantallas/comidas/Comidas';
import Recetas from './pantallas/comidas/Recetas';
import RecetaDetalle from './pantallas/comidas/RecetaDetalle';
import CrearReceta from './pantallas/comidas/CrearReceta';
import PlanSemanal from './pantallas/comidas/PlanSemanal';
import Compras from './pantallas/comidas/Compras';
import DetalleEjercicio from './pantallas/entrenar/DetalleEjercicio';
import EditorEjercicio from './pantallas/entrenar/EditorEjercicio';
import Entrenar from './pantallas/entrenar/Entrenar';
import Sesion from './pantallas/entrenar/Sesion';
import Programa from './pantallas/entrenar/Programa';
import { usePerfil, useTema } from './estado/perfil';

const PESTANAS = [
  { ruta: '/hoy', texto: 'Hoy', icono: '◎' },
  { ruta: '/entrenar', texto: 'Entrenar', icono: '▮▮' },
  { ruta: '/comidas', texto: 'Comidas', icono: '◐' },
  { ruta: '/progreso', texto: 'Progreso', icono: '↗' },
  { ruta: '/ajustes', texto: 'Ajustes', icono: '≡' },
];

export default function App() {
  const perfil = usePerfil();
  useTema(perfil?.tema);

  if (perfil === undefined) return null; // cargando
  if (perfil === null) return <Onboarding />;

  return (
    <div className="mx-auto min-h-dvh max-w-lg">
      <main className="px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-28">
        <Routes>
          <Route path="/hoy" element={<Hoy perfil={perfil} />} />
          <Route path="/entrenar" element={<Entrenar perfil={perfil} />} />
          <Route path="/entrenar/sesion/:id" element={<Sesion perfil={perfil} />} />
          <Route path="/entrenar/biblioteca" element={<Biblioteca perfil={perfil} />} />
          <Route path="/entrenar/programa" element={<Programa perfil={perfil} />} />
          <Route path="/entrenar/ejercicio/:id" element={<DetalleEjercicio perfil={perfil} />} />
          <Route path="/entrenar/ejercicio/:id/editar" element={<EditorEjercicio />} />
          <Route path="/comidas" element={<Comidas perfil={perfil} />} />
          <Route path="/comidas/recetas" element={<Recetas perfil={perfil} />} />
          <Route path="/comidas/receta/nueva" element={<CrearReceta />} />
          <Route path="/comidas/receta/:id" element={<RecetaDetalle />} />
          <Route path="/comidas/plan" element={<PlanSemanal perfil={perfil} />} />
          <Route path="/comidas/compras" element={<Compras />} />
          <Route
            path="/progreso"
            element={
              <Proximamente
                titulo="Progreso"
                fase={8}
                texto="Gráficos de peso, calorías, 1RM, volumen por músculo, proteína y adherencia."
              />
            }
          />
          <Route path="/ajustes" element={<Ajustes perfil={perfil} />} />
          <Route path="*" element={<Navigate to="/hoy" replace />} />
        </Routes>
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PESTANAS.map((p) => (
            <li key={p.ruta}>
              <NavLink
                to={p.ruta}
                className={({ isActive }) =>
                  `flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                    isActive ? 'text-acento-oscuro dark:text-acento' : 'text-zinc-500'
                  }`
                }
              >
                <span className="text-lg leading-none" aria-hidden>
                  {p.icono}
                </span>
                {p.texto}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
