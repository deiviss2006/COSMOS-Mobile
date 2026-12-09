
import {
  Skia,
  vec,
  type SkCanvas,
  type SkPicture,
} from "@shopify/react-native-skia";

import type { ShipId, ShipSkin } from "./progression";

type ShipGeometry = {
  hull: string;
  leftWing: string;
  rightWing: string;
  cockpit: string;
  armor: string;
};

const geometries: Record<ShipId, ShipGeometry> = {
  cosmos: {
    hull: "M 0 -32 L 10 -13 L 14 12 L 8 23 L -8 23 L -14 12 L -10 -13 Z",
    leftWing: "M -7 -12 L -27 7 L -29 19 L -12 13 L -5 4 Z",
    rightWing: "M 7 -12 L 27 7 L 29 19 L 12 13 L 5 4 Z",
    cockpit: "M 0 -21 L 6 -9 L 5 2 L 0 7 L -5 2 L -6 -9 Z",
    armor: "M 0 -29 L 4 -13 L 5 13 L 0 20 L -5 13 L -4 -13 Z",
  },

  phantom: {
    hull: "M 0 -34 L 9 -15 L 15 8 L 8 23 L -8 23 L -15 8 L -9 -15 Z",
    leftWing: "M -8 -10 L -31 -24 L -26 13 L -14 22 L -5 5 Z",
    rightWing: "M 8 -10 L 31 -24 L 26 13 L 14 22 L 5 5 Z",
    cockpit: "M 0 -24 L 5 -11 L 4 4 L 0 8 L -4 4 L -5 -11 Z",
    armor: "M 0 -30 L 3 -15 L 8 10 L 0 19 L -8 10 L -3 -15 Z",
  },

  solaris: {
    hull: "M 0 -32 L 15 -20 L 18 8 L 12 23 L -12 23 L -18 8 L -15 -20 Z",
    leftWing: "M -10 -10 L -29 -2 L -32 20 L -19 24 L -10 12 Z",
    rightWing: "M 10 -10 L 29 -2 L 32 20 L 19 24 L 10 12 Z",
    cockpit: "M 0 -23 L 9 -12 L 7 2 L 0 8 L -7 2 L -9 -12 Z",
    armor: "M 0 -29 L 10 -17 L 9 13 L 0 20 L -9 13 L -10 -17 Z",
  },

  nova: {
    hull: "M 0 -35 L 8 -23 L 15 -9 L 18 13 L 8 23 L -8 23 L -18 13 L -15 -9 L -8 -23 Z",
    leftWing: "M -9 -16 L -31 1 L -26 25 L -17 14 L -8 18 L -4 1 Z",
    rightWing: "M 9 -16 L 31 1 L 26 25 L 17 14 L 8 18 L 4 1 Z",
    cockpit: "M 0 -26 L 7 -13 L 6 2 L 0 9 L -6 2 L -7 -13 Z",
    armor: "M 0 -31 L 5 -20 L 10 9 L 0 20 L -10 9 L -5 -20 Z",
  },
};

function paint(color: string) {
  const brush = Skia.Paint();

  brush.setColor(Skia.Color(color));
  brush.setAntiAlias(true);

  return brush;
}

function drawPath(
  canvas: SkCanvas,
  data: string,
  color: string,
) {
  const path = Skia.Path.MakeFromSVGString(data);

  if (path) {
    canvas.drawPath(path, paint(color));
  }
}

function drawMetal(
  canvas: SkCanvas,
  data: string,
  ship: ShipSkin,
  reverse = false,
) {
  const path = Skia.Path.MakeFromSVGString(data);

  if (!path) return;

  const brush = Skia.Paint();

  brush.setAntiAlias(true);

  brush.setShader(
    Skia.Shader.MakeLinearGradient(
      vec(reverse ? 32 : -32, -25),
      vec(reverse ? -32 : 32, 25),
      [
        Skia.Color(ship.secondary),
        Skia.Color(ship.primary),
        Skia.Color(ship.primary),
        Skia.Color(ship.secondary),
      ],
      [0, 0.35, 0.65, 1],
      0,
    ),
  );

  canvas.drawPath(path, brush);
}

function drawLine(
  canvas: SkCanvas,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 1,
) {
  const brush = paint(color);

  brush.setStrokeWidth(width);

  canvas.drawLine(x1, y1, x2, y2, brush);
}

function recordPicture(
  draw: (canvas: SkCanvas) => void,
): SkPicture {
  const recorder = Skia.PictureRecorder();

  const canvas = recorder.beginRecording(
    Skia.XYWHRect(-48, -48, 96, 120),
  );

  draw(canvas);

  return recorder.finishRecordingAsPicture();
}

/* =========================================
   CUERPO DE LA NAVE
========================================= */

