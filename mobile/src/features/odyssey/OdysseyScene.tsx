import { memo, useMemo } from 'react';

import {
    Canvas,
    Circle,
    Group,
    Picture,
    Rect,
    Skia,
    vec,
    type SkPicture,
    type SkCanvas,
} from '@shopify/react-native-skia';

import {
    useDerivedValue,
    type SharedValue,
} from 'react-native-reanimated';

import {
    StyleSheet,
    View,
} from 'react-native';

import type {
    AsteroidRunState,
} from './simulation';

type SceneProps = {
    scene: SharedValue<AsteroidRunState>;
    width: number;
    height: number;
    reduceMotion: boolean;
};

const MAX_ASTEROIDS = 32;
const MAX_SAMPLES = 12;
const MAX_PARTICLES = 48;

/* =========================================
   UTILIDADES GRÁFICAS
========================================= */

function random(seed: number) {
    const value =
        Math.sin(seed * 127.1 + 311.7) *
        43758.5453;

    return value - Math.floor(value);
}

function paint(color: string) {
    const result = Skia.Paint();

    result.setColor(Skia.Color(color));
    result.setAntiAlias(true);

    return result;
}

function drawPath(
    canvas: SkCanvas,
    path: string,
    color: string,
) {
    const shape =
        Skia.Path.MakeFromSVGString(path);

    if (shape) {
        canvas.drawPath(shape, paint(color));
    }
}

function recordPicture(
    width: number,
    height: number,
    draw: (canvas: SkCanvas) => void,
): SkPicture {
    const recorder = Skia.PictureRecorder();

    const canvas = recorder.beginRecording(
        Skia.XYWHRect(
            -width / 2,
            -height / 2,
            width,
            height,
        ),
    );

    draw(canvas);

    return recorder.finishRecordingAsPicture();
}

/* =========================================
   FONDO PRECALCULADO
========================================= */

function createBackground(
    width: number,
    height: number,
) {
    const recorder = Skia.PictureRecorder();

    const canvas = recorder.beginRecording(
        Skia.XYWHRect(0, 0, width, height),
    );

    const bounds =
        Skia.XYWHRect(0, 0, width, height);

    canvas.drawRect(
        bounds,
        paint('#03050D'),
    );

    const clouds = [
        {
            x: width * 0.12,
            y: height * 0.25,
            radius: width * 0.95,
            color: '#263F7977',
        },
        {
            x: width * 0.9,
            y: height * 0.7,
            radius: width * 0.85,
            color: '#53387B55',
        },
    ];

    clouds.forEach(cloud => {
        const brush = Skia.Paint();

        brush.setShader(
            Skia.Shader.MakeRadialGradient(
                vec(cloud.x, cloud.y),
                cloud.radius,
                [
                    Skia.Color(cloud.color),
                    Skia.Color('#101A3033'),
                    Skia.Color('#00000000'),
                ],
                [0, 0.5, 1],
                0,
            ),
        );

        canvas.drawRect(bounds, brush);
    });

    // Estrellas lejanas estáticas.

    for (let index = 0; index < 100; index++) {
        const x = random(index + 10) * width;

        const y = random(index + 200) * height;

        const radius =
            index % 11 === 0 ? 1.2 : 0.55;

        canvas.drawCircle(
            x,
            y,
            radius,
            paint(
                index % 7 === 0
                    ? '#81DFFF99'
                    : '#EDF3FC77',
            ),
        );
    }

    // Polvo interestelar.

    for (let index = 0; index < 12; index++) {
        const x = random(index + 500) * width;
        const y = random(index + 600) * height;
        const radius = 18 + random(index) * 40;

        const brush = Skia.Paint();

        brush.setShader(
            Skia.Shader.MakeRadialGradient(
                vec(x, y),
                radius,
                [
                    Skia.Color('#537DFF12'),
                    Skia.Color('#00000000'),
                ],
                null,
                0,
            ),
        );

        canvas.drawCircle(
            x,
            y,
            radius,
            brush,
        );
    }

    return recorder.finishRecordingAsPicture();
}

/* =========================================
   ASTEROIDES PRECALCULADOS
========================================= */

