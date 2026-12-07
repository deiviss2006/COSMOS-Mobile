import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as layoutRoute from '../src/app/_layout';
import * as creditsRoute from '../src/app/credits';
import * as indexRoute from '../src/app/index';
import { clearResourceDiagnostics } from '../src/assets/diagnostics';

const routes = { _layout: layoutRoute, index: indexRoute, credits: creditsRoute };

beforeEach(() => {
  clearResourceDiagnostics();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

async function abrirCreditos() {
  await fireEvent.press(screen.getByRole('button', { name: 'Créditos' }));
  await waitFor(() => expect(screen).toHavePathname('/credits'));
}

describe('navegación Centro → Créditos → Atrás (3.2)', () => {
  test('el Centro muestra su encabezado y la acción «Créditos» accesible', async () => {
    await renderRouter(routes);
    expect(await screen.findByRole('header', { name: 'Centro de expedición' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Créditos' })).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  test('abre Créditos, vuelve al centro en un paso y puede abrirlos de nuevo', async () => {
    await renderRouter(routes);
    await abrirCreditos();
    expect(screen.getAllByRole('header', { name: 'Créditos' }).length).toBeGreaterThan(0);
    expect(screen.getByText('Retrato de la Tierra')).toBeOnTheScreen();

    await act(async () => { router.back(); });
    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(screen.getByRole('button', { name: 'Créditos' })).toBeOnTheScreen();

    await abrirCreditos();
  });

  test('si la imagen falla, el texto y el acceso a Créditos siguen disponibles', async () => {
    await renderRouter(routes);
    await fireEvent(screen.getByLabelText('Retrato de la Tierra'), 'error');
    expect(screen.getByText('Retrato de la Tierra no disponible.')).toBeOnTheScreen();
    await abrirCreditos();
  });
});
