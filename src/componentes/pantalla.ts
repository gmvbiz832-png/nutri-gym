import { useEffect } from 'react';

/** Mantiene la pantalla encendida mientras `activo` sea true (si el navegador lo permite). */
export function usePantallaEncendida(activo: boolean) {
  useEffect(() => {
    if (!activo || !('wakeLock' in navigator)) return;
    let bloqueo: WakeLockSentinel | undefined;
    let cancelado = false;
    const pedir = () =>
      navigator.wakeLock
        .request('screen')
        .then((b) => {
          if (cancelado) void b.release();
          else bloqueo = b;
        })
        .catch(() => undefined);
    void pedir();
    const alVolver = () => document.visibilityState === 'visible' && void pedir();
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      cancelado = true;
      document.removeEventListener('visibilitychange', alVolver);
      void bloqueo?.release();
    };
  }, [activo]);
}
