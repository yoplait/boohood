# BooHood

[English](README.md) · **Español**

Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween.

BooHood es una app de barrio pensada para el móvil. Se ha construido con [Kiro](https://kiro.dev) para [Kiroween 2026](https://kiroween.devpost.com/), en la categoría **Costume Contest**. Una familia escanea una invitación QR, entra en un barrio privado y comparte recetas. En cada receta ve avisos personales sobre los alérgenos declarados, la posible contaminación cruzada y los ingredientes que nadie ha confirmado.

**Halloween es nuestro punto de partida, no nuestro límite. Una plataforma. Infinitas celebraciones.**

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
- **Accesibilidad.** Diseño para el móvil, zonas táctiles de 44 px, contraste de al menos 4.5:1 en todos los temas (lo comprueba un test), y las animaciones se detienen con `prefers-reduced-motion`.

Aún no está construido: la asistente AI Witch (necesita credenciales de IA autorizadas y no se va a simular), las fotos de recetas, los QR por plato, el mapa del barrio, la gamificación y la instalación como PWA.

## Ejecutarlo en local

Requisitos: Node.js 24 o superior, npm y Docker (Docker Desktop, Rancher Desktop o similar).

```bash
git clone https://github.com/yoplait/boohood.git
cd boohood
cp .env.example .env          # valores solo locales; define DEMO_PASSWORD
npm ci
npm run db:up                 # PostgreSQL 17 en Docker
npm run db:migrate
npm run db:seed               # datos de demo sintéticos; imprime un enlace de invitación
npm run dev                   # http://localhost:3000
```

Entra como `judge@demo.boohood.app` con tu `DEMO_PASSWORD`. Esa cuenta administra Pumpkin Valley y tiene alergia al gluten e intolerancia a los frutos secos, así que verás todos los estados de aviso y podrás cambiar de tema. Abre el enlace de invitación impreso en una ventana privada para probar cómo se une un vecino.

Si el puerto 3000 está ocupado, ejecuta `npx next dev -p 3100` y pon `APP_URL=http://localhost:3100` en `.env`.

## Tests

| Comando | Qué comprueba |
| --- | --- |
| `npm run lint` | ESLint (reglas de Next.js) |
| `npm run typecheck` | TypeScript en modo estricto |
| `npm run db:test:prepare` | Crea y migra la base de datos aparte `boohood_test` |
| `npm test` | Tests unitarios, de integración y basados en propiedades (Vitest y fast-check) contra PostgreSQL |
| `npm run test:e2e` | Recorrido móvil con Playwright en un perfil Pixel 7, incluido el movimiento reducido |
| `npm run build` | Build de producción |

Los tests basados en propiedades cubren el aislamiento entre comunidades, la detección de alérgenos, la validación e idempotencia de invitaciones y la coherencia de los temas estacionales.

## Despliegue

La app es un único servidor Next.js más PostgreSQL.

```bash
docker build -t boohood .
docker run -p 3000:3000 -e DATABASE_URL=... -e APP_URL=https://tu-dominio boohood
```

El contenedor aplica las migraciones al arrancar y expone `GET /api/health`. Carga los datos de demo una vez con `DEMO_PASSWORD=... ALLOW_DEMO_SEED=1 npm run db:seed` contra la base de datos de destino. Todavía no se ha desplegado en ningún servidor.

## Guía del repositorio

| Carpeta | Contenido |
| --- | --- |
| [.kiro/](.kiro/) | Steering, specs ([requisitos](.kiro/specs/boohood-mvp/requirements.md), [diseño](.kiro/specs/boohood-mvp/design.md), [tareas](.kiro/specs/boohood-mvp/tasks.md)) y hooks de Kiro. Están en inglés porque son instrucciones para el agente |
| [src/](src/) | `app/` rutas, `features/` módulos de dominio con servicios solo de servidor, `theme/` motor de temas, `components/` interfaz compartida |
| [prisma/](prisma/) | Esquema, migraciones y datos de demo |
| [tests/](tests/) | Tests unitarios, de integración, basados en propiedades y end-to-end |
| [01-product/](01-product/) – [05-hackathon/](05-hackathon/) | Alcance del producto, propuesta de arquitectura, sistema de diseño, prompt de Kiro, cumplimiento de reglas y borradores de la entrega |
| [docs/](docs/) | [Registro de progreso y contribuciones de Kiro](docs/progress.es.md), capturas |

Quien contribuya, persona o agente de IA, empieza por [AGENTS.md](AGENTS.md). El trabajo previo se declara en [PROVENANCE.es.md](PROVENANCE.es.md).

BooHood se publica con [licencia MIT](LICENSE). Los datos de demo son ficticios.
