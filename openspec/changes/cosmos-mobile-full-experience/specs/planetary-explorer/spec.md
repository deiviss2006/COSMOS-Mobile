# Spec Delta

## Purpose

Permite descubrir y seleccionar cuerpos y regiones del Sistema Solar en una experiencia espacial interactiva, y consultar sus datos científicos locales con una alternativa utilizable ante limitaciones gráficas.

## ADDED Requirements

### Requirement: Selección en una representación espacial
El Explorador SHALL permitir localizar y seleccionar las entradas del catálogo desde una representación orbital interactiva, además de exponer una alternativa de selección accesible que no dependa de percibir solo el gráfico.

#### Scenario: Selección de una región o cuerpo
- **WHEN** la persona activa una entrada en la representación orbital o su control accesible equivalente
- **THEN** el Explorador selecciona el mismo identificador y actualiza la ficha sin navegar a una tarjeta desconectada del contexto orbital

#### Scenario: Uso con TalkBack
- **WHEN** la persona recorre la representación con TalkBack
- **THEN** cada entrada seleccionable anuncia su nombre, estado de selección y acción disponible

### Requirement: Ficha científica del elemento seleccionado
El Explorador SHALL mostrar una ficha local para el elemento seleccionado con su identidad, clasificación, descripción, magnitudes disponibles y procedencia, indicando expresamente datos no verificados o ausentes.

#### Scenario: Apertura de una ficha sin red
- **WHEN** la persona selecciona un elemento mientras está sin conexión
- **THEN** se presenta su información local con unidades, precisión y referencias disponibles

### Requirement: Presentación gráfica recuperable
El Explorador SHALL ofrecer una presentación visual interactiva del elemento seleccionado y una alternativa nativa informativa cuando el contexto gráfico no esté disponible o falle.

#### Scenario: Renderizador no disponible
- **WHEN** el dispositivo no crea el contexto gráfico o este pierde disponibilidad durante la exploración
- **THEN** el Explorador conserva la selección, la navegación y la ficha mediante la alternativa visual, y comunica la limitación sin bloquear la pantalla

#### Scenario: Movimiento reducido
- **WHEN** está activo el movimiento reducido
- **THEN** la vista mantiene la orientación y selección sin rotación decorativa continua y ofrece controles explícitos para cambiar de elemento

### Requirement: Inspección del cuerpo seleccionado
Cuando haya una presentación tridimensional validada para el dispositivo, el Explorador SHALL permitir inspeccionar el cuerpo seleccionado sin impedir que la persona cambie de elemento o acceda a su ficha.

#### Scenario: Inspección táctil
- **WHEN** la persona arrastra o ajusta la vista de un cuerpo tridimensional disponible
- **THEN** cambia su orientación visible y mantiene accesibles el nombre, la selección y la información científica

#### Scenario: Presentación de fenómeno planetario
- **WHEN** el explorador dispone de un contexto R3F/Expo GL y una textura local válida
- **THEN** el cuerpo se representa sobre una geometría esférica iluminada y puede incorporar atmósfera, bandas, tormentas, corona, relieve ilustrativo o anillos acordes al cuerpo

#### Scenario: Textura de la Tierra sobre una esfera opaca
- **WHEN** la textura local equirectangular de la Tierra se carga en Android
- **THEN** se asigna al UV de una esfera opaca con `MeshBasicMaterial` durante la comprobación inicial, sin una imagen 2D colocada detrás del Canvas

#### Scenario: Diagnóstico de textura o renderizador
- **WHEN** la textura local falla o Expo GL no inicia el contexto
- **THEN** se muestra el fallback 2D con un estado visible que identifica el fallo, y el estado 3D activo solo aparece cuando la textura está cargada y el contexto se creó sin pérdida
