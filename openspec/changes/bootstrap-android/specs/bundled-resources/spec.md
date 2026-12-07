# Spec Delta

## Purpose

Garantizar que los recursos de identidad y sus créditos se puedan consultar desde la instalación Android y que un fallo de lectura tenga una salida utilizable.

## ADDED Requirements

### Requirement: Recursos locales con procedencia

La app SHALL resolver desde el paquete al menos un recurso gráfico de identidad, mostrarlo en el Centro de expedición y ofrecer en Créditos su autor o titular, procedencia, condiciones de uso y modificaciones si las hubo.

#### Scenario: Consulta local de un recurso y su crédito

- **WHEN** se abre por primera vez un APK preview sin conexión y se pasa del centro a Créditos
- **THEN** se muestra el recurso de identidad del centro y se puede leer su atribución completa en Créditos sin abrir un enlace externo.

### Requirement: Recuperación de un fallo de recurso

La app SHALL conservar texto y navegación cuando un recurso visual opcional no se pueda resolver o decodificar, y proporcionar un diagnóstico local por identificador.

#### Scenario: Identificador desconocido o archivo ilegible

- **WHEN** una prueba solicita un ID inexistente o simula el fallo del cargador para un ID conocido
- **THEN** el centro muestra la alternativa textual, «Créditos» continúa disponible y el diagnóstico identifica el recurso y la clase del fallo, sin exponer rutas privadas ni credenciales.
