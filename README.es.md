# BooHood

[English](README.md) · **Español**

[![CI](https://github.com/yoplait/boohood/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yoplait/boohood/actions/workflows/ci.yml)
[![GitHub Release](https://github.com/yoplait/boohood/actions/workflows/github-release.yml/badge.svg)](https://github.com/yoplait/boohood/actions/workflows/github-release.yml)
[![Última release](https://img.shields.io/github/v/release/yoplait/boohood)](https://github.com/yoplait/boohood/releases/latest)
[![Licencia: MIT](https://img.shields.io/github/license/yoplait/boohood)](LICENSE)
[![Dependabot](https://img.shields.io/badge/dependabot-enabled-brightgreen?logo=dependabot)](.github/dependabot.yml)
[![App en producción](https://img.shields.io/badge/live-boohood.app-orange)](https://boohood.app)
[![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-ff7518)](https://kiroween.devpost.com/)
[![Vídeo de demo](https://img.shields.io/badge/demo-YouTube-red?logo=youtube)](https://youtu.be/dyiEdwDXEoA)
[![Proyecto hermano](https://img.shields.io/badge/BooHood-Event%20Crew-7c3aed)](https://github.com/yoplait/boohood-crew)

Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween.

BooHood es una app de barrio pensada para el móvil. Se ha construido con [Kiro](https://kiro.dev) para [Kiroween 2026](https://kiroween.devpost.com/), en la categoría **Costume Contest**. Una familia escanea una invitación QR, entra en un barrio privado y comparte recetas. En cada receta ve avisos personales sobre los alérgenos declarados, la posible contaminación cruzada y los ingredientes que nadie ha confirmado.

**Halloween es nuestro punto de partida, no nuestro límite. Una plataforma. Infinitas celebraciones.**

| | |
| --- | --- |
| 🌐 App en producción | [boohood.app](https://boohood.app) |
| 🎬 Vídeo oficial de la demo (2:54) | [YouTube](https://youtu.be/dyiEdwDXEoA) |
| 📖 Viaje técnico | [From vibe coding to spec-driven engineering (dev.to, en inglés)](https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp) |
| 🎃 Hackathon | [Kiroween 2026 en Devpost](https://kiroween.devpost.com/) |
| 💼 Anuncio | [LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/) · [X](https://x.com/perezpardojc/status/2128463126014095393) |
| 👻 Proyecto hermano | [BooHood Event Crew](https://github.com/yoplait/boohood-crew), una app nativa de Kiro Crew que planifica una celebración completa |

[![Ver la demo de BooHood en YouTube](https://img.youtube.com/vi/dyiEdwDXEoA/hqdefault.jpg)](https://youtu.be/dyiEdwDXEoA)

| Aldea de Halloween | Aviso del Magic Shield | Invitación Ghost Pass | La misma aldea en Navidad |
| --- | --- | --- | --- |
| ![Aldea](docs/screenshots/02-village-halloween.png) | ![Conflicto](docs/screenshots/04-recipe-conflict.png) | ![Ghost Pass](docs/screenshots/06-ghost-pass.png) | ![Navidad](docs/screenshots/08-village-christmas.png) |

## Qué funciona hoy

- **Barrios privados.** Creas una aldea y te conviertes en su guardián (administrador). Cada miembro solo ve su propia aldea. Quien no es miembro recibe un 404, así que las aldeas privadas no se dejan ver.
- **Invitaciones QR (Ghost Pass).** El administrador crea pases revocables que caducan a los 14 días y se muestran como un código QR sobre un pergamino mágico. Del token solo se guarda su huella SHA-256. Unirse dos veces mantiene una única membresía.
- **The Witch's Cookbook.** Publicas y editas recetas con ingredientes, cantidades, raciones, pasos, categoría y etiquetas dietéticas. Puedes buscar por título.
- **Magic Shield.** Es un perfil privado de alergias, intolerancias y preferencias que cubre los 14 alérgenos principales de la UE. Cada receta muestra uno de cuatro estados, siempre con texto y un icono, nunca solo con color:
  - **Conflict:** la receta contiene una de tus alergias o intolerancias.
  - **Check with cook:** hay posible contaminación cruzada, la lista de alérgenos no está confirmada o una preferencia no está marcada.
  - **No declared conflict:** nada coincide con lo que declaró quien cocinó.
  - **Shield not set:** todavía no tienes perfil.

  BooHood nunca dice que un plato sea seguro, y cada aviso lleva su descargo de responsabilidad.
- **Motor de temas estacionales.** Hay ocho temas:
  - **Principal:** BooHood (Halloween).
  - **Completos:** HollyHood (Navidad) y BunnyHood (Pascua).
  - **Vistas previas:** FiestaHood, LoveHood, CarnivalHood, HarvestHood y PartyHood.

  El administrador cambia la estación y todos los miembros ven escenas, animaciones, textos y nombres de categoría nuevos. Miembros, recetas, perfiles y enlaces de invitación no cambian, y lo comprueban tests basados en propiedades.
- **Buzón de sugerencias.** Cualquiera puede enviar una idea o avisar de un problema en `/feedback`, en castellano o inglés. Solo las lee el responsable, no se guarda ninguna IP y los tokens de invitación se eliminan de la dirección de la página.
- **Castellano e inglés.** La interfaz sigue el idioma del móvil y tiene un selector EN · ES. Los enlaces y los QR son los mismos en los dos idiomas, y un test comprueba que los avisos traducidos mantienen su nivel y nunca dicen que la comida sea segura.
- **Accesibilidad.** Diseño para el móvil, zonas táctiles de 44 px, contraste de al menos 4.5:1 en todos los temas (lo comprueba un test), y las animaciones se detienen con `prefers-reduced-motion`.

Aún no está construido: la asistente AI Witch (necesita credenciales de IA autorizadas y no se va a simular), las fotos de recetas, los QR por plato, el mapa del barrio, la gamificación y la instalación como PWA.

## Ejecutarlo en local

Requisitos: Node.js 24 o superior, npm, `make` y Docker (Docker Desktop, Rancher Desktop o similar). La aplicación está en `src/`. El `Makefile` de la raíz ejecuta todas las tareas, así que nunca hace falta `cd src`.

```bash
git clone https://github.com/yoplait/boohood.git
cd boohood
make env                      # crea src/.env; después define DEMO_PASSWORD en él
make setup                    # npm ci, PostgreSQL en Docker, migraciones, base de datos de test, datos de demo
make start                    # base de datos y servidor de desarrollo en segundo plano en http://localhost:3000
make stop                     # para el servidor y la base de datos (los datos se conservan)
```

Entra como `judge@demo.boohood.app` con tu `DEMO_PASSWORD`. Esa cuenta administra Pumpkin Valley y tiene alergia al gluten e intolerancia a los frutos secos, así que verás todos los estados de aviso y podrás cambiar de tema. `make seed` imprime un enlace de invitación de demo: ábrelo en una ventana privada para probar cómo se une un vecino.

Si el puerto 3000 está ocupado, usa otro: `make start PORT=3100`, `make status PORT=3100`. Ejecuta `make` para ver todos los comandos.

## Comandos de make

| Comando | Qué hace |
| --- | --- |
| `make setup` | Preparación inicial: dependencias, `.env`, base de datos, migraciones, base de datos de test y datos de demo |
| `make start` / `make stop` / `make restart` | Arranca en segundo plano la base de datos y el servidor de desarrollo, o los para |
| `make status` / `make logs` | Muestra el estado del servidor, del health check y de la base de datos, o sigue el log del servidor |
| `make dev` | Ejecuta el servidor de desarrollo en primer plano |
| `make seed` | Vuelve a cargar los datos de demo sintéticos |
| `make lint` / `make typecheck` | ESLint y TypeScript en modo estricto |
| `make test` | Tests unitarios, de integración y basados en propiedades (Vitest y fast-check) contra PostgreSQL |
| `make test-e2e` | Recorrido móvil con Playwright en un perfil Pixel 7, incluido el movimiento reducido |
| `make test-docs` | Enlaces de la documentación y parejas inglés/castellano |
| `make check` | Lint, comprobación de tipos y tests |
| `make build` / `make docker-build` / `make docker-run` | Build de producción, imagen Docker y la imagen ejecutándose en local en el puerto 3200 |
| `make clean` | Borra la salida del build y los informes de tests |

Los tests basados en propiedades cubren el aislamiento entre comunidades, la detección de alérgenos, la validación e idempotencia de invitaciones y la coherencia de los temas estacionales.

## Despliegue

La app es un único servidor Next.js más PostgreSQL.

```bash
docker build -t boohood src
docker run -p 3000:3000 -e DATABASE_URL=... -e APP_URL=https://tu-dominio boohood
```

El contenedor aplica las migraciones al arrancar y expone `GET /api/health`. Carga los datos de demo una vez contra la base de datos de destino con `cd src && DEMO_PASSWORD=... ALLOW_DEMO_SEED=1 npx prisma db seed`. Todavía no se ha desplegado en ningún servidor. Guía paso a paso para Vercel y Neon: [docs/deploy-vercel.es.md](docs/deploy-vercel.es.md).

## Guía del repositorio

| Carpeta | Contenido |
| --- | --- |
| [.kiro/](.kiro/) | Steering, specs ([requisitos](.kiro/specs/boohood-mvp/requirements.md), [diseño](.kiro/specs/boohood-mvp/design.md), [tareas](.kiro/specs/boohood-mvp/tasks.md)) y hooks de Kiro. Están en inglés porque son instrucciones para el agente |
| [Makefile](Makefile) | Comandos para arrancar, parar, probar y construir |
| [src/](src/) | Toda la aplicación: `app/` rutas, `features/` módulos de dominio con servicios solo de servidor, `theme/` motor de temas, `components/` interfaz compartida, `prisma/` esquema, migraciones y datos de demo, `tests/` tests unitarios, de integración, basados en propiedades y end-to-end, además de `package.json`, el Dockerfile y Docker Compose |
| [01-product/](01-product/) – [05-hackathon/](05-hackathon/) | Alcance del producto, propuesta de arquitectura, sistema de diseño, prompt de Kiro, cumplimiento de reglas y borradores de la entrega |
| [06-marketing/](06-marketing/README.es.md) | Posicionamiento, nota de prensa, press kit, plan de lanzamiento y posts para redes |
| [docs/](docs/) | [Registro de progreso y contribuciones de Kiro](docs/progress.es.md), [guía de despliegue](docs/deploy-vercel.es.md), capturas |
| [RELEASING.es.md](RELEASING.es.md), [CHANGELOG.md](CHANGELOG.md), [VERSION](VERSION) | Ramas, Conventional Commits, tags `v*` y el changelog generado |

## Relacionado

- **BooHood Event Crew:** https://github.com/yoplait/boohood-crew. Una app nativa de [Kiro Crew](https://kiro.dev/docs/crew/) hecha para el premio extra Best Kiro Crew App. Seis agentes de Crew planifican una celebración del barrio para cualquier temporada: el menú, los avisos de alérgenos, un horario, los roles de voluntarios, una lista de la compra que cabe en el presupuesto y una invitación. Usa la misma regla que BooHood: los avisos de alérgenos salen de comprobaciones deterministas y la IA solo puede subir un aviso, nunca quitarlo. Es un repositorio aparte y no modifica ni llama a esta app.
- **App en producción:** https://boohood.app
- **Vídeo de demo:** https://youtu.be/dyiEdwDXEoA

Quien contribuya, persona o agente de IA, empieza por [AGENTS.md](AGENTS.md). El trabajo previo se declara en [PROVENANCE.es.md](PROVENANCE.es.md).

BooHood se publica con [licencia MIT](LICENSE). Los datos de demo son ficticios.
