# Borrador para Devpost: verifica cada afirmación antes de enviarlo

[English](Devpost-Submission.md) · **Español**

Actualizado el 2026-12-02 (v0.4.1) a partir de resultados verificados en [docs/progress.es.md](../docs/progress.es.md) y en las releases de GitHub. Describe solo lo que está en producción. En el formulario de Devpost se pega la versión en inglés.

- **Nombre:** BooHood
- **Categoría:** Costume Contest
- **Lema:** Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween.
- **Pruébalo:** https://boohood.app · https://github.com/yoplait/boohood
- **Vídeo:** https://youtu.be/dyiEdwDXEoA
- **Entrada de blog (premio Bonus Blog):** https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp
- **Publicación social (premio Social Blitz):** https://x.com/perezpardojc/status/2128463126014095393 · https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/
- **Acceso para el jurado (solo en el campo de pruebas de Devpost, nunca en texto público):** `judge@demo.boohood.app` y el `DEMO_PASSWORD` de producción. El jurado administra Pumpkin Valley, con alergia al gluten e intolerancia a los frutos secos, así que las recetas de la demo muestran todos los estados de aviso. El jurado también puede registrarse con cualquier correo o con Google.

## Inspiración

Halloween es la única noche en que toda una calle abre sus puertas y comparte comida. Para las familias con alergias alimentarias, también es la noche de más incertidumbre. Queríamos que la magia terrorífica hiciera algo útil: mostrar con claridad qué lleva cada dulce y qué no ha confirmado nadie todavía.

## Qué hace

Un vecino crea un barrio privado y reparte un **Pase Fantasma** (Ghost Pass), un código QR en un pergamino mágico para una puerta, un cartel o un grupo de chat. Los vecinos lo escanean con el móvil, se registran con correo o con Google y se unen. No hay que instalar nada. Comparten recetas en **El recetario de la bruja**, con ingredientes, raciones, pasos y una declaración honesta de alérgenos: qué contiene la receta, si puede haber contaminación cruzada y si quien cocina tiene dudas.

Cada familia configura un **Escudo Mágico** (Magic Shield) privado con alergias, intolerancias y preferencias, que cubre los 14 alérgenos principales de la UE. Cada receta muestra entonces uno de cuatro estados, siempre con texto y una forma de icono, nunca solo con color:

- **Maldición detectada:** Conflicto, por ejemplo "contiene Gluten".
- **Niebla sobre el escudo:** Pregunta a quien cocina (posible contaminación cruzada, alérgenos sin confirmar o una preferencia no marcada).
- **El escudo resiste:** Sin conflicto declarado.
- **Escudo sin activar:** todavía no hay perfil.

BooHood nunca dice que un plato sea seguro. Cada aviso lleva un descargo que pide confirmarlo con quien cocinó.

**Inglés y castellano.** La interfaz sigue el idioma del móvil y tiene un selector EN · ES. La misma invitación QR funciona en los dos idiomas, y un test basado en propiedades comprueba que los avisos traducidos mantienen exactamente el mismo nivel.

**Buzón de sugerencias.** Cualquiera puede enviar una idea o avisar de un problema desde cualquier pantalla. No se guarda ninguna IP y los tokens de invitación se eliminan de la dirección de la página.

**Una plataforma, mil celebraciones.** Halloween es nuestro punto de partida, no nuestro límite. El motor de temas estacionales cambia el aspecto del mismo barrio sin tocar sus datos:

- **Principal:** BooHood (Halloween).
- **Completos:** HollyHood (Navidad) y BunnyHood (Pascua).
- **Avances:** FiestaHood, LoveHood, CarnivalHood, HarvestHood y PartyHood.

Quien administra el barrio cambia la temporada, y todos los vecinos ven un escenario, un movimiento ambiental, unos textos de invitación y unos nombres de categoría nuevos. Los vecinos, las recetas, los Escudos Mágicos y los enlaces de invitación no cambian.

**Un diseño terrorífico que explica la función.** El Pase Fantasma es un pergamino porque es una invitación que se puede imprimir. El Escudo Mágico es un escudo porque protege a tu familia, y sus cuatro hechizos corresponden a los cuatro estados de aviso. La carga es un caldero burbujeante con una etiqueta de texto. Todas las animaciones se detienen con `prefers-reduced-motion`, las zonas táctiles miden al menos 44 px y el texto mantiene un contraste de al menos 4.5:1 en los ocho temas.

