import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'react-native-reanimated';

export type MotionPreference = 'system' | 'reduced';

type MotionContextValue = {
  preference: MotionPreference;
  isReady: boolean;
  error?: string;
  shouldReduceMotion: boolean;
  setPreference: (preference: MotionPreference) => Promise<void>;
};

const storageKey = 'cosmos.motion.preference.v1';
const MotionContext = createContext<MotionContextValue | null>(null);

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const systemReduced = useReducedMotion();
  const [preference, setPreferenceState] = useState<MotionPreference>('system');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(storageKey)
      .then(value => {
        if (!active) return;
        if (value === 'system' || value === 'reduced') {
          setPreferenceState(value);
        } else if (value !== null) {
          setError('La preferencia guardada no es válida; se usará el ajuste del sistema.');
        }
      })
      .catch(() => {
        if (active) setError('No se pudo leer la preferencia de movimiento guardada.');
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const setPreference = useCallback(async (next: MotionPreference) => {
    setPreferenceState(next);
    setError(undefined);
    try {
      await AsyncStorage.setItem(storageKey, next);
    } catch {
      setError('No se pudo guardar la preferencia de movimiento.');
    }
  }, []);

  const value = useMemo<MotionContextValue>(() => ({
    preference,
    isReady,
    error,
    shouldReduceMotion: preference === 'reduced' || systemReduced,
    setPreference,
  }), [error, isReady, preference, setPreference, systemReduced]);

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotionPreference() {
  const value = useContext(MotionContext);
  if (!value) {
    throw new Error('useMotionPreference debe usarse dentro de MotionPreferenceProvider.');
  }
  return value;
}
