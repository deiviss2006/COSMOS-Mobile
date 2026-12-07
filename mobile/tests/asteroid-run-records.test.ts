import { EMPTY_RECORD, parseMissionRecord, updateMissionRecord } from '../src/features/odyssey/records';

test('recupera registros ausentes, válidos y malformados sin datos de versión futura', () => {
  expect(parseMissionRecord(null)).toEqual({ record: EMPTY_RECORD });
  expect(parseMissionRecord('{"version":1,"bestScore":120,"bestSamples":2}')).toEqual({
    record: { version: 1, bestScore: 120, bestSamples: 2 },
  });
  expect(parseMissionRecord('{')).toMatchObject({
    record: EMPTY_RECORD,
    warning: expect.any(String),
  });
  expect(parseMissionRecord('{"version":2,"bestScore":120,"bestSamples":2}')).toMatchObject({
    record: EMPTY_RECORD,
    warning: expect.any(String),
  });
});

test('el récord solo avanza con mejor puntuación o empate con más muestras', () => {
  const record = { version: 1 as const, bestScore: 100, bestSamples: 2 };
  expect(updateMissionRecord(record, 99, 20)).toBe(record);
  expect(updateMissionRecord(record, 100, 2)).toBe(record);
  expect(updateMissionRecord(record, 100, 3)).toEqual({
    version: 1,
    bestScore: 100,
    bestSamples: 3,
  });
});