function createAsteroid(variant: number) {
    return recordPicture(128, 128, canvas => {
        const radius = 50;

        const points = Array.from(
            { length: 12 },
            (_, index) => {
                const angle =
                    (index / 12) * Math.PI * 2;

                const distance =
                    radius *
                    (
                        0.76 +
                        random(variant * 30 + index) * 0.24
                    );

                const x = Math.cos(angle) * distance;
                const y = Math.sin(angle) * distance;

                return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
            },
        );

        const pathData = `${points.join(' ')} Z`;

        const shape =
            Skia.Path.MakeFromSVGString(pathData);

        if (!shape) {
            return;
        }

        const surface = Skia.Paint();

        surface.setAntiAlias(true);

        surface.setShader(
            Skia.Shader.MakeRadialGradient(
                vec(-20, -24),
                82,
                [
                    Skia.Color('#C2B2A0'),
                    Skia.Color('#88796D'),
                    Skia.Color('#51494A'),
                    Skia.Color('#1A1B25'),
                ],
                [0, 0.28, 0.58, 1],
                0,
            ),
        );

        canvas.drawPath(shape, surface);

        canvas.save();

        canvas.clipPath(shape, 1, true);

        // Relieve.

        drawPath(
            canvas,
            'M -50 -10 L -20 -35 L 5 -10 L -17 10 Z',
            '#D6C3AB33',
        );

        drawPath(
            canvas,
            'M 5 -10 L 40 -25 L 50 20 L 10 35 Z',
            '#15151B55',
        );

        drawPath(
            canvas,
            'M -40 20 L -10 7 L 8 45 L -30 45 Z',
            '#B6A39433',
        );

        // Cráteres.

        for (let index = 0; index < 7; index++) {
            const seed = variant * 40 + index;

            const x = random(seed + 80) * 65 - 32;
            const y = random(seed + 100) * 65 - 32;

            const size =
                4 + random(seed + 120) * 9;

            canvas.drawCircle(
                x,
                y,
                size + 1,
                paint('#B6A18B44'),
            );

            const crater = Skia.Paint();

            crater.setAntiAlias(true);

            crater.setShader(
                Skia.Shader.MakeRadialGradient(
                    vec(x + size * 0.3, y + size * 0.3),
                    size * 1.5,
                    [
                        Skia.Color('#171820'),
                        Skia.Color('#3A3438'),
                        Skia.Color('#817064'),
                    ],
                    null,
                    0,
                ),
            );

            canvas.drawCircle(x, y, size, crater);
        }

        // Textura mineral.

        for (let index = 0; index < 36; index++) {
            const x =
                random(variant * 80 + index + 200) *
                100 - 50;

            const y =
                random(variant * 80 + index + 300) *
                100 - 50;

            canvas.drawCircle(
                x,
                y,
                0.6 + random(index + 500) * 1.7,
                paint(
                    index % 2 === 0
                        ? '#D6C3AB55'
                        : '#15151B66',
                ),
            );
        }

        canvas.restore();
    });
}

/* =========================================
   NAVE PRECALCULADA
========================================= */

function createSpaceship() {
    return recordPicture(90, 90, canvas => {
        const hull =
            Skia.Path.MakeFromSVGString(
                'M 0 -30 L 9 -12 L 13 12 L 8 21 L -8 21 L -13 12 L -9 -12 Z',
            );

        drawPath(
            canvas,
            'M -7 -12 L -27 7 L -29 19 L -12 13 L -5 4 Z',
            '#849BB8',
        );

        drawPath(
            canvas,
            'M 7 -12 L 27 7 L 29 19 L 12 13 L 5 4 Z',
            '#607895',
        );

        if (hull) {
            const brush = Skia.Paint();

            brush.setAntiAlias(true);

            brush.setShader(
                Skia.Shader.MakeLinearGradient(
                    vec(-13, -10),
                    vec(13, 10),
                    [
                        Skia.Color('#465B78'),
                        Skia.Color('#D7E5F2'),
                        Skia.Color('#A4B7CF'),
                        Skia.Color('#34465F'),
                    ],
                    null,
                    0,
                ),
            );

            canvas.drawPath(hull, brush);
        }

        drawPath(
            canvas,
            'M 0 -27 L 4 -12 L 5 13 L 0 19 L -5 13 L -4 -12 Z',
            '#E1EAF3',
        );

        drawPath(
            canvas,
            'M 0 -18 L 6 -8 L 5 2 L 0 6 L -5 2 L -6 -8 Z',
            '#183E61',
        );

        drawPath(
            canvas,
            'M -2 -14 L -4 -7 L -3 -2 L -1 -8 Z',
            '#BCEFFF',
        );

        drawPath(
            canvas,
            'M -9 2 L -20 10 L -19 14 L -9 9 Z',
            '#18283E',
        );

        drawPath(
            canvas,
            'M 9 2 L 20 10 L 19 14 L 9 9 Z',
            '#18283E',
        );

        const circuit = paint('#81DFFF');

        circuit.setStrokeWidth(1.5);

        canvas.drawLine(
            -9, -6, -24, 12, circuit,
        );

        canvas.drawLine(
            9, -6, 24, 12, circuit,
        );

        [-10, 10].forEach(x => {
            canvas.drawRect(
                Skia.XYWHRect(x - 5, 10, 10, 11),
                paint('#26364D'),
            );

            canvas.drawRect(
                Skia.XYWHRect(x - 3.5, 17, 7, 3),
                paint('#C8F5FF'),
            );
        });

        canvas.drawCircle(
            -27, 16, 1.8, paint('#FF667A'),
        );

        canvas.drawCircle(
            27, 16, 1.8, paint('#75DFB5'),
        );

        canvas.drawCircle(
            0, 12, 1.7, paint('#81DFFF'),
        );
    });
}

