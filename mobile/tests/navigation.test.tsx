
import { router } from 'expo-router';

import {
  act,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';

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
import * as rendererProbeRoute from '../src/app/renderer-probe';

import {
  clearResourceDiagnostics,
} from '../src/assets/diagnostics';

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

  clearResourceDiagnostics();

  jest
    .spyOn(console, 'warn')
    .mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function abrirCreditos() {
  await fireEvent.press(
    screen.getByRole('tab', {
      name: 'Archivo, configuración y créditos',
    }),
  );

  await waitFor(() => {
    expect(screen).toHavePathname('/archive');
  });

  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Créditos científicos',
    }),
  );

  await waitFor(() => {
    expect(screen).toHavePathname('/credits');
  });
}

describe('Navegación de módulos y archivo', () => {
  /* =========================================
     CENTRO DE EXPEDICIÓN
  ========================================= */

  test('el Centro muestra su encabezado, retrato, telemetría y destinos', async () => {
    await renderRouter(routes);

    expect(
      await screen.findByRole('header', {
        name: 'Centro de expedición',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByLabelText(
        'Sistemas locales disponibles',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByLabelText(
        'Retrato de la Tierra',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('DIÁMETRO MEDIO'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('CLASIFICACIÓN'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'Nuestro hogar en el universo.',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Iniciar exploración',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Explorador',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Laboratorio',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Odyssey',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Archivo',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'Centro',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getAllByRole('tab'),
    ).toHaveLength(5);

    expect(screen).toHavePathname('/');
  });

  /* =========================================
     ACCIÓN PRINCIPAL
  ========================================= */

  test('Iniciar exploración abre el explorador y sincroniza la navegación', async () => {
    await renderRouter(routes);

    await fireEvent.press(
      await screen.findByRole('button', {
        name: 'Iniciar exploración',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/explorer');
    });

    expect(
      screen.getByRole('tab', {
        name: 'Explorador',
      }).props.accessibilityState.selected,
    ).toBe(true);

    await act(async () => {
      router.back();
    });

    await waitFor(() => {
      expect(screen).toHavePathname('/');
    });

    expect(
      screen.getByRole('tab', {
        name: 'Centro',
      }).props.accessibilityState.selected,
    ).toBe(true);
  });

  /* =========================================
     CRÉDITOS CIENTÍFICOS
  ========================================= */

  test('abre Créditos, vuelve al Archivo y puede abrirlos de nuevo', async () => {
    await renderRouter(routes);

    await abrirCreditos();

    expect(
      screen.getAllByRole('header', {
        name: 'Créditos',
      }).length,
    ).toBeGreaterThan(0);

    expect(
      screen.getByText('Retrato de la Tierra'),
    ).toBeOnTheScreen();

    await act(async () => {
      router.back();
    });

    await waitFor(() => {
      expect(screen).toHavePathname('/archive');
    });

    expect(
      screen.getByRole('button', {
        name: 'Configuración',
      }),
    ).toBeOnTheScreen();

    await abrirCreditos();

    expect(screen).toHavePathname('/credits');
  });

  /* =========================================
     NAVEGACIÓN PRINCIPAL
  ========================================= */

  test('los destinos principales abren sus rutas con selección sincronizada', async () => {
    await renderRouter(routes);

    // Explorador

    await fireEvent.press(
      screen.getByRole('tab', {
        name: 'Explorador',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/explorer');
    });

    expect(
      screen.getByRole('header', {
        name: 'Explorador',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'Explorador',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Laboratorio

    await fireEvent.press(
      screen.getByRole('tab', {
        name: 'Laboratorio orbital',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/laboratory');
    });

    expect(
      screen.getByRole('header', {
        name: 'Laboratorio orbital',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'Laboratorio orbital',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Odyssey

    await fireEvent.press(
      screen.getByRole('tab', {
        name: 'COSMOS Odyssey',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/odyssey');
    });

    expect(
      screen.getByRole('header', {
        name: 'Asteroid Run',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'COSMOS Odyssey',
      }).props.accessibilityState.selected,
    ).toBe(true);

    // Navegación hacia atrás

    await act(async () => {
      router.back();
    });

    await waitFor(() => {
      expect(screen).toHavePathname('/laboratory');
    });

    // Archivo

    await fireEvent.press(
      screen.getByRole('tab', {
        name: 'Archivo, configuración y créditos',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/archive');
    });

    expect(
      screen.getByRole('tab', {
        name: 'Archivo, configuración y créditos',
      }).props.accessibilityState.selected,
    ).toBe(true);
  });

  /* =========================================
     CONFIGURACIÓN Y PERSISTENCIA
  ========================================= */

  test('Archivo abre Configuración y la preferencia reducida persiste al volver', async () => {
    await renderRouter(routes);

    await fireEvent.press(
      screen.getByRole('tab', {
        name: 'Archivo, configuración y créditos',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/archive');
    });

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Configuración',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/settings');
    });

    const motionSwitch =
      await screen.findByRole('switch', {
        name: 'Reducir movimiento decorativo',
      });

    await fireEvent(
      motionSwitch,
      'valueChange',
      true,
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          'Movimiento decorativo reducido.',
        ),
      ).toBeOnTheScreen();
    });

    await waitFor(() => {
      expect(
        AsyncStorage.getItem(
          'cosmos.motion.preference.v1',
        ),
      ).resolves.toBe('reduced');
    });

    await act(async () => {
      router.back();
    });

    await waitFor(() => {
      expect(screen).toHavePathname('/archive');
    });

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Configuración',
      }),
    );

    await waitFor(() => {
      expect(screen).toHavePathname('/settings');
    });

    expect(
      (
        await screen.findByRole('switch', {
          name: 'Reducir movimiento decorativo',
        })
      ).props.value,
    ).toBe(true);
  });

  /* =========================================
     RECUPERACIÓN ANTE ERRORES
  ========================================= */

  test('si la imagen falla, el texto y el acceso a Créditos siguen disponibles', async () => {
    await renderRouter(routes);

    await fireEvent(
      screen.getByLabelText(
        'Retrato de la Tierra',
      ),
      'error',
    );

    expect(
      screen.getByText(
        'Retrato de la Tierra no disponible.',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Iniciar exploración',
      }),
    ).toBeOnTheScreen();

    await abrirCreditos();

    expect(screen).toHavePathname('/credits');
  });

  /* =========================================
     ACCESIBILIDAD Y MOVIMIENTO REDUCIDO
  ========================================= */

  test('el Centro conserva su contenido y navegación con movimiento reducido', async () => {
    jest
      .spyOn(Reanimated, 'useReducedMotion')
      .mockReturnValue(true);

    await renderRouter(routes);

    expect(
      await screen.findByRole('header', {
        name: 'Centro de expedición',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByLabelText(
        'Retrato de la Tierra',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Iniciar exploración',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'Archivo, configuración y créditos',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getAllByRole('tab'),
    ).toHaveLength(5);
  });
});
