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

test('switches among the isolated native, Skia, and R3F prototypes with a visible fallback', async () => {
  await renderRouter(routes, { initialUrl: '/renderer-probe' });

  expect(await screen.findByText('RENDERER ACTIVO / NATIVO 2D')).toBeOnTheScreen();
  expect(screen.getByText('MISMA SEMILLA / 0x2026')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('tab', { name: 'SKIA 2.5D' }));
  expect(screen.getByText('RENDERER ACTIVO / SKIA 2.5D')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('tab', { name: 'R3F / GL' }));
  expect(screen.getByText('RENDERER ACTIVO / R3F / GL')).toBeOnTheScreen();
  expect(screen.getByText(/no certifica el contexto GL del dispositivo/i)).toBeOnTheScreen();
});
