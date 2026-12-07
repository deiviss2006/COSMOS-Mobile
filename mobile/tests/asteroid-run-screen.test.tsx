import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AppState, type AppStateStatus } from 'react-native';
import * as archiveRoute from '../src/app/archive';
import * as creditsRoute from '../src/app/credits';
import * as explorerRoute from '../src/app/explorer';
import * as indexRoute from '../src/app/index';
import * as laboratoryRoute from '../src/app/laboratory';
import * as layoutRoute from '../src/app/_layout';
import * as odysseyRoute from '../src/app/odyssey';
import * as rendererProbeRoute from '../src/app/renderer-probe';
import * as settingsRoute from '../src/app/settings';

const routes = {
  _layout: layoutRoute,
  index: indexRoute,
  explorer: explorerRoute,
  laboratory: laboratoryRoute,
  odyssey: odysseyRoute,
  archive: archiveRoute,
  settings: settingsRoute,
  credits: creditsRoute,
  'renderer-probe': rendererProbeRoute,
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('inicia, responde a un control accesible y pausa/reanuda la partida', async () => {
  await renderRouter(routes, { initialUrl: '/odyssey' });

  const field = await screen.findByLabelText(/Campo de misión/);
  expect(field.props.accessibilityLabel).toContain('50 por ciento horizontal, 78 por ciento vertical');
  await fireEvent.press(screen.getByRole('button', { name: 'Iniciar misión' }));
  expect(screen.getByText('EN CURSO')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Dirigir nave hacia arriba' }));
  await waitFor(() => {
    expect(screen.getByLabelText(/Campo de misión/).props.accessibilityLabel)
      .toContain('50 por ciento horizontal, 74 por ciento vertical');
  });

  await fireEvent.press(screen.getByRole('button', { name: 'Pausar misión' }));
  expect(screen.getByText('MISIÓN EN PAUSA')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Reanudar misión' }));
  expect(screen.getByText('EN CURSO')).toBeOnTheScreen();
});

test('pausa al pasar a segundo plano y no reanuda automáticamente', async () => {
  const listeners: ((state: AppStateStatus) => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener);
    return { remove: jest.fn() };
  });

  await renderRouter(routes, { initialUrl: '/odyssey' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Iniciar misión' }));

  await act(async () => listeners.forEach(listener => listener('background')));
  expect(screen.getByText('MISIÓN EN PAUSA')).toBeOnTheScreen();

  await act(async () => listeners.forEach(listener => listener('active')));
  expect(screen.getByText('MISIÓN EN PAUSA')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Reanudar misión' })).toBeOnTheScreen();
});
