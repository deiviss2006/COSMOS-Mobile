import {
  convertReading,
  findEntry,
  formatMagnitude,
  listEntries,
  normalizePublication,
  resolveSource,
} from '../src/domain/science';

const expectedIds = [
  'sol', 'mercurio', 'venus', 'tierra', 'luna', 'marte', 'jupiter',
  'saturno', 'urano', 'neptuno', 'ceres', 'pluton',
  'cinturon-principal', 'cinturon-kuiper',
];

test('el catálogo móvil contiene las 14 entradas con referencias locales resolubles', () => {
  const entries = listEntries();
  expect(entries.map(entry => entry.id)).toEqual(expectedIds);

  for (const entry of entries) {
    expect(entry.description.references.length).toBeGreaterThan(0);
    for (const reference of entry.description.references) {
      expect(resolveSource(reference)).toBeDefined();
    }
  }
});

test('conserva intervalos, fuentes y formato de la magnitud lunar', () => {
  const moon = findEntry('luna');
  if (!moon || moon.type !== 'body' || !('temperature' in moon) || !moon.temperature) {
    throw new Error('La entrada lunar debe incluir temperatura.');
  }

  const temperature = moon.temperature;
  expect(temperature.status).toBe('verified');
  if (temperature.status === 'verified') {
    expect(temperature.reading).toEqual({ kind: 'interval', lower: 95, upper: 390 });
    expect(formatMagnitude(temperature)).toContain('K');
  }
});

test('mantiene conversiones dimensionalmente válidas y rechaza unidades incompatibles', () => {
  expect(convertReading({ kind: 'point', value: 149_597_870.7 }, 'km', 'au')).toEqual({
    kind: 'point',
    value: 1,
  });
  expect(() => convertReading({ kind: 'point', value: 1 }, 'km', 'kg')).toThrow(RangeError);
});

test('una publicación en años sin referencia de año sigue pendiente', () => {
  expect(normalizePublication({
    reading: { kind: 'point', value: 1 },
    unit: 'a',
    literal: '1',
    significantDigits: 1,
  })).toEqual({ status: 'normalization-pending' });
});