/* =========================================
   PROPULSORES
========================================= */

function createThruster() {
    return recordPicture(80, 140, canvas => {
        [-10, 10].forEach(x => {
            const flame =
                Skia.Path.MakeFromSVGString(
                    `M ${x - 5} 18
           Q ${x - 5} 35 ${x} 53
           Q ${x + 5} 35 ${x + 5} 18 Z`,
                );

            if (!flame) return;

            const brush = Skia.Paint();

            brush.setAntiAlias(true);

            brush.setShader(
                Skia.Shader.MakeLinearGradient(
                    vec(x, 18),
                    vec(x, 53),
                    [
                        Skia.Color('#E8FCFF'),
                        Skia.Color('#81DFFF'),
                        Skia.Color('#537DFF99'),
                        Skia.Color('#537DFF00'),
                    ],
                    null,
                    0,
                ),
            );

            canvas.drawPath(flame, brush);
        });
    });
}

/* =========================================
   CRISTAL PRECALCULADO
========================================= */

function createCrystal() {
    return recordPicture(60, 60, canvas => {
        const glow = Skia.Paint();

        glow.setShader(
            Skia.Shader.MakeRadialGradient(
                vec(0, 0),
                24,
                [
                    Skia.Color('#75DFB577'),
                    Skia.Color('#75DFB522'),
                    Skia.Color('#75DFB500'),
                ],
                null,
                0,
            ),
        );

        canvas.drawCircle(0, 0, 24, glow);

        drawPath(
            canvas,
            'M 0 -11 L 8 -3 L 6 7 L 0 12 L -6 7 L -8 -3 Z',
            '#75DFB5',
        );

        drawPath(
            canvas,
            'M 0 -11 L 0 12 L -8 -3 Z',
            '#D7FFF2',
        );

        drawPath(
            canvas,
            'M 0 -11 L 8 -3 L 0 2 L -8 -3 Z',
            '#C7FFEE',
        );

        drawPath(
            canvas,
            'M 0 2 L 8 -3 L 6 7 L 0 12 Z',
            '#167E79',
        );
    });
}

/* =========================================
   ASTEROIDE ANIMADO
========================================= */

const AsteroidSprite = memo(
    function AsteroidSprite({
        index,
        scene,
        pictures,
        width,
        height,
        reduceMotion,
    }: {
        index: number;
        scene: SharedValue<AsteroidRunState>;
        pictures: SkPicture[];
        width: number;
        height: number;
        reduceMotion: boolean;
    }) {
        const opacity = useDerivedValue(() => {
            return scene.value.obstacles[index]
                ? 1
                : 0;
        });

        const transform = useDerivedValue(() => {
            const state = scene.value;

            const obstacle = state.obstacles[index];

            if (!obstacle) {
                return [
                    { translateX: -200 },
                    { translateY: -200 },
                    { rotate: 0 },
                    { scale: 0.01 },
                ];
            }

            const radius = Math.max(
                8,
                obstacle.radius * width,
            );

            return [
                {
                    translateX: obstacle.x * width,
                },
                {
                    translateY: obstacle.y * height,
                },
                {
                    rotate:
                        obstacle.id * 0.7 +
                        (
                            reduceMotion
                                ? 0
                                : state.elapsed *
                                (
                                    obstacle.id % 2 === 0
                                        ? 0.5
                                        : -0.35
                                )
                        ),
                },
                {
                    scale: radius / 50,
                },
            ];
        });

        return (
            <Group
                opacity={opacity}
                transform={transform}
            >
                <Picture
                    picture={
                        pictures[index % pictures.length]
                    }
                />
            </Group>
        );
    },
);

