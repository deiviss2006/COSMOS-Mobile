import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text, View } from 'react-native';
import { InstrumentFrame } from '../src/ui/InstrumentFrame';
import { TickRule } from '../src/ui/TickRule';

test('instrument decoration stays out of accessibility and touch while content remains interactive', async () => {
  const onPress = jest.fn();
  const { toJSON } = await render(
    <View>
      <TickRule />
      <InstrumentFrame label="ORBITAL GRID">
        <Pressable accessibilityRole="button" onPress={onPress}>
          <Text>Open telemetry</Text>
        </Pressable>
      </InstrumentFrame>
    </View>,
  );

  expect(screen.getAllByRole('button')).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Open telemetry' }));
  expect(onPress).toHaveBeenCalledTimes(1);

  const nativeTree = JSON.stringify(toJSON());
  expect(nativeTree).toContain('"pointerEvents":"none"');
  expect(nativeTree).toContain('"importantForAccessibility":"no-hide-descendants"');
});
