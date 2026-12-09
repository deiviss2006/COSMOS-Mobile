import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type GraphicsQuality =
  | "low"
  | "medium"
  | "high";

export type AppPreferences = {
  graphics: GraphicsQuality;
  sound: boolean;
  ambient: boolean;
  vibration: boolean;
  particles: boolean;
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  graphics: "high",
  sound: true,
  ambient: true,
  vibration: true,
  particles: true,
};

const STORAGE_KEY = "cosmos.preferences.v1";

type PreferencesContextValue = {
  preferences: AppPreferences;
  isReady: boolean;
  error: string | null;

  updatePreference: <
    K extends keyof AppPreferences,
  >(
    key: K,
    value: AppPreferences[K],
  ) => Promise<void>;

  resetPreferences: () => Promise<void>;
};

const PreferencesContext =
  createContext<PreferencesContextValue | null>(null);

function normalizePreferences(
  value: unknown,
): AppPreferences {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return { ...DEFAULT_PREFERENCES };
  }

  const saved = value as Partial<AppPreferences>;

  const graphics =
    saved.graphics === "low" ||
    saved.graphics === "medium" ||
    saved.graphics === "high"
      ? saved.graphics
      : DEFAULT_PREFERENCES.graphics;

  return {
    graphics,

    sound:
      typeof saved.sound === "boolean"
        ? saved.sound
        : DEFAULT_PREFERENCES.sound,

    ambient:
      typeof saved.ambient === "boolean"
        ? saved.ambient
        : DEFAULT_PREFERENCES.ambient,

    vibration:
      typeof saved.vibration === "boolean"
        ? saved.vibration
        : DEFAULT_PREFERENCES.vibration,

    particles:
      typeof saved.particles === "boolean"
        ? saved.particles
        : DEFAULT_PREFERENCES.particles,
  };
}

export function AppPreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [preferences, setPreferences] =
    useState<AppPreferences>({
      ...DEFAULT_PREFERENCES,
    });

  const [isReady, setIsReady] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const current = useRef<AppPreferences>({
    ...DEFAULT_PREFERENCES,
  });

  const ready = useRef(false);

  const writeQueue = useRef<Promise<void>>(
    Promise.resolve(),
  );

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const raw = await AsyncStorage.getItem(
          STORAGE_KEY,
        );

        const loaded = raw
          ? normalizePreferences(JSON.parse(raw))
          : { ...DEFAULT_PREFERENCES };

        if (!active) return;

        current.current = loaded;
        setPreferences(loaded);
      } catch {
        if (active) {
          setError(
            "No se pudieron recuperar las preferencias.",
          );
        }
      } finally {
        if (active) {
          ready.current = true;
          setIsReady(true);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  const save = useCallback(
    (next: AppPreferences): Promise<void> => {
      if (!ready.current) {
        return Promise.resolve();
      }

      current.current = next;
      setPreferences(next);

      const operation = writeQueue.current.then(
        async () => {
          try {
            await AsyncStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(next),
            );

            setError(null);
          } catch {
            setError(
              "No se pudieron guardar las preferencias.",
            );
          }
        },
      );

      writeQueue.current = operation;

      return operation;
    },
    [],
  );

  const updatePreference = useCallback(
    <K extends keyof AppPreferences,>(
      key: K,
      value: AppPreferences[K],
    ) => {
      return save({
        ...current.current,
        [key]: value,
      });
    },
    [save],
  );

  const resetPreferences = useCallback(() => {
    return save({
      ...DEFAULT_PREFERENCES,
    });
  }, [save]);

  const contextValue = useMemo(
    () => ({
      preferences,
      isReady,
      error,
      updatePreference,
      resetPreferences,
    }),
    [
      preferences,
      isReady,
      error,
      updatePreference,
      resetPreferences,
    ],
  );

  return (
    <PreferencesContext.Provider
      value={contextValue}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const context = useContext(
    PreferencesContext,
  );

  if (!context) {
    throw new Error(
      "useAppPreferences requiere AppPreferencesProvider.",
    );
  }

  return context;
}