/* =========================================
   CRISTAL ANIMADO
========================================= */

const SampleSprite = memo(
    function SampleSprite({
        index,
        scene,
        picture,
        width,
        height,
        reduceMotion,
    }: {
        index: number;
        scene: SharedValue<AsteroidRunState>;
        picture: SkPicture;
        width: number;
        height: number;
        reduceMotion: boolean;
    }) {
        const opacity = useDerivedValue(() => {
            return scene.value.samplesInField[index]
                ? 1
                : 0;
        });

        const transform = useDerivedValue(() => {
            const state = scene.value;

            const sample =
                state.samplesInField[index];

            return [
                {
                    translateX:
                        sample ? sample.x * width : -200,
                },
                {
                    translateY:
                        sample ? sample.y * height : -200,
                },
                {
                    scale:
                        reduceMotion
                            ? 1
                            : 1 +
                            Math.sin(state.elapsed * 5) *
                            0.1,
                },
            ];
        });

        return (
            <Group
                opacity={opacity}
                transform={transform}
            >
                <Picture picture={picture} />
            </Group>
        );
    },
);

/* =========================================
   PARTÍCULAS
========================================= */

const ParticleSprite = memo(
    function ParticleSprite({
        index,
        scene,
        width,
        height,
    }: {
        index: number;
        scene: SharedValue<AsteroidRunState>;
        width: number;
        height: number;
    }) {
        const x = useDerivedValue(() => {
            const particle =
                scene.value.particles[index];

            return particle
                ? particle.x * width
                : -100;
        });

        const y = useDerivedValue(() => {
            const particle =
                scene.value.particles[index];

            return particle
                ? particle.y * height
                : -100;
        });

        const opacity = useDerivedValue(() => {
            const particle =
                scene.value.particles[index];

            return particle
                ? Math.min(1, particle.life / 0.45)
                : 0;
        });

        return (
            <Group opacity={opacity}>
                <Circle
                    cx={x}
                    cy={y}
                    r={2.4}
                    color="#537DFF66"
                />

                <Circle
                    cx={x}
                    cy={y}
                    r={1}
                    color="#C8F5FF"
                />
            </Group>
        );
    },
);

/* =========================================
   ESTRELLAS CERCANAS
========================================= */

const MovingStar = memo(
    function MovingStar({
        index,
        scene,
        width,
        height,
        reduceMotion,
    }: {
        index: number;
        scene: SharedValue<AsteroidRunState>;
        width: number;
        height: number;
        reduceMotion: boolean;
    }) {
        const initialX = random(index + 2000);
        const initialY = random(index + 3000);

        const speed =
            0.025 + random(index + 4000) * 0.07;

        const y = useDerivedValue(() => {
            const movement = reduceMotion
                ? 0
                : scene.value.elapsed * speed;

            return (
                ((initialY + movement) % 1) *
                height
            );
        });

        return (
            <Circle
                cx={initialX * width}
                cy={y}
                r={index % 5 === 0 ? 1.4 : 0.8}
                color={
                    index % 4 === 0
                        ? '#81DFFFBB'
                        : '#EDF3FC99'
                }
            />
        );
    },
);

/* =========================================
   NAVE ANIMADA
========================================= */

