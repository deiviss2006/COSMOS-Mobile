
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';

import * as archiveRoute from '../src/app/archive';
import * as layoutRoute from '../src/app/_layout';
import * as explorerRoute from '../src/app/explorer';
import * as laboratoryRoute from '../src/app/laboratory';
import * as indexRoute from '../src/app/index';
import * as settingsRoute from '../src/app/settings';
import * as creditsRoute from '../src/app/credits';
import * as odysseyRoute from '../src/app/odyssey';
import * as rendererProbeRoute from '../src/app/renderer-probe';

const routes = {
  _layout: layoutRoute,
  index: indexRoute,
  archive: archiveRoute,
  settings: settingsRoute,
  credits: creditsRoute,
  explorer: explorerRoute,
  laboratory: laboratoryRoute,
  odyssey: odysseyRoute,
  'renderer-probe': rendererProbeRoute,
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/* =========================================
   COMPARADOR PLANETARIO
========================================= */

describe('Comparador planetario', () => {
  test('compara diámetros en escala común y conserva fórmulas derivadas', async () => {
    await renderRouter(routes, {
      initialUrl: '/laboratory',
    });

    expect(
      await screen.findByText(
        'RELACIÓN DE DIÁMETROS',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('ESCALA COMÚN'),
    ).toBeOnTheScreen();

    expect(
      screen.getAllByText('D = 2 × R').length,
    ).toBeGreaterThan(0);

    expect(
      screen.getByText('Marte / Tierra'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'SEGUNDO CUERPO: Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Cambiar el primer cuerpo.

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Venus',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Venus',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(false);

    expect(
      screen.getByText('Marte / Venus'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Intercambiar cuerpos',
      }),
    ).toBeOnTheScreen();
  });

  test('intercambia los cuerpos y actualiza la relación de diámetros', async () => {
    await renderRouter(routes, {
      initialUrl: '/laboratory',
    });

    expect(
      await screen.findByText('Marte / Tierra'),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Intercambiar cuerpos',
      }),
    );

    expect(
      screen.getByText('Tierra / Marte'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'SEGUNDO CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Recuperar la comparación inicial.

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Intercambiar cuerpos',
      }),
    );

    expect(
      screen.getByText('Marte / Tierra'),
    ).toBeOnTheScreen();
  });

  test('permite comparar un cuerpo consigo mismo', async () => {
    await renderRouter(routes, {
      initialUrl: '/laboratory',
    });

    await fireEvent.press(
      await screen.findByRole('button', {
        name: 'SEGUNDO CUERPO: Tierra',
      }),
    );

    expect(
      screen.getByText('Tierra / Tierra'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(/^1\s*×$/),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'SEGUNDO CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);
  });
});

/* =========================================
   ESCÁNER ORBITAL
========================================= */

describe('Escáner orbital', () => {
  test('activa el escáner, selecciona capas y conserva su carácter ilustrativo', async () => {
    await renderRouter(routes, {
      initialUrl: '/laboratory',
    });

    expect(
      await screen.findByText('EN ESPERA'),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Activar escáner orbital',
      }),
    );

    expect(
      screen.getByText('ESCANEANDO'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('radio', {
        name: 'Retícula 15°',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();

    // Cambiar la capa de observación.

    await fireEvent.press(
      screen.getByRole('radio', {
        name: 'Contraste ilustrativo',
      }),
    );

    expect(
      screen.getByRole('radio', {
        name: 'Contraste ilustrativo',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByText(
        /no constituyen mediciones científicas reales/i,
      ),
    ).toBeOnTheScreen();

    // Regresar a la retícula.

    await fireEvent.press(
      screen.getByRole('radio', {
        name: 'Retícula 15°',
      }),
    );

    expect(
      screen.getByRole('radio', {
        name: 'Retícula 15°',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Desactivar el instrumento.

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Desactivar escáner orbital',
      }),
    );

    expect(
      screen.getByText('EN ESPERA'),
    ).toBeOnTheScreen();

    expect(
      screen.queryByRole('radio', {
        name: 'Retícula 15°',
      }),
    ).toBeNull();
  });

  test('permite cambiar el objetivo del escáner sin modificar el comparador', async () => {
    await renderRouter(routes, {
      initialUrl: '/laboratory',
    });

    expect(
      await screen.findByRole('button', {
        name: 'OBJETO DE OBSERVACIÓN: Tierra',
      }),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'OBJETO DE OBSERVACIÓN: Marte',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'OBJETO DE OBSERVACIÓN: Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'OBJETO DE OBSERVACIÓN: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(false);

    await waitFor(() => {
      expect(
        screen.getByTestId(
          'planet-3d-stage-marte',
          {
            includeHiddenElements: true,
          },
        ),
      ).toBeOnTheScreen();
    });

    // El comparador conserva sus cuerpos.

    expect(
      screen.getByText('Marte / Tierra'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'PRIMER CUERPO: Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'SEGUNDO CUERPO: Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Activar el escáner sobre Marte.

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Activar escáner orbital',
      }),
    );

    expect(
      screen.getByText('ESCANEANDO'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('radio', {
        name: 'Retícula 15°',
      }),
    ).toBeOnTheScreen();
  });
});
