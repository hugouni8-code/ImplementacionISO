# Agencia Militar Privada · Sistema de Gestión Operativa

Implementación parcial del MVP del proyecto de **Ingeniería del Software I** (grupo L2, UCLM Talavera de la Reina, curso 2026/27), entregada como bonus del **Sprint 4**.

El código calca el modelo de los sprints anteriores:

- las clases del **diagrama de clases del Sprint 3**, con los mismos atributos y operaciones;
- la clase de control **GestorMisiones**, que hace exactamente lo que hace `:GestorMisiones` en el **diagrama de secuencia del CU-14**;
- las **pruebas del diseño**, convertidas en tests automáticos con los mismos identificadores.

## Requisitos

- Node.js 18 o superior y npm.
- Un navegador actual (Chrome, Edge, Firefox o Safari).

No hace falta base de datos ni servidor: los datos de prueba se guardan en el navegador (localStorage).

## Instalación y ejecución

```bash
npm install
npm run dev        # abre http://localhost:5173
npm test           # ejecuta los 20 tests (vitest)
npm run build      # compila para producción en dist/
npm run build:demo # genera dist-demo/index.html, un único archivo autocontenido
```

El botón **Reiniciar demo**, en la franja inferior, vuelve a los datos de prueba iniciales.

## Flujo demostrable: CU-14 Planificar misión

1. Arriba a la derecha, elige la tarjeta de **Javier Ortega** (comandante).
2. **Misiones → Planificar misión.** Pulsa «Guardar y continuar» con el formulario vacío: aparece **FE1** y la misión no se guarda. Rellena los datos (o usa «Rellenar con un ejemplo») y continúa.
3. **¿Asignar recursos ahora?** Con «Guardar como borrador» se ve **FA1**. La misión se puede retomar desde la sala de mando con «Continuar la planificación».
4. **Recursos disponibles.** Las fechas por defecto coinciden con la *Operación Halcón*, así que sus recursos aparecen tachados con el motivo («En Operación Halcón · RN-04»). El vehículo con daños graves aparece con **RF-13**. Marca a Raúl Navarro y el todoterreno 4821 KLM y pulsa «Comprobar y continuar»: aparece **FA2** con alternativas equivalentes.
5. **Resumen.** Activa «Simular caída del servidor de correo» y confirma: la misión queda «Planificada», el correo se reintenta 3 veces y la misión queda con **«Notificación pendiente» (FE2)**. Con «No confirmar» se ve **FA3**.
6. El panel **Traza de la secuencia** muestra, en cada paso, los mensajes del diagrama de secuencia en el orden en que se ejecutan.

Otros flujos:

- **Accesos (CU-04, CU-05, CU-06):** con la tarjeta de Ana o Marta (vigilantes), elige un puesto en el plano y escanea la tarjeta de alguien. Prueba con Raúl en la Armería 1 (denegado por rango), con Marta en la Armería 2 (permiso excepcional vigente), con Pedro en Investigación 1 (permiso caducado) o con una tarjeta desconocida.
- **Armería (CU-09, CU-10, CU-12):** el stock se agrupa por misiones. En «Recoger material», con la tarjeta de Luis (logística), entrega el material de Raúl: cada pieza encaja en su kit. AMP-FUS-006 está en reparación (FE1), y un fusil equivalente sustituye al previsto (FA1).
- **Hangar:** la flota en consulta, con el motivo por el que cada vehículo no se puede asignar.
- **Expediente:** el proyecto completo, sprint a sprint, y la cadena de trazabilidad hasta el código.

## Arquitectura

La aplicación tiene las tres capas de clases del modelo de análisis («boundary», «control» y «entity»), más una capa técnica de persistencia:

```
src/
├── dominio/      «entity»   Las 12 clases y 8 enumeraciones del diagrama de clases del Sprint 3
├── control/      «control»  GestorMisiones (CU-14), GestorAccesos (CU-04/05), GestorLogistica (CU-09/10)
│                            y ServidorCorreo (actor externo: interfaz + versión simulada)
├── datos/        Persistencia: Repositorio (guarda y reconstruye el grafo de objetos) y datos de prueba
├── ui/           «boundary» Pantallas en React (FormularioMision = paginas/PlanificarMision.tsx)
└── sistema.ts    Une las capas y guarda el estado en el navegador tras cada operación
tests/            Pruebas del diseño como tests automáticos (vitest)
docs/             Boceto aprobado y sistema de diseño
```

### Correspondencia con el modelo

| Modelo | Código |
|---|---|
| Diagrama de clases (Sprint 3) | `src/dominio/*.ts`: una clase por archivo, mismos nombres, atributos y operaciones |
| Restricción {RN-01} | `exigirRol()` en las operaciones protegidas (apartado 4.3 del Sprint 3) |
| Restricción {RN-04} | `estaDisponible(inicio, fin)` de Empleado, Vehículo y Material, llamado al asignar |
| Diagrama de secuencia del CU-14 | `src/control/GestorMisiones.ts`: `crearMision`, `consultarDisponibles`, `comprobarSeleccion`, `confirmarAsignacion` |
| FE2 y `marcarNotificacionPendiente()` | Operación añadida en el Sprint 4 (el atributo existía, pero ninguna operación lo cambiaba) |
| Diseño de pruebas (CP-14.x, CP-10.x) | `tests/cu14-planificar-mision.test.ts`, `tests/cu10-salida-material.test.ts`, `tests/cu04-accesos.test.ts` |

### Decisiones de implementación

- **Atributos privados del diagrama.** En TypeScript se exponen como propiedades de solo lectura o modificables, que equivalen a los get y set que el diagrama da por supuestos.
- **Referencias inversas.** Para que `estaDisponible()` no recorra todas las misiones, Empleado, Vehículo y Material guardan también las misiones o asignaciones en las que están. La navegabilidad del diagrama no cambia: las crea y las mantiene siempre `Misión`.
- **Planificar no cambia el estado del material.** La reserva queda en una `AsignaciónMaterial` «Prevista». El material pasa a «Asignado» cuando se entrega (CU-10), y su disponibilidad se mide por fechas.
- **Operación atómica.** Si `confirmarAsignacion()` falla a medias (por ejemplo, por RN-01), se restaura el estado anterior y la misión sigue en «Borrador».
- **Fuera de alcance.** El inicio de sesión (CU-01) se sustituye por el selector de tarjeta. La contraseña usa un hash ilustrativo; en producción sería Argon2id (RNF-01).

## Pruebas

```
✓ tests/cu14-planificar-mision.test.ts  (10)  CP-14.1 a CP-14.4, FE1, FA1, paso 5, FA2, FA3 y RN-01
✓ tests/cu10-salida-material.test.ts    (5)   CP-10.1 a CP-10.3, RN-01 y CU-09
✓ tests/cu04-accesos.test.ts            (5)   RN-02, RN-01, RF-03, RF-05/RF-01 y RN-01 v4
```

CP-14.4 comprueba RNF-03 con 50.000 elementos de material: el recurso asignado desaparece de los disponibles en menos de 2 segundos.

## Uso de IA

La implementación se ha generado con ayuda de IA (Claude), como permite el enunciado del bonus, a partir del modelo del equipo: requisitos, casos de uso, diagrama de clases y diagrama de secuencia del CU-14. El alcance y el diseño de las pantallas los aprobó el coordinador.

## Equipo

Hugo Villanueva Padilla (coordinador), Francisco Javier Sánchez Mota (analista de requisitos), Daniel Carretero Correa (investigador) y Álvaro Molina Martín (gestor de alcance).
