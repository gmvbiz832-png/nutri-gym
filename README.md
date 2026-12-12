# Nutri Gym

App personal (PWA) que conecta mi entrenamiento con mi alimentación. Funciona sin internet y guarda los datos en el propio dispositivo.

**App:** https://gmvbiz832-png.github.io/nutri-gym/

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm test         # pruebas unitarias (Vitest)
npm run build    # compilación para producción
```

## Pantallas

Cinco pestañas, cada una con sus secciones arriba para no saltar entre páginas:

- **Hoy**: rutina del día, sueño y corazón (preparación para entrenar), meta de comida, sugerencias, ajuste de calorías y peso.
- **Entrenar**: Gym (entreno libre e historial) · Programa (semana y ciclo con descarga) · Guiados (sesiones con temporizador y voz, planes de 4 y 6 semanas) · GPS (cardio al aire libre) · Ejercicios (biblioteca con un ejemplo por ejercicio).
- **Comidas**: Diario (con copiar de ayer y búsqueda en Open Food Facts) · Recetas · Plan (calorías y proteína de cada día) · Compras.
- **Progreso**: Resumen (gráficos) · Retos del mes · Sueño.
- **Ajustes**.

La búsqueda en Open Food Facts y los videos de ejemplo necesitan internet; lo demás funciona sin conexión.

## Estructura

- `src/config/constantes.ts`: todos los números ajustables (zonas de carga, niveles, macros, alertas, incrementos de peso).
- `src/dominio/`: funciones puras de cálculo, cada una con su prueba `*.test.ts`.
- `src/datos/`: base de datos local (Dexie / IndexedDB), perfiles de equipo y respaldo JSON.
- `src/pantallas/`, `src/componentes/`, `src/estado/`: interfaz.

Los pesos se guardan siempre en kg y las alturas en cm; la interfaz convierte a lb o pies si el perfil lo pide.

Cada `push` a `main` corre las pruebas y publica la app en GitHub Pages.

> Las recomendaciones de la app son orientativas y no reemplazan a un médico, nutricionista o entrenador.
