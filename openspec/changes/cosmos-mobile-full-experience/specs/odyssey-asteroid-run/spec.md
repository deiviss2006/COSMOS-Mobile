# Spec Delta

## Purpose

Permite jugar una misión completa de COSMOS Odyssey en el dispositivo, con controles táctiles, simulación de riesgo y objetivos científicos, y conserva localmente el mejor resultado de la persona.

## ADDED Requirements

### Requirement: Inicio y control de la nave
Asteroid Run SHALL permitir iniciar una misión y controlar la posición de la nave mediante entrada táctil continua, dentro de los límites del campo de juego.

#### Scenario: Control durante una misión activa
- **WHEN** la persona arrastra el control táctil mientras la misión está activa
- **THEN** la nave responde en el campo espacial y no sale de los límites definidos para la misión

#### Scenario: Control accesible alternativo
- **WHEN** la persona utiliza TalkBack o no puede ejecutar un gesto continuo
- **THEN** puede dirigir la nave con controles accesibles discretos y recibe el estado actual de la misión

### Requirement: Campo dinámico y dificultad progresiva
La misión SHALL presentar un campo espacial con desplazamiento de fondo, asteroides y partículas de propulsión, y SHALL aumentar la dificultad conforme avanza la expedición.

#### Scenario: Progreso de la misión
- **WHEN** la nave avanza durante una misión
- **THEN** el campo muestra movimiento relativo y los obstáculos aumentan progresivamente en intensidad o frecuencia

#### Scenario: Movimiento reducido
- **WHEN** está activo el movimiento reducido
- **THEN** la simulación mantiene sus controles y peligros jugables, mientras reduce el movimiento decorativo y las partículas no esenciales

### Requirement: Colisiones, recursos y muestras
La misión SHALL calcular colisiones entre la nave y los obstáculos, actualizar energía e integridad, permitir recoger muestras científicas y reflejar sus efectos en la puntuación.

#### Scenario: Colisión con un asteroide
- **WHEN** la nave colisiona con un asteroide durante el juego
- **THEN** la misión aplica el daño correspondiente y actualiza visiblemente la integridad y el resultado

#### Scenario: Recogida de una muestra
- **WHEN** la nave alcanza una muestra científica
- **THEN** la misión la registra una sola vez y actualiza la puntuación y el contador de muestras

### Requirement: Pausa y reanudación seguras
La misión SHALL pausar su simulación al recibir una pausa explícita o pasar la aplicación a segundo plano, y solo reanudará el avance tras una acción explícita de la persona.

#### Scenario: Pausa manual
- **WHEN** la persona activa Pausa durante una misión
- **THEN** dejan de avanzar la nave, los asteroides, los temporizadores y la puntuación hasta reanudar

#### Scenario: Aplicación en segundo plano
- **WHEN** Android suspende la aplicación durante una misión activa
- **THEN** la simulación queda pausada y no aplica progreso ni colisiones mientras la aplicación está en segundo plano

### Requirement: Reinicio y resolución de misión
La misión SHALL permitir reiniciar una partida y terminar en victoria al alcanzar el objetivo de extracción o en derrota cuando la energía o integridad lleguen a cero.

#### Scenario: Victoria en la extracción
- **WHEN** la nave alcanza el objetivo de extracción con energía e integridad disponibles
- **THEN** se detiene la simulación y se presenta el resultado de victoria con puntuación y muestras

#### Scenario: Derrota por pérdida de recursos
- **WHEN** la energía o la integridad de la nave llegan a cero
- **THEN** se detiene la simulación y se presenta el resultado de derrota con la opción de reiniciar o regresar

#### Scenario: Reinicio solicitado
- **WHEN** la persona elige reiniciar desde una partida activa o finalizada
- **THEN** empieza una partida nueva con estado inicial y sin conservar obstáculos, daño o temporizadores de la partida anterior

### Requirement: Récords locales persistentes
La misión SHALL conservar localmente el mejor resultado y el progreso de muestras sin requerir una cuenta, red o servidor.

#### Scenario: Nuevo récord
- **WHEN** una partida finaliza con un resultado superior al récord guardado
- **THEN** el récord local se actualiza y se muestra en el resumen de misión

#### Scenario: Apertura posterior sin conexión
- **WHEN** la persona abre Odyssey después de cerrar la aplicación y sin conexión
- **THEN** se recupera el récord local válido o se muestra un estado inicial claro si no existe un registro
