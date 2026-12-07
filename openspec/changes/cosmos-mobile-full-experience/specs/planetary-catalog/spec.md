# Spec Delta

## Purpose

Proporciona a los módulos móviles un catálogo astronómico local verificable que conserva la identidad, el contexto científico y la procedencia de cada magnitud y recurso distribuido.

## ADDED Requirements

### Requirement: Catálogo solar local completo
La aplicación SHALL incluir las 14 entradas actuales de COSMOS: Sol, Mercurio, Venus, Tierra, Luna, Marte, Júpiter, Saturno, Urano, Neptuno, Ceres, Plutón, cinturón principal y cinturón de Kuiper.

#### Scenario: Lectura inicial sin conexión
- **WHEN** la aplicación inicia sin red y solicita las entradas del catálogo
- **THEN** devuelve las 14 entradas locales con sus identificadores estables y clasificación, sin solicitar un servicio remoto

### Requirement: Fidelidad de magnitudes publicadas
El catálogo SHALL conservar para cada magnitud publicada su unidad original, valor o intervalo, precisión significativa, definición, contexto, estado de verificación y referencias disponibles.

#### Scenario: Consulta de un valor verificado
- **WHEN** un módulo presenta una magnitud verificada
- **THEN** muestra el valor con su precisión y unidad compatibles, y permite identificar su definición y fuente

#### Scenario: Consulta de una normalización pendiente
- **WHEN** una magnitud tiene normalización pendiente o expresa un intervalo
- **THEN** la aplicación conserva ese estado o intervalo y no lo convierte en un valor puntual verificado

### Requirement: Ausencia de datos explícita
La aplicación SHALL distinguir los datos no verificados, pendientes de normalización y ausentes de los valores verificados, sin inferir mediciones inexistentes.

#### Scenario: Magnitud sin dato verificado
- **WHEN** la persona consulta una magnitud no verificada o no disponible
- **THEN** la interfaz identifica la limitación y no presenta un número como si estuviera confirmado

### Requirement: Trazabilidad de fuentes y recursos
Cada dato científico y recurso visual SHALL conservar una referencia local que identifique su fuente, origen, atribución, condiciones de uso y transformaciones conocidas.

#### Scenario: Apertura de una atribución sin conexión
- **WHEN** la persona consulta el origen de un dato o una imagen en modo avión
- **THEN** la aplicación muestra la organización, título o atribución y el identificador de referencia almacenados localmente

### Requirement: Formato científico coherente
La aplicación SHALL presentar valores en español sin alterar su significado, compatibilidad de unidades ni incertidumbre publicada.

#### Scenario: Conversión a una unidad compatible
- **WHEN** la persona selecciona una unidad de presentación compatible con la magnitud
- **THEN** el valor convertido mantiene la precisión aplicable y la magnitud no se compara como si sus unidades fueran incompatibles
