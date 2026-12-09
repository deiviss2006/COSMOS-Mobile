globalThis.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-asset', () => ({
  Asset: {
    loadAsync: jest.fn(() => Promise.resolve([])),
    fromModule: jest.fn(() => ({
      localUri: 'file:///mock/cosmos-texture.webp',
      uri: 'file:///mock/cosmos-texture.webp',
    })),
  },
}));
