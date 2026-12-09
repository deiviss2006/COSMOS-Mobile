# Spec Delta

## Purpose

Ofrece instrumentos locales para comparar cuerpos celestes y examinar su representación con capas de escáner, manteniendo separadas las magnitudes científicas de las visualizaciones ilustrativas.

## ADDED Requirements

### Requirement: Comparación proporcional de tamaños
El Laboratorio SHALL permitir seleccionar dos cuerpos y representar sus diámetros verificados a una escala común, junto con una relación numérica cuando ambos valores sean comparables.

#### Scenario: Selección de dos cuerpos con diámetro conocido
- **WHEN** la persona elige dos cuerpos con diámetros verificables
- **THEN** la representación usa una escala común y muestra las unidades y la relación calculada

#### Scenario: Diámetro no disponible o no verificado
- **WHEN** uno de los cuerpos no tiene diámetro verificable
- **THEN** la interfaz identifica qué dato falta y no dibuja una proporción ni una relación numérica engañosa

### Requirement: Comparación de información científica compatible
El Laboratorio SHALL presentar las magnitudes disponibles con sus definiciones, unidades, precisión y referencias, y SHALL omitir una comparación directa cuando las definiciones o contextos no sean compatibles.

#### Scenario: Magnitudes de distinto contexto
- **WHEN** las magnitudes elegidas tienen definiciones, unidades o contextos incompatibles
- **THEN** la interfaz mantiene visibles sus datos originales y explica por qué no ofrece una comparación directa

### Requirement: Escáner interactivo con capas ilustrativas
El Laboratorio SHALL permitir activar y cambiar capas del escáner sobre el elemento seleccionado, mostrar un barrido visible y distinguir cualquier intensidad ilustrativa de una medición científica.

#### Scenario: Activación de una capa de escáner
- **WHEN** la persona activa una retícula, referencia angular o capa de intensidad
- **THEN** el barrido y la capa seleccionada aparecen sobre el elemento activo con una explicación de su significado y límites

#### Scenario: Intensidad sin medición científica
- **WHEN** la capa representa brillo, señal o intensidad artística
- **THEN** la interfaz la identifica como ilustrativa y no la presenta como lectura instrumental real

#### Scenario: Barrido sobre geometría tridimensional
- **WHEN** el escáner se activa sobre un cuerpo con R3F/Expo GL disponible
- **THEN** la retícula, los paralelos y el barrido luminoso se proyectan sobre una esfera y permanecen sincronizados con la orientación y escala del modelo

#### Scenario: Barrido durante rotación o zoom
- **WHEN** la persona rota o ajusta la escala del cuerpo durante el escaneo
- **THEN** las capas permanecen en la transformación del mismo grupo esférico y no se convierten en líneas planas independientes

### Requirement: Operación accesible del laboratorio
Los selectores, intercambio de cuerpos y controles del escáner SHALL ser accesibles y utilizables sin gestos precisos; el modo de movimiento reducido SHALL conservar el estado final de cada capa sin barridos continuos.

#### Scenario: Uso con movimiento reducido
- **WHEN** el modo de movimiento reducido está activo y la persona activa una capa
- **THEN** se muestra la capa seleccionada en estado estático con una descripción accesible equivalente
