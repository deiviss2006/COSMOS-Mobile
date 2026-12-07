import {
  createRun,
  EXTRACTION_SECONDS,
  pauseRun,
  resumeRun,
  startRun,
  tickRun,
} from '../src/features/odyssey/simulation';

test('la simulación es reproducible con la misma semilla e input', () => {
  let first = startRun(createRun(42));
  let second = startRun(createRun(42));

  for (let frame = 0; frame < 180; frame += 1) {
    const input = { x: 0.3 + (frame % 25) / 50, y: 0.72 };
    first = tickRun(first, input);
    second = tickRun(second, input);
  }

  expect(first).toEqual(second);
});

test('limita el movimiento y congela completamente una misión pausada', () => {
  const moving = tickRun(startRun(createRun()), { x: 4, y: -2 });
  expect(moving.ship).toEqual({ x: 0.945, y: 0.12 });

  const paused = pauseRun(moving);
  expect(tickRun(paused, { x: 0.1, y: 0.9 }, 1)).toBe(paused);
  expect(resumeRun(paused).status).toBe('running');
});

test('ignora pasos temporales y coordenadas no finitos sin corromper el estado', () => {
  const state = startRun(createRun(5));
  expect(tickRun(state, {}, Number.NaN)).toBe(state);
  expect(tickRun(state, {}, Number.POSITIVE_INFINITY)).toBe(state);
  expect(tickRun(state, { x: Number.NaN, y: Number.POSITIVE_INFINITY }).ship).toEqual(state.ship);
});

test('registra una muestra una sola vez y aplica una colisión al obstáculo', () => {
  const initial = startRun(createRun(7));
  const state = {
    ...initial,
    sampleSpawn: 20,
    obstacleSpawn: 20,
    samplesInField: [{ id: 1, x: 0.5, y: 0.78 }],
    obstacles: [{ id: 2, x: 0.5, y: 0.78, radius: 0.05, drift: 0 }],
    nextId: 3,
  };
  const next = tickRun(state);

  expect(next.samples).toBe(1);
  expect(next.score).toBe(200);
  expect(next.integrity).toBe(66);
  expect(next.obstacles).toHaveLength(0);
  expect(next.samplesInField).toHaveLength(0);
});

test('declara victoria al alcanzar extracción con recursos y derrota al agotarlos', () => {
  const nearExtraction = {
    ...startRun(createRun(9)),
    elapsed: EXTRACTION_SECONDS - 0.05,
    obstacleSpawn: 20,
    sampleSpawn: 20,
  };
  expect(tickRun(nearExtraction, {}, 0.1).status).toBe('won');

  const depleted = {
    ...startRun(createRun(10)),
    energy: 0.001,
    obstacleSpawn: 20,
    sampleSpawn: 20,
  };
  expect(tickRun(depleted, {}, 0.1).status).toBe('lost');
});
