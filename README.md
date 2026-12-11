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

## Estructura

- `src/config/constantes.ts`: todos los números ajustables (zonas de carga, niveles, macros, alertas, incrementos de peso).
- `src/dominio/`: funciones puras de cálculo, cada una con su prueba `*.test.ts`.
- `src/datos/`: base de datos local (Dexie / IndexedDB), perfiles de equipo y respaldo JSON.
- `src/pantallas/`, `src/componentes/`, `src/estado/`: interfaz.

Los pesos se guardan siempre en kg y las alturas en cm; la interfaz convierte a lb o pies si el perfil lo pide.

Cada `push` a `main` corre las pruebas y publica la app en GitHub Pages.

> Las recomendaciones de la app son orientativas y no reemplazan a un médico, nutricionista o entrenador.
