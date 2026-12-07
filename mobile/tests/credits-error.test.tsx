import { router } from 'expo-router';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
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

jest.mock('../src/features/credits/Credits', () => ({
  __esModule: true,
  default: () => {
    throw new Error('fallo inducido en Créditos');
  },
}));

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('recuperación ante un error de destino (3.3)', () => {
  test('una excepción en Créditos muestra un mensaje en español y permite volver al centro', async () => {
    await renderRouter(routes);
    await fireEvent.press(screen.getByRole('tab', { name: 'Archivo, configuración y créditos' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Créditos científicos' }));

    expect(await screen.findByText('No se pudieron abrir los créditos.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al centro' }));

    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(await screen.findByRole('header', { name: 'Centro de expedición' })).toBeOnTheScreen();
    expect(router.canGoBack()).toBe(false);
  });
});
