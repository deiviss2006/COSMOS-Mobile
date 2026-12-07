import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Reanimated from 'react-native-reanimated';
import * as layoutRoute from '../src/app/_layout';
import * as archiveRoute from '../src/app/archive';
import * as creditsRoute from '../src/app/credits';
import * as explorerRoute from '../src/app/explorer';
import * as indexRoute from '../src/app/index';
import * as laboratoryRoute from '../src/app/laboratory';
import * as odysseyRoute from '../src/app/odyssey';
import * as settingsRoute from '../src/app/settings';
import { clearResourceDiagnostics } from '../src/assets/diagnostics';

const routes = {
  _layout: layoutRoute,
  index: indexRoute,
  explorer: explorerRoute,
  laboratory: laboratoryRoute,
  odyssey: odysseyRoute,
  archive: archiveRoute,
  settings: settingsRoute,
  credits: creditsRoute,
};

beforeEach(async () => {
  await AsyncStorage.clear();
  clearResourceDiagnostics();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

async function abrirCreditos() {
  await fireEvent.press(screen.getByRole('tab', { name: 'Archivo, configuración y créditos' }));
  await waitFor(() => expect(screen).toHavePathname('/archive'));
  await fireEvent.press(screen.getByRole('button', { name: 'Créditos científicos' }));
  await waitFor(() => expect(screen).toHavePathname('/credits'));
}

describe('navegación de módulos y archivo', () => {
  test('el Centro muestra su encabezado y la acción «Créditos» accesible', async () => {
    await renderRouter(routes);
    expect(await screen.findByRole('header', { name: 'Centro de expedición' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Sistemas locales disponibles')).toBeOnTheScreen();
    expect(screen.getByLabelText('Retrato de la Tierra')).toBeOnTheScreen();
    expect(screen.getByText('TELEMETRÍA DE MISIÓN')).toBeOnTheScreen();
    expect(screen.getByText('Nuestro hogar, suspendido en la oscuridad. Una expedición hacia los mundos que aún esperan ser explorados.')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Centro' })).toBeOnTheScreen();
    expect(screen.getAllByRole('tab')).toHaveLength(5);
    expect(screen).toHavePathname('/');
  });

  test('abre Créditos, vuelve al centro en un paso y puede abrirlos de nuevo', async () => {
    await renderRouter(routes);
    await abrirCreditos();
    expect(screen.getAllByRole('header', { name: 'Créditos' }).length).toBeGreaterThan(0);
    expect(screen.getByText('Retrato de la Tierra')).toBeOnTheScreen();

    await act(async () => { router.back(); });
    await waitFor(() => expect(screen).toHavePathname('/archive'));
    expect(screen.getByRole('button', { name: 'Configuración' })).toBeOnTheScreen();

    await abrirCreditos();
  });

  test('los cuatro destinos principales abren sus rutas con selección sincronizada', async () => {
    await renderRouter(routes);

    await fireEvent.press(screen.getByRole('tab', { name: 'Explorador' }));
    await waitFor(() => expect(screen).toHavePathname('/explorer'));
    expect(screen.getByRole('header', { name: 'Explorador' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Explorador' }).props.accessibilityState.selected).toBe(true);

    await fireEvent.press(screen.getByRole('tab', { name: 'Laboratorio orbital' }));
    await waitFor(() => expect(screen).toHavePathname('/laboratory'));
    expect(screen.getByRole('header', { name: 'Laboratorio orbital' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('tab', { name: 'COSMOS Odyssey' }));
    await waitFor(() => expect(screen).toHavePathname('/odyssey'));
    expect(screen.getByRole('header', { name: 'Asteroid Run' })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'COSMOS Odyssey' }).props.accessibilityState.selected).toBe(true);

    await act(async () => { router.back(); });
    await waitFor(() => expect(screen).toHavePathname('/laboratory'));
  });

  test('Archivo abre Configuración y la preferencia reducida persiste al volver', async () => {
    await renderRouter(routes);
    await fireEvent.press(screen.getByRole('tab', { name: 'Archivo, configuración y créditos' }));
    await waitFor(() => expect(screen).toHavePathname('/archive'));
    await fireEvent.press(screen.getByRole('button', { name: 'Configuración' }));
    await waitFor(() => expect(screen).toHavePathname('/settings'));

    const motionSwitch = await screen.findByRole('switch', { name: 'Reducir movimiento decorativo' });
    await fireEvent(motionSwitch, 'valueChange', true);
    await waitFor(() => expect(screen.getByText('Movimiento decorativo reducido.')).toBeOnTheScreen());
    await waitFor(() => expect(AsyncStorage.getItem('cosmos.motion.preference.v1')).resolves.toBe('reduced'));

    await act(async () => { router.back(); });
    await waitFor(() => expect(screen).toHavePathname('/archive'));
    await fireEvent.press(screen.getByRole('button', { name: 'Configuración' }));
    await waitFor(() => expect(screen).toHavePathname('/settings'));
    expect((await screen.findByRole('switch', { name: 'Reducir movimiento decorativo' })).props.value).toBe(true);
  });

  test('si la imagen falla, el texto y el acceso a Créditos siguen disponibles', async () => {
    await renderRouter(routes);
    await fireEvent(screen.getByLabelText('Retrato de la Tierra'), 'error');
    expect(screen.getByText('Retrato de la Tierra no disponible.')).toBeOnTheScreen();
    await abrirCreditos();
  });

  test('el Centro conserva su contenido y navegación con movimiento reducido', async () => {
    jest.spyOn(Reanimated, 'useReducedMotion').mockReturnValue(true);
    await renderRouter(routes);

    expect(await screen.findByRole('header', { name: 'Centro de expedición' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Retrato de la Tierra')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Archivo, configuración y créditos' })).toBeOnTheScreen();
  });
});
