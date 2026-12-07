import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import * as archiveRoute from '../src/app/archive';
import * as creditsRoute from '../src/app/credits';
import * as explorerRoute from '../src/app/explorer';
import * as indexRoute from '../src/app/index';
import * as laboratoryRoute from '../src/app/laboratory';
import * as layoutRoute from '../src/app/_layout';
import * as odysseyRoute from '../src/app/odyssey';
import * as rendererProbeRoute from '../src/app/renderer-probe';
import * as settingsRoute from '../src/app/settings';
import { clearResourceDiagnostics, getResourceDiagnostics } from '../src/assets/diagnostics';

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

beforeEach(() => {
  clearResourceDiagnostics();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

test('carta y selector accesible cambian la ficha científica del objeto activo', async () => {
  await renderRouter(routes, { initialUrl: '/explorer' });

  expect(await screen.findByText('DESTINO / TIERRA')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Seleccionar Marte' }));

  expect(screen.getByText('DESTINO / MARTE')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: 'Marte' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Marte' }).props.accessibilityState.selected).toBe(true);
});

test('la carta permite seleccionar una región orbital y muestra sus datos', async () => {
  await renderRouter(routes, { initialUrl: '/explorer' });
  await fireEvent.press(screen.getByRole('button', { name: 'Seleccionar Cinturón principal de asteroides' }));

  expect(screen.getByRole('header', { name: 'Cinturón principal de asteroides' })).toBeOnTheScreen();
  expect(screen.getByText('UBICACIÓN')).toBeOnTheScreen();
  expect(screen.getByText('POBLACIÓN')).toBeOnTheScreen();
});

test('una textura fallida conserva la carta, la navegación y la ficha', async () => {
  await renderRouter(routes, { initialUrl: '/explorer' });
  await fireEvent.press(screen.getByRole('button', { name: 'Seleccionar Marte' }));

  await fireEvent(
    screen.getByTestId('planet-texture-marte', { includeHiddenElements: true }),
    'error',
  );

  expect(getResourceDiagnostics()).toContainEqual({ id: 'texture-mars', cause: 'decode' });
  expect(screen.getByText('DESTINO / MARTE')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Seleccionar Marte' })).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Laboratorio orbital' })).toBeOnTheScreen();
  expect(screen.getByText('LECTURAS / DATOS LOCALES')).toBeOnTheScreen();
});

