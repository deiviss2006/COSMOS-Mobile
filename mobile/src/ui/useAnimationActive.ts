import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useAnimationActive(focused: boolean) {
  const [appIsActive, setAppIsActive] = useState(
    AppState.currentState !== 'background',
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setAppIsActive(state === 'active');
    });

    return () => subscription.remove();
  }, []);

  return focused && appIsActive;
}