## Cómo lo construimos

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 con Prisma 7 y Zod, desplegado en Vercel con una base de datos Neon en Fráncfort. La autorización se hace solo en el servidor: cada consulta de un barrio pasa una comprobación de pertenencia y filtra por barrio en la misma consulta. Los tokens de invitación son valores aleatorios de 256 bits; solo se guarda su resumen SHA-256, y el canje es una única inserción atómica, así que un doble toque nunca duplica una pertenencia. El inicio de sesión con Google usa OAuth con PKCE escrito con `fetch`. La analítica no usa cookies (Vercel Web Analytics) y los tokens de invitación se ocultan antes de enviar cada visita. El barrio es SVG en línea hecho a mano y controlado por variables CSS del tema.

## Cómo usamos Kiro

Todo lo que sigue está respaldado por commits, tests y el registro de `docs/progress.es.md`.

- **Superficie de Kiro:** Kiro IDE (chat del agente) para todo el proyecto.
- **Desarrollo guiado por specs:** `.kiro/specs/boohood-mvp` contiene requisitos en estilo EARS (cuentas y aislamiento, invitaciones, recetas, avisos, móvil, el motor de temas 6.1–6.9, idiomas 7.1–7.5 y el buzón 8.1–8.6), un diseño con tablas de decisiones y tareas enlazadas con tests y commits. Cada funcionalidad nueva empezó añadiendo requisitos y criterios de aceptación a la spec; después venía el código y luego tests con el nombre del requisito. Frente al vibe coding, la spec mantuvo explícitas las reglas de seguridad (nunca "seguro", estados desconocidos, aislamiento entre barrios), así que cada funcionalidad nueva, incluida la traducción, tuvo que demostrar que no las debilitaba.
- **Steering:** cuatro archivos siempre activos (`product`, `structure`, `tech`, `testing-and-security`). La regla que más pesó fue "verifica la pertenencia en el servidor y cubre los casos permitidos y denegados": dio forma a cada servicio, y cada funcionalidad tiene un test del caso denegado.
- **Agent hooks:**
  - `guard-shell` (PreToolUse en los comandos de shell) bloquea añadir archivos `.env`, `git add -A`, `reset --hard`, reescrituras del historial y mensajes que no siguen Conventional Commits, y pide confirmación antes de cualquier push forzado. Lo cubren 21 tests unitarios, y su propio test descubrió que `--force-with-lease` se colaba.
  - `safety-critical-edit` (al guardar código de alérgenos, invitaciones, barrios, temas o servidor) obliga al agente a ejecutar toda la batería y anotar el resultado. Se activó con el motor de avisos y con el canje de invitaciones. La segunda vez destapó un fallo con uniones simultáneas, que llevó a hacer el canje atómico.
  - `bilingual-docs-sync` mantiene sincronizados cada documento público en inglés y su versión en castellano, y lo comprueba un test de documentación.
- **MCP:** cinco servidores en `.kiro/settings/mcp.json`. **GitHub** leyó el log de un job de CI que fallaba, lo que reveló un aviso de ReDoS en `effect` que traía Prisma; fijamos una versión corregida en vez de bajar Prisma de versión. También inspeccionó las ejecuciones y los jobs de CI para demostrar que los tests extremo a extremo se ejecutaron. **Context7** consultó la documentación de una librería de OAuth, mostró que estaba obsoleta y llevó a una implementación de PKCE sin dependencias. Playwright, Vercel y fetch están configurados y se probaron.
- **Tests basados en propiedades (fast-check):** detección de alérgenos (monótona, independiente del orden, nunca "seguro"), aislamiento entre barrios en cada operación, idempotencia de invitaciones y tokens desconocidos, invariancia al cambiar de tema, avisos traducidos que mantienen su nivel, elección de idioma y ocultación de tokens en las sugerencias. Rompimos a propósito la comprobación de pertenencia y la propiedad de aislamiento lo detectó.
- **Sin usar todavía:** Kiro CLI, Web y Crew, powers y agentes personalizados.

## Declaración de trabajo previo

Los documentos de concepto y las ilustraciones se prepararon con ChatGPT durante el periodo de envío. Codex redactó los dos primeros commits (Markdown, licencia, `.gitignore`, sin código). Todo el código de la aplicación, los tests y la depuración se hicieron con Kiro. Los detalles están en `PROVENANCE.es.md`.

## Retos

Mantener honesto el lenguaje de los alérgenos en todos los estados y en dos idiomas, conseguir que los temas cambien todo lo visual y nada del significado, mantener accesibles las escenas animadas y hacer seguro el canje de invitaciones ante toques simultáneos.

## Logros

Una familia pasa de un QR en una puerta a un aviso de alérgenos personal en menos de un minuto, en inglés o en castellano, desde cualquier móvil. 167 tests automáticos y un recorrido extremo a extremo en móvil se ejecutan en cada cambio, y cada release lista sus pruebas.

## Qué viene

La Bruja IA (solo con credenciales autorizadas y respuestas validadas), fotos de recetas, QR por plato, un mapa voluntario del barrio, perfiles familiares y programación de temporadas.
