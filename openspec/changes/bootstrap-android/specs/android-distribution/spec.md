# Spec Delta

## Purpose

Permitir iterar con un cliente de desarrollo y comprobar en Android físico el mismo contenido inicial que recibirá quien instale un APK autónomo.

## ADDED Requirements

### Requirement: Perfiles Android identificables

El proyecto SHALL distinguir un cliente propio de desarrollo que conecta a Metro, un APK preview firmado de distribución interna y un perfil de producción destinado a AAB.

#### Scenario: Selección de perfil

- **WHEN** se inspecciona la configuración efectiva para Android
- **THEN** development incluye el cliente de desarrollo, preview genera APK interno con bundle embebido y production solicita un Android App Bundle.

#### Scenario: Recorrido en el cliente de desarrollo

- **WHEN** se instala el development build en el teléfono, se conecta a su servidor Metro y se recorre Centro–Créditos–Atrás
- **THEN** el recorrido termina en el centro y el registro del ensayo identifica la versión de la app, el perfil y el modelo/API del dispositivo.

### Requirement: Primer arranque autónomo verificable

El APK preview SHALL poder arrancar y reabrirse en Android físico con sus recursos incluidos, sin servidor de desarrollo, caché previa, sesión de usuario o acceso a internet.

#### Scenario: Instalación nueva y desconectada

- **WHEN** se instala el APK preview en un perfil Android sin datos previos de la app, se detiene Metro, se activa modo avión con Wi-Fi desactivado antes de abrir y se toca el icono
- **THEN** se puede recorrer Centro–Créditos–Atrás, ver el recurso local y consultar su atribución sin descargar contenido ni iniciar sesión.

#### Scenario: Reapertura tras terminar el proceso

- **WHEN** se fuerza la detención de la app tras el recorrido offline y se vuelve a abrir en las mismas condiciones
- **THEN** el centro y sus créditos siguen disponibles y la evidencia del ensayo permite identificar el APK probado por su SHA-256, versión y perfil.