export function createShipPicture(
  ship: ShipSkin,
): SkPicture {
  const geometry = geometries[ship.id];

  return recordPicture((canvas) => {
    // Iluminación ambiental.

    const ambient = Skia.Paint();

    ambient.setShader(
      Skia.Shader.MakeRadialGradient(
        vec(0, 8),
        44,
        [
          Skia.Color(`${ship.glow}25`),
          Skia.Color(`${ship.glow}08`),
          Skia.Color(`${ship.glow}00`),
        ],
        [0, 0.5, 1],
        0,
      ),
    );

    canvas.drawCircle(0, 8, 44, ambient);

    // Alas metálicas.

    drawMetal(canvas, geometry.leftWing, ship);
    drawMetal(canvas, geometry.rightWing, ship, true);

    // Paneles de las alas.

    drawPath(
      canvas,
      "M -9 -3 L -23 8 L -21 14 L -9 9 Z",
      "#080F20",
    );

    drawPath(
      canvas,
      "M 9 -3 L 23 8 L 21 14 L 9 9 Z",
      "#080F20",
    );

    // Casco central.

    drawMetal(canvas, geometry.hull, ship);

    drawPath(
      canvas,
      geometry.armor,
      ship.secondary,
    );

    // Reflejos sobre el fuselaje.

    drawPath(
      canvas,
      "M 0 -29 L -3 -16 L -3 12 L 0 17 Z",
      "#FFFFFF44",
    );

    // Cabina.

    drawPath(
      canvas,
      geometry.cockpit,
      "#081424",
    );

    drawPath(
      canvas,
      "M 0 -20 L 4 -10 L 3 0 L 0 5 L -3 0 L -4 -10 Z",
      ship.glow,
    );

    drawPath(
      canvas,
      "M -1 -17 L -3 -10 L -2 -2 L 0 -10 Z",
      "#EDF3FC",
    );

    // Circuitos luminosos.

    [-1, 1].forEach((side) => {
      drawLine(
        canvas,
        side * 9,
        -5,
        side * 22,
        10,
        `${ship.glow}44`,
        4,
      );

      drawLine(
        canvas,
        side * 9,
        -5,
        side * 22,
        10,
        ship.glow,
        1.4,
      );

      // Carcasa de los motores.

      canvas.drawRect(
        Skia.XYWHRect(side * 10 - 5, 12, 10, 11),
        paint("#111827"),
      );

      canvas.drawRect(
        Skia.XYWHRect(side * 10 - 3.5, 19, 7, 3),
        paint(ship.glow),
      );

      canvas.drawRect(
        Skia.XYWHRect(side * 10 - 2, 20, 4, 1.5),
        paint("#EDF3FC"),
      );

      // Detalles mecánicos.

      for (let index = 0; index < 3; index++) {
        drawLine(
          canvas,
          side * 7,
          9 + index * 3,
          side * 12,
          9 + index * 3,
          "#FFFFFF33",
          0.7,
        );
      }
    });

    // Detalles exclusivos de cada modelo.

    if (ship.id === "phantom") {
      [-1, 1].forEach((side) => {
        drawLine(
          canvas,
          side * 29,
          -20,
          side * 24,
          10,
          ship.glow,
          1.5,
        );
      });
    }

    if (ship.id === "solaris") {
      [-1, 1].forEach((side) => {
        canvas.drawCircle(
          side * 25,
          12,
          5,
          paint("#392513"),
        );

        canvas.drawCircle(
          side * 25,
          12,
          3,
          paint(ship.glow),
        );

        canvas.drawCircle(
          side * 25,
          12,
          1.5,
          paint("#FFF3D6"),
        );
      });
    }

    if (ship.id === "nova") {
      [-1, 1].forEach((side) => {
        drawPath(
          canvas,
          `M ${side * 16} -4
           L ${side * 28} 3
           L ${side * 23} 12
           L ${side * 16} 6 Z`,
          "#EDF3FC",
        );

        drawLine(
          canvas,
          side * 17,
          -1,
          side * 25,
          5,
          ship.glow,
          2,
        );
      });
    }

    // Luces de navegación.

    canvas.drawCircle(
      -26,
      14,
      1.5,
      paint("#FF667A"),
    );

    canvas.drawCircle(
      26,
      14,
      1.5,
      paint("#75DFB5"),
    );

    // Núcleo energético.

    canvas.drawCircle(
      0,
      13,
      3.5,
      paint(`${ship.glow}44`),
    );

    canvas.drawCircle(
      0,
      13,
      1.8,
      paint(ship.glow),
    );
  });
}

/* =========================================
   PROPULSIÓN PERSONALIZADA
========================================= */

export function createShipThruster(
  ship: ShipSkin,
): SkPicture {
  return recordPicture((canvas) => {
    [-10, 10].forEach((x) => {
      const glow = Skia.Paint();

      glow.setShader(
        Skia.Shader.MakeRadialGradient(
          vec(x, 32),
          20,
          [
            Skia.Color(`${ship.glow}66`),
            Skia.Color(`${ship.glow}22`),
            Skia.Color(`${ship.glow}00`),
          ],
          [0, 0.45, 1],
          0,
        ),
      );

      canvas.drawCircle(x, 32, 20, glow);

      const flame = Skia.Path.MakeFromSVGString(
        `M ${x - 5} 21
         Q ${x - 6} 37 ${x} 56
         Q ${x + 6} 37 ${x + 5} 21 Z`,
      );

      if (!flame) return;

      const brush = Skia.Paint();

      brush.setAntiAlias(true);

      brush.setShader(
        Skia.Shader.MakeLinearGradient(
          vec(x, 21),
          vec(x, 56),
          [
            Skia.Color("#EDF3FC"),
            Skia.Color(ship.glow),
            Skia.Color(`${ship.glow}88`),
            Skia.Color(`${ship.glow}00`),
          ],
          [0, 0.25, 0.65, 1],
          0,
        ),
      );

      canvas.drawPath(flame, brush);
    });
  });
}
