import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/**
 * Impede toques duplos ao abrir outra tela (B-14 / B-09).
 * A trava permanece ativa durante toda a transição e é liberada
 * automaticamente quando a tela volta a receber foco.
 */
export function useNavigationLock() {
  const lockedRef = useRef(false);
  const [isNavigating, setIsNavigating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      lockedRef.current = false;
      setIsNavigating(false);
    }, []),
  );

  const unlock = useCallback(() => {
    lockedRef.current = false;
    setIsNavigating(false);
  }, []);

  const runNavigation = useCallback((action: () => void | Promise<void>) => {
    if (lockedRef.current) return false;
    lockedRef.current = true;
    setIsNavigating(true);

    try {
      const result = action();
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch(() => {
          lockedRef.current = false;
          setIsNavigating(false);
        });
      }
      return true;
    } catch {
      lockedRef.current = false;
      setIsNavigating(false);
      return false;
    }
  }, []);

  return {
    isNavigating,
    lockedRef,
    runNavigation,
    unlock,
  };
}
