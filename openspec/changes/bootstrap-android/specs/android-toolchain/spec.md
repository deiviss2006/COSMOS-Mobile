# Spec Delta

## Purpose

Permitir que un colaborador instale y verifique la base Android a partir de archivos locales versionables y pueda reproducir la combinación de herramientas ensayada.

## ADDED Requirements

### Requirement: Instalación reproducible de la base Android

La base SHALL admitir una instalación limpia con npm a partir de un único lockfile de la app y hacer identificables las versiones efectivas de Node, Expo SDK, React Native, React, TypeScript y Expo Router.

#### Scenario: Instalación desde el lockfile

- **WHEN** un colaborador ejecuta `npm ci` en una copia limpia de la app con el Node documentado y acceso al registro de paquetes
- **THEN** la instalación termina con código cero, el lockfile conserva su hash y la comprobación de dependencias de Expo acepta las versiones instaladas.

#### Scenario: La combinación candidata resulta incompatible

- **WHEN** la instalación, el diagnóstico de compatibilidad o el arranque en el Android objetivo revela una incompatibilidad con SDK 58
- **THEN** el registro de aceptación identifica la combinación probada, el primer error y la prueba afectada, y deja pendiente la aceptación hasta verificar una combinación acordada.

### Requirement: Comprobaciones de calidad reproducibles

La base SHALL ofrecer comandos independientes de lint, TypeScript estricto y pruebas automatizadas que comuniquen el resultado mediante su código de salida.

#### Scenario: Base íntegra

- **WHEN** se ejecutan las tres comprobaciones tras una instalación limpia
- **THEN** cada comando termina con código cero y la suite ejecuta al menos un caso de navegación accesible y uno de resolución de recursos con fallo.

#### Scenario: Regresiones detectables

- **WHEN** en una copia de verificación se introduce por separado un error de tipos, una infracción de lint configurada como error o una regresión cubierta por una prueba
- **THEN** el comando correspondiente termina con código distinto de cero e identifica el archivo o caso afectado.

### Requirement: Control de versiones de la base

La preparación del proyecto SHALL dejar bajo control del titular la creación de commits y mantener los archivos necesarios para reproducir la app disponibles para versionado selectivo.

#### Scenario: Generador ejecutado dentro del repositorio móvil

- **WHEN** termina el arranque inicial y se inspeccionan el historial, el índice y las reglas de exclusión
- **THEN** el generador ha conservado el historial y el índice previos, el manifiesto y el lockfile pueden seleccionarse, y los módulos instalados, la caché de Expo y las credenciales de firma locales están excluidos.
