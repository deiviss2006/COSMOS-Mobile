export type GlossaryEntry = {
  id: string;
  term: string;
  category: string;
  definition: string;
  symbol: string;
};

export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    id: "astronomical-unit",
    term: "Unidad astronómica",
    category: "DISTANCIAS",
    symbol: "AU",
    definition:
      "Unidad de longitud equivalente exactamente a 149.597.870,7 kilómetros. Se utiliza para expresar distancias dentro del sistema solar.",
  },
  {
    id: "light-year",
    term: "Año luz",
    category: "DISTANCIAS",
    symbol: "LY",
    definition:
      "Distancia que recorre la luz en el vacío durante un año juliano. Equivale aproximadamente a 9,46 billones de kilómetros. No es una unidad de tiempo.",
  },
  {
    id: "radius",
    term: "Radio medio",
    category: "DIMENSIONES",
    symbol: "R",
    definition:
      "Medida representativa de la distancia entre el centro y la superficie de un cuerpo celeste. Existen diferentes convenciones para calcularlo.",
  },
  {
    id: "diameter",
    term: "Diámetro",
    category: "DIMENSIONES",
    symbol: "D",
    definition:
      "Distancia entre dos puntos opuestos de una esfera pasando por su centro. En una esfera equivale al doble del radio.",
  },
  {
    id: "gravity",
    term: "Gravedad superficial",
    category: "FÍSICA",
    symbol: "g",
    definition:
      "Aceleración gravitatoria en una superficie o nivel de referencia de un cuerpo celeste. Generalmente se expresa en metros por segundo al cuadrado.",
  },
  {
    id: "orbit",
    term: "Órbita",
    category: "MECÁNICA ORBITAL",
    symbol: "◎",
    definition:
      "Trayectoria que sigue un objeto bajo la influencia gravitatoria de otros cuerpos.",
  },
  {
    id: "semimajor-axis",
    term: "Semieje mayor",
    category: "MECÁNICA ORBITAL",
    symbol: "a",
    definition:
      "Mitad del eje más largo de una órbita elíptica. Permite describir el tamaño de la órbita.",
  },
  {
    id: "orbital-period",
    term: "Período orbital",
    category: "MECÁNICA ORBITAL",
    symbol: "T",
    definition:
      "Tiempo que tarda un cuerpo celeste en completar una órbita, según el sistema de referencia utilizado.",
  },
  {
    id: "rotation",
    term: "Rotación sideral",
    category: "MOVIMIENTO",
    symbol: "↻",
    definition:
      "Movimiento de un cuerpo sobre su propio eje medido respecto a las estrellas distantes.",
  },
  {
    id: "retrograde",
    term: "Rotación retrógrada",
    category: "MOVIMIENTO",
    symbol: "↺",
    definition:
      "Rotación cuyo sentido es contrario al sentido de referencia del movimiento orbital.",
  },
  {
    id: "obliquity",
    term: "Oblicuidad",
    category: "MOVIMIENTO",
    symbol: "θ",
    definition:
      "Ángulo entre el eje de rotación de un cuerpo y la perpendicular a su plano orbital.",
  },
  {
    id: "kelvin",
    term: "Kelvin",
    category: "TEMPERATURA",
    symbol: "K",
    definition:
      "Unidad de temperatura termodinámica del Sistema Internacional. Su escala comienza en el cero absoluto.",
  },
  {
    id: "dwarf-planet",
    term: "Planeta enano",
    category: "CLASIFICACIÓN",
    symbol: "◇",
    definition:
      "Cuerpo que orbita alrededor del Sol, posee suficiente masa para adquirir una forma aproximadamente redonda, no es un satélite y no ha limpiado su vecindad orbital.",
  },
  {
    id: "gas-giant",
    term: "Gigante gaseoso",
    category: "CLASIFICACIÓN",
    symbol: "G",
    definition:
      "Planeta de gran tamaño compuesto principalmente por hidrógeno y helio, como Júpiter y Saturno.",
  },
  {
    id: "ice-giant",
    term: "Gigante helado",
    category: "CLASIFICACIÓN",
    symbol: "I",
    definition:
      "Planeta gigante con una proporción importante de elementos más pesados que el hidrógeno y el helio. Urano y Neptuno pertenecen a esta categoría.",
  },
];