function ShipSprite({
    scene,
    picture,
    thruster,
    width,
    height,
    reduceMotion,
}: {
    scene: SharedValue<AsteroidRunState>;
    picture: SkPicture;
    thruster: SkPicture;
    width: number;
    height: number;
    reduceMotion: boolean;
}) {
    const transform = useDerivedValue(() => {
        return [
            {
                translateX:
                    scene.value.ship.x * width,
            },
            {
                translateY:
                    scene.value.ship.y * height,
            },
        ];
    });

    const flameOpacity = useDerivedValue(() => {
        const state = scene.value;

        if (state.status !== 'running') {
            return 0.25;
        }

        return reduceMotion
            ? 0.9
            : 0.8 +
            Math.sin(state.elapsed * 35) * 0.2;
    });

    const damageOpacity = useDerivedValue(() => {
        return scene.value.collisionCooldown > 0.45
            ? 1
            : 0;
    });

    return (
        <Group transform={transform}>
            <Group opacity={flameOpacity}>
                <Picture picture={thruster} />
            </Group>

            <Picture picture={picture} />

            <Group opacity={damageOpacity}>
                <Circle
                    cx={0}
                    cy={0}
                    r={38}
                    color="#FF667A22"
                />

                <Circle
                    cx={0}
                    cy={0}
                    r={38}
                    color="#FF667A"
                    style="stroke"
                    strokeWidth={1.5}
                />
            </Group>
        </Group>
    );
}

/* =========================================
   RECURSOS COMPARTIDOS
========================================= */

function SceneContent({
    scene,
    width,
    height,
    reduceMotion,
}: SceneProps) {
    const background = useMemo(
        () => createBackground(width, height),
        [width, height],
    );

    const resources = useMemo(
        () => ({
            asteroids: Array.from(
                { length: 8 },
                (_, index) => createAsteroid(index),
            ),
            ship: createSpaceship(),
            thruster: createThruster(),
            crystal: createCrystal(),
        }),
        [],
    );

    return (
        <Canvas style={styles.canvas}>
            <Picture picture={background} />

            {/* Estrellas en movimiento */}

            {Array.from(
                { length: 24 },
                (_, index) => (
                    <MovingStar
                        key={`star-${index}`}
                        index={index}
                        scene={scene}
                        width={width}
                        height={height}
                        reduceMotion={reduceMotion}
                    />
                ),
            )}

            {/* Guías de vuelo */}

            <Rect
                x={12}
                y={12}
                width={width - 24}
                height={height - 24}
                color="#81DFFF22"
                style="stroke"
                strokeWidth={0.7}
            />

            {/* Asteroides reutilizables */}

            {Array.from(
                { length: MAX_ASTEROIDS },
                (_, index) => (
                    <AsteroidSprite
                        key={`asteroid-${index}`}
                        index={index}
                        scene={scene}
                        pictures={resources.asteroids}
                        width={width}
                        height={height}
                        reduceMotion={reduceMotion}
                    />
                ),
            )}

            {/* Muestras reutilizables */}

            {Array.from(
                { length: MAX_SAMPLES },
                (_, index) => (
                    <SampleSprite
                        key={`sample-${index}`}
                        index={index}
                        scene={scene}
                        picture={resources.crystal}
                        width={width}
                        height={height}
                        reduceMotion={reduceMotion}
                    />
                ),
            )}

            {/* Partículas */}

            {!reduceMotion &&
                Array.from(
                    { length: MAX_PARTICLES },
                    (_, index) => (
                        <ParticleSprite
                            key={`particle-${index}`}
                            index={index}
                            scene={scene}
                            width={width}
                            height={height}
                        />
                    ),
                )}

            {/* Nave */}

            <ShipSprite
                scene={scene}
                picture={resources.ship}
                thruster={resources.thruster}
                width={width}
                height={height}
                reduceMotion={reduceMotion}
            />
        </Canvas>
    );
}

/* =========================================
   ESCENARIO PRINCIPAL
========================================= */

export const OdysseyScene = memo(
    function OdysseyScene({
        scene,
        width,
        height,
        reduceMotion,
    }: SceneProps) {
        if (width <= 24 || height <= 24) {
            return null;
        }

        return (
            <View
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={StyleSheet.absoluteFill}
            >
                <SceneContent
                    scene={scene}
                    width={width}
                    height={height}
                    reduceMotion={reduceMotion}
                />
            </View>
        );
    },
    (previous, next) =>
        previous.scene === next.scene &&
        previous.width === next.width &&
        previous.height === next.height &&
        previous.reduceMotion === next.reduceMotion,
);

const styles = StyleSheet.create({
    canvas: {
        flex: 1,
    },
});
