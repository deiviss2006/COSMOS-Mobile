
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  act,
  fireEvent,
  renderRouter,
  screen,
  waitFor,
} from 'expo-router/testing-library';

import {
  AppState,
  type AppStateStatus,
} from 'react-native';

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

const FIELD_WIDTH = 320;
const FIELD_HEIGHT = 410;

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/* =========================================
   UTILIDADES DE PRUEBA
========================================= */

function getField() {
  return screen.getByTestId('odyssey-field');
}

function getShipPosition() {
  const label = String(
    getField().props.accessibilityLabel,
  );

  const match = label.match(
    /Nave en (\d+) por ciento horizontal, (\d+) por ciento vertical/,
  );

  if (!match) {
    throw new Error(
      `No se pudo obtener la posición de la nave: ${label}`,
    );
  }

  return {
    x: Number(match[1]),
    y: Number(match[2]),
  };
}

function touchEvent(
  pageX: number,
  pageY: number,
) {
  return {
    nativeEvent: {
      pageX,
      pageY,
      locationX: pageX,
      locationY: pageY,
    },
  };
}

async function prepareField() {
  await fireEvent(
    getField(),
    'layout',
    {
      nativeEvent: {
        layout: {
          x: 0,
          y: 0,
          width: FIELD_WIDTH,
          height: FIELD_HEIGHT,
        },
      },
    },
  );
}

async function startMission() {
  await renderRouter(routes, {
    initialUrl: '/odyssey',
  });

  await prepareField();

  await fireEvent.press(
    await screen.findByRole('button', {
      name: 'Iniciar misión',
    }),
  );

  expect(
    screen.getByText('EN CURSO'),
  ).toBeOnTheScreen();
}

async function beginDrag(
  x: number,
  y: number,
) {
  await fireEvent(
    getField(),
    'responderGrant',
    touchEvent(x, y),
  );
}

async function moveDrag(
  x: number,
  y: number,
) {
  await fireEvent(
    getField(),
    'responderMove',
    touchEvent(x, y),
  );
}

async function endDrag(
  x: number,
  y: number,
) {
  await fireEvent(
    getField(),
    'responderRelease',
    touchEvent(x, y),
  );
}

/* =========================================
   INICIO DE MISIÓN
========================================= */

describe('Inicio de Asteroid Run', () => {
  test('la nave comienza centrada en la parte inferior del escenario', async () => {
    await renderRouter(routes, {
      initialUrl: '/odyssey',
    });

    expect(
      await screen.findByTestId(
        'odyssey-field',
      ),
    ).toBeOnTheScreen();

    expect(getShipPosition()).toEqual({
      x: 50,
      y: 84,
    });

    expect(
      screen.getByTestId('odyssey-ship', {
        includeHiddenElements: true,
      }),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'SISTEMAS PREPARADOS',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Iniciar misión',
      }),
    ).toBeOnTheScreen();
  });

  test('inicia la misión y muestra las instrucciones de pilotaje táctil', async () => {
    await startMission();

    expect(
      screen.getByText(
        'DESLIZA PARA PILOTAR',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'Arrastra el dedo sobre el escenario',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Pausar misión',
      }),
    ).toBeOnTheScreen();

    expect(
      screen.queryByRole('button', {
        name: 'Dirigir nave a la derecha',
      }),
    ).toBeNull();

    expect(
      screen.queryByRole('button', {
        name: 'Dirigir nave a la izquierda',
      }),
    ).toBeNull();

    expect(
      screen.queryByRole('button', {
        name: 'Dirigir nave hacia arriba',
      }),
    ).toBeNull();

    expect(
      screen.queryByRole('button', {
        name: 'Dirigir nave hacia abajo',
      }),
    ).toBeNull();
  });
});

/* =========================================
   PILOTAJE TÁCTIL
========================================= */

