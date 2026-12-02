# Boceto: Agencia Militar Privada · Sistema de Gestión Operativa — v1

## La idea en una frase
La aplicación es la propia base: un plano táctico de las instalaciones en el que cada zona es un módulo del sistema, y cada persona entra con su tarjeta de identificación.

## Hilo conductor
**Elegido: el plano de la base (recorrido espacial).** Cada zona física es un módulo:

| Zona del plano | Módulo | Casos de uso |
|---|---|---|
| Sala de mando | Misiones y planificación | CU-14 (completo) |
| Entrada principal y puestos | Control de accesos y registro | CU-04, CU-05 |
| Armería | Stock y recogida de material | CU-09, CU-10 |
| Hangar | Flota (consulta) | RN-03, RF-13 |
| Archivo | Expediente del proyecto (sprints) | — |

Encaja porque el enunciado divide la base en zonas (inteligencia, investigación, armerías, hangares) con 12 accesos controlados, y el rango decide a cuáles se entra (RN-01, RN-02).

Candidatos puntuados (reconocible / divisible / visual / viable):

| Candidato | R | D | Vi | Via |
|---|---|---|---|---|
| **Plano de la base** | 5 | 5 | 4 | 4 |
| Expediente de misión con pestañas | 4 | 4 | 4 | 5 |
| Sala de mando (pantallas) | 4 | 4 | 4 | 4 |
| Kit del operativo (despiece) | 4 | 3 | 5 | 3 |
| Tarjeta de identificación con QR | 4 | 2 | 3 | 5 |

Descartados como hilo: el expediente (articula el CU-14 pero no el resto) y la tarjeta (se usa como selector de perfil). El kit del operativo se aprovecha como despiece.

## Primer impacto
Fondo carbón con una retícula topográfica tenue. En el centro, el emblema de la agencia (escudo hexagonal con las siglas AMP en estarcido) se dibuja trazo a trazo, como una plantilla de pintura militar. Debajo, en estarcido: «AGENCIA MILITAR PRIVADA · SISTEMA DE GESTIÓN OPERATIVA». Tras un segundo, el emblema se reduce y sube a la barra superior, y aparece el plano de la base en perspectiva isométrica con sus zonas y los 12 puntos de acceso.

Llamadas a la acción: «Elige tu tarjeta» (perfil) y «Planificar misión». Franja inferior de estado: hora, misiones planificadas, material asignado y estado del servidor de correo.

## Recorrido (pantallas)

### 0. Tarjeta de identificación (selector de perfil)
Siempre visible arriba: iniciales, nombre, galones del rango, rol y un QR. Al cambiar de tarjeta, la aplicación aplica el **rol** (qué funciones puede usar) y el **rango** (a qué zonas entra). Perfiles de la Figura 7 del Sprint 3 (Ana, Luis, Marta, Pedro, Javier) y algunos operativos.

### 1. Base (inicio) — el plano
Plano isométrico. Al pasar por una zona, el bloque se eleva y muestra su rango mínimo y si la tarjeta activa puede entrar. Clic: abre su módulo.

### 2. Sala de mando — Misiones y CU-14 Planificar misión
Tablero de misiones por estado (Borrador, Planificada, Finalizada) con una línea temporal de fechas.

«Planificar misión» abre un asistente que calca el diagrama de secuencia:
1. Datos de la misión, con FE1 en vivo (campos erróneos, fechas incoherentes).
2. ¿Asignar recursos ahora? «No» → FA1, queda en «Borrador».
3. Recursos disponibles en esas fechas, en tres columnas (personal, vehículos, material). Los no disponibles aparecen tachados con el motivo: «en Operación Halcón 12–15 dic», «en mantenimiento», «daños graves (RF-13)». Si no queda nada → FA4.
4. Selección con comprobación de conflictos y alternativas equivalentes (FA2, RN-04).
5. Resumen y confirmación (FA3 cancela y deja el borrador).
6. Aviso por correo con una consola de envíos (RF-17) y un interruptor «Simular caída del servidor de correo» para enseñar FE2: 3 reintentos y «Notificación pendiente».
7. Panel «Trazabilidad de esta ejecución»: pasos, requisitos y flujos recorridos.

