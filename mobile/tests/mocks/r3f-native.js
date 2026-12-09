const React = require('react');
const { View } = require('react-native');

module.exports = {
  Canvas: ({ onCreated, style, accessibilityLabel }) => {
    React.useEffect(() => {
      if (onCreated) {
        onCreated({
          gl: {
            getContext: () => ({ isContextLost: () => false }),
          },
        });
      }
    }, [onCreated]);

    return React.createElement(View, {
      accessibilityLabel,
      style,
      testID: 'r3f-native-canvas',
    });
  },
  useFrame: () => {},
};