describe('Pilotaje horizontal', () => {
  test('desplaza la nave hacia la derecha mediante arrastre', async () => {
    await startMission();

    const initial = getShipPosition();

    await beginDrag(160, 330);

    expect(
      screen.getByText('PILOTAJE ACTIVO'),
    ).toBeOnTheScreen();

    await moveDrag(250, 330);

    await waitFor(() => {
      const position = getShipPosition();

      expect(position.x).toBeGreaterThan(
        initial.x,
      );

      expect(position.x).toBeLessThanOrEqual(
        88,
      );

      expect(position.y).toBe(84);
    });

    await endDrag(250, 330);

    expect(
      screen.getByText(
        'DESLIZA PARA PILOTAR',
      ),
    ).toBeOnTheScreen();
  });

  test('desplaza la nave hacia la izquierda mediante arrastre', async () => {
    await startMission();

    const initial = getShipPosition();

    await beginDrag(160, 330);
    await moveDrag(65, 330);

    await waitFor(() => {
      const position = getShipPosition();

      expect(position.x).toBeLessThan(
        initial.x,
      );

      expect(position.x).toBeGreaterThanOrEqual(
        12,
      );

      expect(position.y).toBe(84);
    });

    await endDrag(65, 330);
  });

  test('mantiene fija la posición vertical aunque el dedo se mueva hacia arriba o abajo', async () => {
    await startMission();

    const initial = getShipPosition();

    await beginDrag(160, 330);

    // Arrastre hacia arriba.

    await moveDrag(160, 50);

    await act(async () => {
      await new Promise<void>(resolve => {
        setTimeout(resolve, 100);
      });
    });

    expect(getShipPosition()).toEqual({
      x: initial.x,
      y: 84,
    });

    // Arrastre hacia abajo.

    await moveDrag(160, 400);

    await act(async () => {
      await new Promise<void>(resolve => {
        setTimeout(resolve, 100);
      });
    });

    expect(getShipPosition()).toEqual({
      x: initial.x,
      y: 84,
    });

    await endDrag(160, 400);
  });

  test('respeta el límite derecho del escenario', async () => {
    await startMission();

    await beginDrag(160, 330);

    // Simula un arrastre fuera del escenario.

    await moveDrag(2000, 330);

    await waitFor(
      () => {
        const position = getShipPosition();

        expect(position.x).toBe(88);
        expect(position.y).toBe(84);
      },
      {
        timeout: 3000,
      },
    );

    await endDrag(2000, 330);
  });

  test('respeta el límite izquierdo del escenario', async () => {
    await startMission();

    await beginDrag(160, 330);

    // Simula un arrastre fuera del escenario.

    await moveDrag(-2000, 330);

    await waitFor(
      () => {
        const position = getShipPosition();

        expect(position.x).toBe(12);
        expect(position.y).toBe(84);
      },
      {
        timeout: 3000,
      },
    );

    await endDrag(-2000, 330);
  });

  test('libera el pilotaje cuando el gesto es interrumpido', async () => {
    await startMission();

    await beginDrag(160, 330);

    expect(
      screen.getByText('PILOTAJE ACTIVO'),
    ).toBeOnTheScreen();

    await fireEvent(
      getField(),
      'responderTerminate',
      touchEvent(160, 330),
    );

    expect(
      screen.queryByText('PILOTAJE ACTIVO'),
    ).toBeNull();

    expect(
      screen.getByText(
        'DESLIZA PARA PILOTAR',
      ),
    ).toBeOnTheScreen();

    expect(getShipPosition().y).toBe(84);
  });
});

/* =========================================
   PAUSA Y REANUDACIÓN
========================================= */

describe('Ciclo de vida de la misión', () => {
  test('permite pausar y reanudar la partida', async () => {
    await startMission();

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Pausar misión',
      }),
    );

    expect(
      screen.getByText('MISIÓN EN PAUSA'),
    ).toBeOnTheScreen();

    const pausedPosition =
      getShipPosition();

    await act(async () => {
      await new Promise<void>(resolve => {
        setTimeout(resolve, 100);
      });
    });

    expect(getShipPosition()).toEqual(
      pausedPosition,
    );

    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Reanudar misión',
      }),
    );

    expect(
      screen.getByText('EN CURSO'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Pausar misión',
      }),
    ).toBeOnTheScreen();

    expect(getShipPosition().y).toBe(84);
  });

  test('pausa al pasar a segundo plano y no reanuda automáticamente', async () => {
    const listeners: (
      (state: AppStateStatus) => void
    )[] = [];

    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation(
        (_event, listener) => {
          listeners.push(listener);

          return {
            remove: jest.fn(),
          };
        },
      );

    await startMission();

    await act(async () => {
      listeners.forEach(listener => {
        listener('background');
      });
    });

    expect(
      screen.getByText('MISIÓN EN PAUSA'),
    ).toBeOnTheScreen();

    await act(async () => {
      listeners.forEach(listener => {
        listener('active');
      });
    });

    expect(
      screen.getByText('MISIÓN EN PAUSA'),
    ).toBeOnTheScreen();

    expect(
      screen.getByRole('button', {
        name: 'Reanudar misión',
      }),
    ).toBeOnTheScreen();
  });
});
