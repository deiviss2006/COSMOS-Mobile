
/* eslint-disable react/no-unknown-property */

import {
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { useFrame } from '@react-three/fiber/native';

import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
} from 'three';

import type {
  ScanLayer,
} from '../laboratory/OrbitalScanner';

type Props = {
  layer: ScanLayer;
  reduceMotion: boolean;
};

const layerColors: Record<ScanLayer, string> = {
  optical: '#81DFFF',
  grid: '#75DFB5',
  latitude: '#75DFB5',
  signal: '#FFB45E',
  holographic: '#8C7CFF',
};

const RADIUS = 1.015;

function createGrid(
  parallelsOnly: boolean,
) {
  const positions: number[] = [];

  function addPoint(
    latitude: number,
    longitude: number,
  ) {
    positions.push(
      Math.cos(latitude) *
        Math.cos(longitude) *
        RADIUS,

      Math.sin(latitude) * RADIUS,

      Math.cos(latitude) *
        Math.sin(longitude) *
        RADIUS,
    );
  }

  // Meridianos cada 15 grados.
  if (!parallelsOnly) {
    for (
      let longitude = 0;
      longitude < 360;
      longitude += 15
    ) {
      const angle =
        longitude * Math.PI / 180;

      for (let i = 0; i < 48; i++) {
        addPoint(
          -Math.PI / 2 +
            i / 48 * Math.PI,
          angle,
        );

        addPoint(
          -Math.PI / 2 +
            (i + 1) / 48 * Math.PI,
          angle,
        );
      }
    }
  }

  // Paralelos cada 15 grados.
  for (
    let latitude = -75;
    latitude <= 75;
    latitude += 15
  ) {
    const angle =
      latitude * Math.PI / 180;

    for (let i = 0; i < 96; i++) {
      addPoint(
        angle,
        i / 96 * Math.PI * 2,
      );

      addPoint(
        angle,
        (i + 1) / 96 * Math.PI * 2,
      );
    }
  }

  const geometry = new BufferGeometry();

  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      positions,
      3,
    ),
  );

  return geometry;
}

function createTicks() {
  const positions: number[] = [];

  for (let i = 0; i < 72; i++) {
    const angle =
      i / 72 * Math.PI * 2;

    const inner =
      i % 6 === 0 ? 1.31 : 1.35;

    const outer = 1.39;

    positions.push(
      Math.cos(angle) * inner,
      Math.sin(angle) * inner,
      0,

      Math.cos(angle) * outer,
      Math.sin(angle) * outer,
      0,
    );
  }

  const geometry = new BufferGeometry();

  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      positions,
      3,
    ),
  );

  return geometry;
}

function createParticles() {
  const positions: number[] = [];

  for (let i = 0; i < 48; i++) {
    const angle =
      i * 2.3999632297;

    const y =
      1 - 2 * (i + 0.5) / 48;

    const radius =
      Math.sqrt(1 - y * y);

    const distance =
      1.16 + (i % 7) * 0.035;

    positions.push(
      Math.cos(angle) *
        radius *
        distance,

      y * distance,

      Math.sin(angle) *
        radius *
        distance,
    );
  }

  const geometry = new BufferGeometry();

  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      positions,
      3,
    ),
  );

  return geometry;
}

