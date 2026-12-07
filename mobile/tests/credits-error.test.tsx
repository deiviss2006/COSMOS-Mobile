import { router } from 'expo-router';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as creditsRoute from '../src/app/credits';
import * as indexRoute from '../src/app/index';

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
    await renderRouter({ index: indexRoute, credits: creditsRoute });
    await fireEvent.press(screen.getByRole('button', { name: 'Créditos' }));

    expect(await screen.findByText('No se pudieron abrir los créditos.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Volver al centro' }));

    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(await screen.findByRole('header', { name: 'Centro de expedición' })).toBeOnTheScreen();
    expect(router.canGoBack()).toBe(false);
  });
});
