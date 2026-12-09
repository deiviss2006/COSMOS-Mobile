
/* eslint-disable react/no-unknown-property */

import { useMemo } from 'react';

import {
  FrontSide,
  type Texture,
} from 'three';

type Props = {
  texture: Texture;
};

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;

    gl_Position =
      projectionMatrix *
      modelViewMatrix *
      vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;

  varying vec2 vUv;

  vec3 thermalPalette(float value) {
    vec3 cold = vec3(
      0.025, 0.02, 0.18
    );

    vec3 blue = vec3(
      0.05, 0.18, 0.95
    );

    vec3 violet = vec3(
      0.72, 0.04, 0.68
    );

    vec3 red = vec3(
      1.0, 0.15, 0.08
    );

    vec3 orange = vec3(
      1.0, 0.58, 0.02
    );

    vec3 hot = vec3(
      1.0, 0.96, 0.64
    );

    if (value < 0.2) {
      return mix(
        cold,
        blue,
        value / 0.2
      );
    }

    if (value < 0.4) {
      return mix(
        blue,
        violet,
        (value - 0.2) / 0.2
      );
    }

    if (value < 0.6) {
      return mix(
        violet,
        red,
        (value - 0.4) / 0.2
      );
    }

    if (value < 0.8) {
      return mix(
        red,
        orange,
        (value - 0.6) / 0.2
      );
    }

    return mix(
      orange,
      hot,
      (value - 0.8) / 0.2
    );
  }

  void main() {
    vec3 surface =
      texture2D(uTexture, vUv).rgb;

    float intensity = dot(
      surface,
      vec3(0.2126, 0.7152, 0.0722)
    );

    intensity = pow(
      clamp(intensity, 0.0, 1.0),
      0.65
    );

    vec3 result =
      thermalPalette(intensity);

    gl_FragColor = vec4(
      result,
      1.0
    );
  }
`;

export function ThermalMaterial({
  texture,
}: Props) {
  const uniforms = useMemo(
    () => ({
      uTexture: {
        value: texture,
      },
    }),
    [texture],
  );

  return (
    <shaderMaterial
      uniforms={uniforms}
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      side={FrontSide}
      transparent={false}
      depthTest
      depthWrite
      toneMapped={false}
    />
  );
}
