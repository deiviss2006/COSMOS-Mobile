import { act, render } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import * as Reanimated from 'react-native-reanimated';
import { MotionPreferenceProvider } from '../src/ui/MotionPreference';
import { OrbitalSystem } from '../src/ui/OrbitalSystem';
import { SpaceBackground } from '../src/ui/SpaceBackground';

afterEach(() => {
  jest.restoreAllMocks();
});

test('space motion cancels when the app enters the background and when unmounted', async () => {
  let onStateChange: ((state: AppStateStatus) => void) | undefined;
  const remove = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    onStateChange = listener;
    return { remove };
  });
  const cancel = jest.spyOn(Reanimated, 'cancelAnimation');

  const { unmount } = await render(
    <MotionPreferenceProvider><SpaceBackground /></MotionPreferenceProvider>,
  );

  expect(onStateChange).toBeDefined();
  await act(async () => onStateChange?.('background'));
  expect(cancel).toHaveBeenCalled();

  await act(async () => unmount());
  expect(remove).toHaveBeenCalledTimes(1);
});

test('space motion does not start when reduced motion is enabled', async () => {
  jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true);
  const repeat = jest.spyOn(Reanimated, 'withRepeat');

  await render(
    <MotionPreferenceProvider><SpaceBackground /></MotionPreferenceProvider>,
  );

  expect(repeat).not.toHaveBeenCalled();
});

test('orbital motion cancels when its route loses focus', async () => {
  const cancel = jest.spyOn(Reanimated, 'cancelAnimation');
  const { rerender } = await render(
    <MotionPreferenceProvider>
      <OrbitalSystem active><></></OrbitalSystem>
    </MotionPreferenceProvider>,
  );

  await act(async () => {
    rerender(
      <MotionPreferenceProvider>
        <OrbitalSystem active={false}><></></OrbitalSystem>
      </MotionPreferenceProvider>,
    );
  });

  expect(cancel).toHaveBeenCalled();
});
