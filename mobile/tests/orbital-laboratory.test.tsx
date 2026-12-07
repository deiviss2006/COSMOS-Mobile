import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import * as archiveRoute from '../src/app/archive';
import * as layoutRoute from '../src/app/_layout';
import * as explorerRoute from '../src/app/explorer';
import * as laboratoryRoute from '../src/app/laboratory';
import * as indexRoute from '../src/app/index';
import * as settingsRoute from '../src/app/settings';
import * as creditsRoute from '../src/app/credits';
import * as odysseyRoute from '../src/app/odyssey';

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

test('compara diámetros en escala común y conserva fórmulas derivadas', async () => {
  await renderRouter(routes, { initialUrl: '/laboratory' });

  expect(await screen.findByText('RELACIÓN')).toBeOnTheScreen();
  expect(screen.getAllByText('D = 2 × R').length).toBeGreaterThan(0);

  await fireEvent.press(screen.getByRole('button', { name: 'PRIMER CUERPO: Venus' }));
  expect(screen.getByText('VENUS')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Intercambiar cuerpos' })).toBeOnTheScreen();
});

test('activa el escáner, selecciona capas y etiqueta la intensidad como ilustrativa', async () => {
  await renderRouter(routes, { initialUrl: '/laboratory' });

  await fireEvent.press(screen.getByRole('button', { name: 'Activar escáner orbital' }));
  expect(screen.getByRole('radio', { name: 'Retícula 15°' })).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('radio', { name: 'Contraste ilustrativo' }));
  expect(screen.getByText(/no representa una medición de intensidad/i)).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: 'Contraste ilustrativo' }).props.accessibilityState.selected)
    .toBe(true);
  expect(screen.getByText(/no representa una medición de intensidad/i)).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Desactivar escáner orbital' }));
  expect(screen.queryByRole('radio', { name: 'Retícula 15°' })).toBeNull();
});