Solo puede planificar quien tiene rol Comandante (RN-01). Con otra tarjeta, el tablero es de solo lectura.

### 3. Entrada y puestos — Accesos (CU-04, CU-05)
El plano con los 12 accesos. Con la tarjeta de un vigilante (Ana o Marta), se elige a la persona que quiere entrar y el acceso: «Acceso permitido», «Acceso denegado» o «No reconocida», con el motivo (rango mínimo, permiso excepcional vigente o caducado). Cada intento se añade al registro de accesos, que no se puede modificar (RF-06).

### 4. Armería — Stock (CU-09) y Recoger material (CU-10)
- **Stock** agrupado por misiones (qué reserva cada misión y en qué estado) y búsqueda por estado, tipo o número de serie.
- **Recoger material**: el encargado (Luis) elige misión y operativo. Aparece la silueta del kit del operativo con sus huecos; al escanear cada etiqueta, la pieza encaja en su hueco y pasa a «Asignado». FA1: sustitución por un equivalente. FE1: material en reparación, rechazado.

### 5. Hangar — Flota (consulta)
Fichas de vehículos con su estado, mantenimientos y partes. Explica por qué uno no se puede asignar (RN-03, RF-13).

### 6. Archivo — Expediente del proyecto
Página de la empresa en estilo dossier sobre papel:
- el problema (P1–P6, coste de no actuar 177.940 €/año);
- la viabilidad (alternativa B, VAN 60.425,88 €);
- los sprints 0 → 4 como carpetas clasificadas, con lo hecho en cada uno;
- el equipo y sus roles;
- la cadena de trazabilidad de punta a punta: RF-14 → CU-14 → Misión.confirmarPlanificacion() → diagrama de secuencia → CP-14.x → test automático.

## La escena 3D
El plano de la base en isométrico con geometría propia (SVG + transformaciones CSS 3D, sin Three.js: ligero y fiable). Las zonas son bloques extruidos que se elevan al pasar. En pantallas pequeñas, plano 2D cenital. No depende de WebGL.

## El despiece
El kit del operativo en «Recoger material»: casco, chaleco balístico, fusil, radio táctica, gafas de visión nocturna y botiquín, que son los tipos de material del inventario de prueba. Cada pieza muestra su número de serie, su estado y su misión. Disparador: escanear la etiqueta (o clic). En móvil: lista con casillas.

## Identidad visual
- **Paleta:** carbón (#0F1210), oliva (#4B5320 / #6B7352), hueso (#E9E4D4) y naranja de señal (#FF5B1F) solo para acciones y alertas. Estados: disponible en verde salvia, asignado en ámbar, reparación en naranja, baja y denegado en rojo.
- **Tipografías** (alojadas en el proyecto): Big Shoulders Stencil Display para el emblema y los titulares grandes, Big Shoulders Display para títulos, IBM Plex Sans para la interfaz e IBM Plex Mono para identificadores (RF-14, CU-14, números de serie, matrículas).
- **Texturas:** retícula topográfica, marcas de recorte y sellos «CLASIFICADO» / «APROBADO» en el expediente.
- **Referentes de nivel:** Anduril (contundencia monocroma, titulares enormes), su interfaz Lattice (mapa táctico oscuro, datos en monoespaciada) y Palantir (sobriedad técnica). Marcan el nivel; la identidad es la de la agencia del caso.

## Navegación de apoyo
Barra superior fija: emblema, módulos (Base, Misiones, Accesos, Armería, Hangar, Expediente), tarjeta activa y «Reiniciar demo». Atajo «Planificar misión» siempre visible para el comandante.

## Suposiciones
- No hay logo: se diseña un emblema original.
- Datos de prueba inventados pero coherentes con el caso (rangos, zonas, 12 accesos, material, vehículos) y con los perfiles de la Figura 7 del Sprint 3.
- Las fotos de las personas son iniciales.

## Dificultad y orden de construcción
- CU-14 completo: media (prioridad 1).
- Plano isométrico: media.
- Despiece del kit: media-alta; si va justo, versión simplificada.
- Orden: dominio + tests → CU-14 → accesos → stock y recogida → expediente → pulido. Entrega parcial en cada paso.
