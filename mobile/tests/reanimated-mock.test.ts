import { useSharedValue } from 'react-native-reanimated';

test('Jest resolves the Reanimated test double with the hooks used by the app', () => {
  expect(typeof useSharedValue).toBe('function');
  const mappedMock = require('react-native-reanimated/mock') as {
    useSharedValue?: unknown;
    default?: unknown;
  };
  expect(typeof mappedMock.useSharedValue).toBe('function');
  expect(typeof mappedMock.default).toBe('object');
});
