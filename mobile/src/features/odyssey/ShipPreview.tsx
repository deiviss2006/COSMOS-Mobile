
import { memo, useMemo } from "react";

import {
  Canvas,
  Circle,
  Group,
  Picture,
  Line,
  vec,
} from "@shopify/react-native-skia";

import { View, StyleSheet } from "react-native";

import type { ShipSkin } from "./progression";

import {
  createShipPicture,
  createShipThruster,
} from "./shipGraphics";

type Props = {
  ship: ShipSkin;
  size?: number;
};

export const ShipPreview = memo(
  function ShipPreview({
    ship,
    size = 240,
  }: Props) {
    const center = size / 2;

    const picture = useMemo(
      () => createShipPicture(ship),
      [ship],
    );

    const thruster = useMemo(
      () => createShipThruster(ship),
      [ship],
    );

    return (
      <View style={{ width: size, height: size }}>
        <Canvas style={local.canvas}>
          {/* Cuadrícula holográfica */}

          {Array.from({ length: 9 }, (_, index) => {
            const position = (size / 8) * index;

            return (
              <Group key={index}>
                <Line
                  p1={vec(position, 0)}
                  p2={vec(position, size)}
                  color="#537DFF15"
                  strokeWidth={1}
                />

                <Line
                  p1={vec(0, position)}
                  p2={vec(size, position)}
                  color="#537DFF15"
                  strokeWidth={1}
                />
              </Group>
            );
          })}

          {/* Anillos de inspección */}

          <Circle
            cx={center}
            cy={center}
            r={size * 0.43}
            color={`${ship.glow}22`}
            style="stroke"
            strokeWidth={1}
          />

          <Circle
            cx={center}
            cy={center}
            r={size * 0.34}
            color={`${ship.glow}18`}
            style="stroke"
            strokeWidth={1}
          />

          <Circle
            cx={center}
            cy={center}
            r={size * 0.26}
            color={`${ship.glow}09`}
          />

          {/* Nave compartida con el combate */}

          <Group
            transform={[
              { translateX: center },
              { translateY: center - size * 0.06 },
              { scale: size / 115 },
            ]}
          >
            <Picture picture={thruster} />

            <Picture picture={picture} />
          </Group>
        </Canvas>
      </View>
    );
  },
);

const local = StyleSheet.create({
  canvas: {
    flex: 1,
  },
});
