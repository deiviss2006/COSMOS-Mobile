
import {
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';

import {
  Texture,
  TextureLoader,
} from 'three';

import * as archiveRoute from '../src/app/archive';
import * as creditsRoute from '../src/app/credits';
import * as explorerRoute from '../src/app/explorer';
import * as indexRoute from '../src/app/index';
import * as laboratoryRoute from '../src/app/laboratory';
import * as layoutRoute from '../src/app/_layout';
import * as odysseyRoute from '../src/app/odyssey';
import * as rendererProbeRoute from '../src/app/renderer-probe';
import * as settingsRoute from '../src/app/settings';

import {
  clearResourceDiagnostics,
  getResourceDiagnostics,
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

beforeEach(() => {
  clearResourceDiagnostics();

  jest
    .spyOn(console, 'warn')
    .mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

/* =========================================
   UTILIDADES
========================================= */

async function openExplorer() {
  await renderRouter(routes, {
    initialUrl: '/explorer',
  });

  expect(
    await screen.findByRole('header', {
      name: 'Explorador',
    }),
  ).toBeOnTheScreen();
}

async function selectBody(name: string) {
  await fireEvent.press(
    screen.getByRole('button', {
      name: `Seleccionar ${name}`,
    }),
  );
}

function getPlanetStage(id: string) {
  return screen.getByTestId(
    `planet-3d-stage-${id}`,
    {
      includeHiddenElements: true,
    },
  );
}

/* =========================================
   SELECCIÓN PLANETARIA
========================================= */

describe('Selección de destinos', () => {
  test('inicia con la Tierra como destino principal', async () => {
    await openExplorer();

    expect(
      screen.getByText('DESTINO / TIERRA'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('header', {
        name: 'Tierra',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Seleccionar Tierra',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      getPlanetStage('tierra'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'LECTURAS / DATOS LOCALES',
      ),
    ).toBeOnTheScreen();
  });

  test('la carta y el selector cambian la ficha científica del objeto activo', async () => {
    await openExplorer();

    await selectBody('Marte');

    expect(
      screen.getByText('DESTINO / MARTE'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('header', {
        name: 'Marte',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Seleccionar Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'Seleccionar Tierra',
      }).props.accessibilityState.selected,
    ).toBe(false);

    expect(
      screen.getByRole('button', {
        name: 'Marte',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      getPlanetStage('marte'),
    ).toBeOnTheScreen();
  });

  test('permite seleccionar un planeta directamente desde la carta orbital', async () => {
    await openExplorer();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Júpiter',
      }),
    );

    expect(
      screen.getByText('DESTINO / JÚPITER'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('header', {
        name: 'Júpiter',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Seleccionar Júpiter',
      }).props.accessibilityState.selected,
    ).toBe(true);
  });

  test('permite seleccionar una región orbital y consultar sus datos', async () => {
    await openExplorer();

    await selectBody(
      'Cinturón principal de asteroides',
    );

    expect(
      screen.getByRole('header', {
        name: 'Cinturón principal de asteroides',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('UBICACIÓN'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('POBLACIÓN'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        /REPRESENTACIÓN 2D \/ REGIÓN ORBITAL/,
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'LECTURAS / DATOS LOCALES',
      ),
    ).toBeOnTheScreen();
  });
});

/* =========================================
   RENDERIZADO TRIDIMENSIONAL
========================================= */

describe('Visualización planetaria', () => {
  test('expone el contenedor 3D y el estado del renderizador', async () => {
    await openExplorer();

    expect(
      getPlanetStage('tierra'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'TEXTURA',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      await screen.findByText(
        /GL INICIADO \/ MESH BASIC/,
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();

    expect(
      screen.queryByTestId(
        'planet-texture-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeNull();
  });

  test('actualiza el modelo tridimensional al seleccionar Saturno', async () => {
    await openExplorer();

    await selectBody('Saturno');

    expect(
      screen.getByRole('header', {
        name: 'Saturno',
      }),
    ).toBeOnTheScreen();

    expect(
      getPlanetStage('saturno'),
    ).toBeOnTheScreen();

    await waitFor(() => {
      expect(
        screen.getByTestId(
          'planet-gl-saturno',
          {
            includeHiddenElements: true,
          },
        ),
      ).toBeOnTheScreen();
    });

    expect(
      await screen.findByText(
        /GL INICIADO \/ MESH BASIC/,
      ),
    ).toBeOnTheScreen();

    expect(
      screen.queryByTestId(
        'planet-3d-stage-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeNull();
  });
});

/* =========================================
   MODOS DE DIAGNÓSTICO
========================================= */

describe('Modos de visualización', () => {
  test('permite activar la esfera sin textura', async () => {
    await openExplorer();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'ESFERA',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'ESFERA',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByRole('button', {
        name: 'TEXTURA',
      }).props.accessibilityState.selected,
    ).toBe(false);

    expect(
      await screen.findByText(
        'PRUEBA DE ESFERA SIN TEXTURA',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();
  });

  test('permite activar manualmente la alternativa visual 2D', async () => {
    await openExplorer();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'VISTA 2D',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'VISTA 2D',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      screen.getByText(
        'VISTA 2D MANUAL',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-texture-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();

    expect(
      screen.queryByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeNull();

    expect(
      screen.getByText('DESTINO / TIERRA'),
    ).toBeOnTheScreen();
  });

  test('permite regresar al modelo con textura desde la vista 2D', async () => {
    await openExplorer();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'VISTA 2D',
      }),
    );

    expect(
      screen.getByText('VISTA 2D MANUAL'),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'TEXTURA',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'TEXTURA',
      }).props.accessibilityState.selected,
    ).toBe(true);

    expect(
      await screen.findByText(
        /GL INICIADO \/ MESH BASIC/,
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();
  });
});

/* =========================================
   RECUPERACIÓN ANTE ERRORES
========================================= */

describe('Recuperación de recursos planetarios', () => {
  test('una textura fallida conserva la carta, la navegación y la ficha científica', async () => {
    jest
      .spyOn(TextureLoader.prototype, 'load')
      .mockImplementation(
        (
          _uri,
          _onLoad,
          _onProgress,
          onError,
        ) => {
          onError?.(
            new Error('Texture decode failed'),
          );

          return new Texture();
        },
      );

    await openExplorer();

    await selectBody('Marte');

    expect(
      await screen.findByText(
        'FALLBACK 2D / ERROR DE TEXTURA',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-texture-marte',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();

    expect(
      getResourceDiagnostics(),
    ).toContainEqual({
      id: 'texture-mars',
      cause: 'decode',
    });

    expect(
      screen.getByText('DESTINO / MARTE'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Seleccionar Marte',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('tab', {
        name: 'Laboratorio orbital',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'LECTURAS / DATOS LOCALES',
      ),
    ).toBeOnTheScreen();
  });

  test('un error de textura permite utilizar el modo de esfera sin textura', async () => {
    jest
      .spyOn(TextureLoader.prototype, 'load')
      .mockImplementation(
        (
          _uri,
          _onLoad,
          _onProgress,
          onError,
        ) => {
          onError?.(
            new Error('Texture decode failed'),
          );

          return new Texture();
        },
      );

    await openExplorer();

    expect(
      await screen.findByText(
        'FALLBACK 2D / ERROR DE TEXTURA',
      ),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'ESFERA',
      }),
    );

    expect(
      await screen.findByText(
        'PRUEBA DE ESFERA SIN TEXTURA',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'planet-gl-tierra',
        {
          includeHiddenElements: true,
        },
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('header', {
        name: 'Tierra',
      }),
    ).toBeOnTheScreen();
  });
});
