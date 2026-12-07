const React = require('react');

const {
  View,
  Text,
  Image,
  ScrollView,
} = require('react-native');

const Animated = {
  View,
  Text,
  Image,
  ScrollView,

  createAnimatedComponent: (component) => component,
};

module.exports = {
  __esModule: true,

  default: Animated,

  ...Animated,

  useSharedValue(initialValue) {
    return React.useRef({
      value: initialValue,
    }).current;
  },

  useAnimatedStyle(callback) {
    return callback();
  },

  useReducedMotion: jest.fn(() => false),

  withTiming(value) {
    return value;
  },

  withRepeat(value) {
    return value;
  },

  cancelAnimation() {},

  Easing: {
    linear: (value) => value,
    sin: (value) => Math.sin(value),
    inOut: (easing) => easing,
  },

  ReduceMotion: {
    System: 'system',
    Always: 'always',
    Never: 'never',
  },
};