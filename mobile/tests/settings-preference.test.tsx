import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as archiveRoute from '../src/app/archive';
import * as layoutRoute from '../src/app/_layout';
import * as explorerRoute from '../src/app/explorer';
import * as indexRoute from '../src/app/index';
import * as laboratoryRoute from '../src/app/laboratory';
import * as odysseyRoute from '../src/app/odyssey';
import * as settingsRoute from '../src/app/settings';
import * as creditsRoute from '../src/app/credits';

const routes = {
  _layout: layoutRoute,
  index: indexRoute,
  archive: archiveRoute,
  settings: settingsRoute,
  credits: creditsRoute,
  explorer: explorerRoute,
  laboratory: laboratoryRoute,
  odyssey: odysseyRoute,
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('recupera un valor guardado inválido y muestra la preferencia del sistema', async () => {
  await AsyncStorage.setItem('cosmos.motion.preference.v1', 'invalid');
  await renderRouter(routes, { initialUrl: '/settings' });

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'La preferencia guardada no es válida; se usará el ajuste del sistema.',
  );
  expect(screen.getByRole('switch', { name: 'Reducir movimiento decorativo' }).props.value).toBe(false);
});

test('expone errores de lectura y escritura del almacenamiento local', async () => {
  jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('lectura fallida'));
  await renderRouter(routes, { initialUrl: '/settings' });

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo leer la preferencia de movimiento guardada.',
  );

  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('escritura fallida'));
  await fireEvent(screen.getByRole('switch', { name: 'Reducir movimiento decorativo' }), 'valueChange', true);
  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo guardar la preferencia de movimiento.',
    );
  });
});
