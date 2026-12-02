# Borrador de la entrega en Devpost (verifica cada afirmación antes de enviar)

[English](Devpost-Submission.md) · **Español**

Traducción de referencia. **En Devpost se envía la versión en inglés**, porque las reglas exigen los materiales en inglés. Reescrito el 2026-12-01 a partir de resultados verificados. El borrador original de ChatGPT está en el commit `8fb0338`. Rellena los campos entre corchetes solo con URL reales.

- **Nombre:** BooHood
- **Categoría:** Costume Contest
- **Lema:** Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween.
- **Pruébalo:** [URL pública — aún sin desplegar] · https://github.com/yoplait/boohood
- **Vídeo:** [URL de YouTube — aún sin grabar]
- **Acceso para el jurado (solo en el campo de pruebas):** `judge@demo.boohood.app` y la contraseña que pongas en el despliegue. Es administradora de Pumpkin Valley, con alergia al gluten e intolerancia a los frutos secos.

## Inspiración

Halloween es la única noche en que toda una calle abre sus puertas y comparte comida. Para las familias que gestionan alergias alimentarias, también es la noche en que más hay que adivinar. Queríamos que la magia terrorífica hiciera algo útil: mostrar con claridad qué lleva cada dulce y qué no ha confirmado nadie.

## Qué hace

Un vecino crea una aldea privada y reparte un **Ghost Pass**, un código QR sobre un pergamino mágico para una puerta, un cartel o un grupo de chat. Los vecinos lo escanean con el móvil, crean una cuenta y se unen. Comparten recetas en **The Witch's Cookbook**, con ingredientes, raciones, pasos y una declaración honesta de alérgenos: qué contiene la receta, si puede haber contaminación cruzada y si quien cocina no está seguro.

Cada familia prepara un **Magic Shield** privado con alergias, intolerancias y preferencias, que cubre los 14 alérgenos principales de la UE. Cada receta muestra uno de cuatro estados, siempre con texto y un icono, nunca solo con color:

- **Curse detected:** Conflict, contiene gluten.
- **Fog:** Check with the cook.
- **Ward holds:** No declared conflict.
- **Shield not set:** todavía sin perfil.

BooHood nunca dice que un plato sea seguro. Cada aviso lleva un descargo que pide confirmarlo con quien cocinó.

La interfaz está en inglés y en castellano. Sigue el idioma del móvil, y la misma invitación QR funciona en los dos. Los avisos traducidos mantienen exactamente el mismo nivel, y un test basado en propiedades lo comprueba.

**Una plataforma. Infinitas celebraciones.** Halloween es nuestro punto de partida, no nuestro límite. El motor de temas estacionales cambia el aspecto de la misma aldea sin tocar sus datos:

- **Principal:** BooHood (Halloween).
- **Completos:** HollyHood (Navidad) y BunnyHood (Pascua).
- **Vistas previas:** FiestaHood, LoveHood, CarnivalHood, HarvestHood y PartyHood.

El administrador cambia la estación y todos los miembros ven escenario, animación ambiental, textos de invitación y nombres de categoría nuevos. Miembros, recetas, Magic Shields y enlaces de invitación siguen exactamente igual.

## Cómo lo construimos

Next.js 16 (App Router y Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 con Prisma 7, y Zod. La autorización ocurre solo en el servidor: cada consulta de una comunidad pasa una comprobación de membresía y filtra por barrio en la misma consulta. Los tokens de invitación son valores aleatorios de 256 bits. Solo se guarda su huella SHA-256, y el canje es transaccional e idempotente. La aldea es un SVG en línea hecho a mano, controlado por tokens CSS de tema, y todas las animaciones se detienen con `prefers-reduced-motion`.

## Cómo usamos Kiro

(Amplía solo a partir de `docs/progress.es.md`. Indica lo que se usó de verdad.)

- **Desarrollo guiado por specs:** `.kiro/specs/boohood-mvp` tiene requisitos de estilo EARS, incluidos los del motor de temas (6.1–6.9), un diseño con tablas de decisiones y tareas enlazadas a tests y commits.
- **Steering:** cuatro archivos de steering, siempre activos, mantuvieron cada sesión dentro de la autorización en servidor, los datos sintéticos y la regla de no certificar nunca la seguridad alimentaria.
- **Agent hooks:**
  - Un hook PreToolUse, `guard-shell`, bloquea añadir archivos `.env` a git, hacer push sin aprobación y reescribir el historial. Lo cubren 13 tests.
  - Un hook PostFileSave recuerda las reglas de seguridad cuando cambia código de alérgenos, comunidades o temas. Se activó durante el desarrollo y lanzó una ejecución completa de tests.
- **Tests basados en propiedades (fast-check):** propiedades para la detección de alérgenos (monótona, independiente del orden, nunca "seguro"), el aislamiento en todas las operaciones de una comunidad, la idempotencia de las invitaciones y los tokens desconocidos, y la invariancia al cambiar de tema. El test de propiedades detectó un fallo introducido a propósito en el control de membresía.
- **Depuración:** permisos del sandbox y del socket de Docker, cambios de Prisma 7, una condición de carrera al unirse dos veces a la vez, y fallos de build y arranque de Docker.

## Declaración de trabajo previo

Los documentos de concepto y las ilustraciones se prepararon con ChatGPT dentro del periodo de envío. Codex redactó los dos primeros commits (Markdown, licencia y `.gitignore`, sin código). Todo el código de la aplicación, los tests y la depuración se hicieron con Kiro. Los detalles están en `PROVENANCE.md`.

## Retos

Mantener la redacción de los alérgenos honesta en todos los estados, conseguir que los temas cambien todo lo visual y nada del significado, y que las escenas animadas sigan siendo accesibles.

## Qué viene

La AI Witch (solo con credenciales autorizadas y respuestas validadas), fotos de recetas, QR por plato, un mapa voluntario del barrio, perfiles familiares y la programación de estaciones.