export function OrbitalScanEffects({
  layer,
  reduceMotion,
}: Props) {
  const sweep = useRef<Group>(null);

  const orbit = useRef<Group>(null);

  const particles = useRef<Group>(null);

  const marker = useRef<Mesh>(null);

  const elapsed = useRef(0);

  const tone = layerColors[layer];

  const grid = useMemo(
    () => createGrid(layer === 'latitude'),
    [layer],
  );

  const ticks = useMemo(
    () => createTicks(),
    [],
  );

  const particleGeometry = useMemo(
    () => createParticles(),
    [],
  );

  useEffect(() => {
    return () => grid.dispose();
  }, [grid]);

  useEffect(() => {
    return () => ticks.dispose();
  }, [ticks]);

  useEffect(() => {
    return () => particleGeometry.dispose();
  }, [particleGeometry]);

  useFrame((_, delta) => {
    if (!reduceMotion) {
      elapsed.current += Math.min(
        delta,
        0.05,
      );
    }

    const t = elapsed.current;

    // Barrido de polo a polo.
    const latitude = reduceMotion
      ? 0
      : Math.sin(t * 0.85) * 1.42;

    const height =
      Math.sin(latitude) * 1.025;

    const radius =
      Math.max(
        0.05,
        Math.cos(latitude) * 1.025,
      );

    if (sweep.current) {
      sweep.current.position.y = height;

      sweep.current.scale.set(
        radius,
        1,
        radius,
      );
    }

    // Rotación de los instrumentos exteriores.
    if (orbit.current) {
      orbit.current.rotation.y =
        reduceMotion ? 0.35 : t * 0.12;

      orbit.current.rotation.z =
        -0.35;
    }

    if (particles.current) {
      particles.current.rotation.y =
        reduceMotion ? 0 : -t * 0.15;
    }

    if (marker.current) {
      const angle =
        reduceMotion ? 0 : t * 0.8;

      marker.current.position.set(
        Math.cos(angle) * 1.42,
        Math.sin(angle) * 1.42,
        0,
      );
    }
  });

  return (
    <group>
      {/* RETÍCULA SOBRE LA SUPERFICIE */}

      {layer !== 'optical' &&
        layer !== 'signal' && (
          <lineSegments>
            <primitive
              object={grid}
              attach="geometry"
            />

            <lineBasicMaterial
              color={tone}
              transparent
              opacity={
                layer === 'holographic'
                  ? 0.9
                  : 0.42
              }
              depthWrite={false}
              toneMapped={false}
            />
          </lineSegments>
        )}

      {/* RESPLANDOR HOLOGRÁFICO */}

      {layer === 'holographic' && (
        <mesh>
          <sphereGeometry
            args={[1.035, 48, 32]}
          />

          <meshBasicMaterial
            color={tone}
            transparent
            opacity={0.1}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* BARRIDO DE ESCANEO */}

      <group ref={sweep}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry
            args={[1, 0.009, 8, 96]}
          />

          <meshBasicMaterial
            color="#E6FCFF"
            transparent
            opacity={0.95}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry
            args={[1, 0.028, 8, 96]}
          />

          <meshBasicMaterial
            color={tone}
            transparent
            opacity={0.25}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry
            args={[1, 0.055, 8, 96]}
          />

          <meshBasicMaterial
            color={tone}
            transparent
            opacity={0.07}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ANILLOS EXTERIORES */}

      <group ref={orbit}>
        <mesh rotation-x={0.7}>
          <torusGeometry
            args={[1.42, 0.006, 6, 96]}
          />

          <meshBasicMaterial
            color={tone}
            transparent
            opacity={0.5}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        <mesh rotation-x={-0.8}>
          <torusGeometry
            args={[1.52, 0.004, 6, 96]}
          />

          <meshBasicMaterial
            color={tone}
            transparent
            opacity={0.25}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        <lineSegments>
          <primitive
            object={ticks}
            attach="geometry"
          />

          <lineBasicMaterial
            color={tone}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </lineSegments>

        <mesh ref={marker}>
          <sphereGeometry
            args={[0.025, 12, 8]}
          />

          <meshBasicMaterial
            color="#FFFFFF"
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* PARTÍCULAS DE OBSERVACIÓN */}

      <group ref={particles}>
        <points>
          <primitive
            object={particleGeometry}
            attach="geometry"
          />

          <pointsMaterial
            color={tone}
            size={0.022}
            sizeAttenuation
            transparent
            opacity={0.7}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </points>
      </group>
    </group>
  );
}
