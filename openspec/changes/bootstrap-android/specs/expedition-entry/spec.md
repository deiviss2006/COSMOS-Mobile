# Spec Delta

## Purpose

Dar acceso al Centro de expedición y a los créditos desde un punto de entrada Android reconocible y utilizable con las preferencias de accesibilidad del teléfono.

## ADDED Requirements

### Requirement: Identidad y destino inicial

La aplicación SHALL identificarse como «COSMOS Mobile» en el lanzador Android y presentar el Centro de expedición en español al abrir una instalación nueva.

#### Scenario: Primera apertura desde el lanzador

- **WHEN** la persona toca el icono de COSMOS Mobile en el lanzador del teléfono
- **THEN** aparece el encabezado «Centro de expedición» y existe una acción «Créditos» disponible desde esa vista.

### Requirement: Recorrido con navegación Android

La aplicación SHALL permitir abrir los créditos locales desde el centro y regresar con el comportamiento nativo de Atrás.

#### Scenario: Ida y regreso al centro

- **WHEN** la persona abre «Créditos» desde el Centro de expedición y pulsa Atrás en Android
- **THEN** vuelve al centro en un solo paso y puede volver a abrir los créditos.

### Requirement: Lectura y activación accesibles

El punto de entrada SHALL permitir leer sus contenidos y activar sus acciones con TalkBack y con texto ampliado, incluso si el usuario prefiere movimiento reducido.

#### Scenario: Navegación con lector de pantalla

- **WHEN** TalkBack está activo y la persona recorre el centro y abre «Créditos»
- **THEN** se anuncia el título de cada destino y el control «Créditos» tiene nombre y rol accionable. Al regresar, el foco puede alcanzar de nuevo ese control.

#### Scenario: Texto ampliado y movimiento reducido

- **WHEN** se habilitan el mayor tamaño de fuente disponible en el teléfono y el ajuste de movimiento reducido, y se recorre Centro–Créditos
- **THEN** el título, las atribuciones y la acción de navegación siguen siendo legibles y alcanzables mediante desplazamiento cuando haga falta, y ninguna animación condiciona el acceso.

### Requirement: Recuperación ante un error de destino

La aplicación SHALL ofrecer una salida accesible si falla el renderizado de los créditos y comunicar el problema en español.

#### Scenario: Excepción al abrir los créditos

- **WHEN** una prueba induce una excepción de renderizado en Créditos al entrar desde el centro
- **THEN** aparece un mensaje comprensible con una acción accesible que permite volver al Centro de expedición sin reiniciar el proceso.
