# Progreso de implementación de BooHood

[English](progress.md) · **Español**

Cada entrada recoge una acción real con su herramienta, su resultado y su evidencia. El trabajo sin commit se marca como "sin commit" y no se cita en la entrega hasta que lo tenga. La versión en inglés es la que cuenta para la entrega.

## 2026-11-30

Codex redactó la documentación del repositorio, las specs del MVP y el steering. La implementación y la validación quedaban pendientes. Evidencia: commits `47ea78d` y `83c3f60` (solo Markdown, `LICENSE` y `.gitignore`).

## 2026-12-01: resultados de verificación

| Comprobación | Comando | Resultado |
| --- | --- | --- |
| Lint | `make lint` | 0 problemas |
| Tipos | `npx tsc --noEmit` | 0 errores |
| Unitarios, integración y propiedades | `npx vitest run` | 7 archivos, 65 tests superados, contra PostgreSQL 17 (`boohood_test`) |
| Prueba de mutación | Se desactivó la comprobación de membresía en `requireMembership` y se ejecutó la batería de aislamiento | El test de propiedades falló, como se esperaba. La comprobación se restauró y se verificó con `cmp` |
| End-to-end (perfil Pixel 7) | `npx playwright test` | 3 superados: recorrido completo, recuperación ante un pase no válido y movimiento reducido |
| Build de producción | `make build` | 13 rutas generadas |
| Imagen Docker | `docker build` y después `docker run` contra la base de datos de Compose | Se construyó tras dos arreglos (ver abajo). El contenedor aplicó las migraciones, `/api/health` devolvió `{"status":"ok","db":"ok"}`, `/` devolvió 200 y `/join/nope` mostró el mensaje de recuperación |

Fallos encontrados y corregidos al verificar:

- **Canje simultáneo:** un doble toque en "Join" podía provocar un error de restricción única. Ahora el canje trata la carrera perdida como "ya es miembro". El test de integración comprueba que todas las llamadas simultáneas salen bien.
- **Build de Docker:** el cliente de base de datos se creaba al importar el módulo, así que `next build` fallaba sin `DATABASE_URL`. Ahora el cliente se crea al usarlo por primera vez (`src/server/db.ts`).
- **Arranque de Docker:** a la imagen le faltaban las dependencias de la CLI de Prisma. Una etapa aparte instala ahora la versión fijada de la CLI.
- **Sincronización del test:** el test e2e navegaba antes de que terminara la redirección del registro. Ahora el helper espera a la redirección. Era un fallo del test, no de la app.
- **Visual:** los nombres largos de tema se salían del selector, la insignia de desarrollo de Next.js tapaba la navegación inferior, y la cabecera muestra ahora la marca del tema activo.

## 2026-12-02: interfaz en castellano e inglés (v0.3.0)

La interfaz sigue el idioma del móvil (castellano o inglés) y tiene un selector EN · ES en la cabecera, en la portada, en el inicio de sesión y en la página de invitación. La elección se guarda en la cookie `bh_locale`. Las URL, los códigos QR y los enlaces de invitación son los mismos en los dos idiomas. Los avisos se reconstruyen a partir de los códigos del motor, así que una traducción no puede cambiar el nivel de un aviso.

| Comprobación | Comando | Resultado |
| --- | --- | --- |
| Lint | `make lint` | 0 problemas |
| Tipos | `npx tsc --noEmit` | 0 errores |
| Unitarios, integración, basados en propiedades | `make check` | 12 archivos, 152 tests superados (antes 137). Nuevo `src/tests/unit/i18n.test.ts`: 13 tests |
| Mismas claves en los dos idiomas | `i18n.test.ts` | Los diccionarios en castellano e inglés tienen exactamente las mismas claves y ningún texto en castellano está vacío |
| Los avisos mantienen su nivel | `i18n.test.ts` (fast-check) | Con recetas y perfiles aleatorios en los dos idiomas: mismo nivel y mismos hallazgos. Ningún título ni hallazgo dice "safe", "seguro" o "segura". La salida en inglés es igual al texto del motor |
| Descargo | `i18n.test.ts` | El descargo en inglés es `SAFETY_DISCLAIMER` del motor, palabra por palabra. El de castellano se muestra siempre |
| Elección de idioma | `i18n.test.ts` (fast-check) | Primero la cookie, después `Accept-Language` (con valores q), inglés por defecto. Cualquier entrada devuelve un idioma soportado |
| Extremo a extremo (perfil Pixel 7) | `make test-e2e` | 4 superados: recorrido completo (ahora además cambia la receta a castellano, comprueba "Conflicto: contiene Gluten", `lang="es"` y la misma URL, y vuelve al inglés), pase no válido, móvil en `es-ES`, movimiento reducido |

Siguen en inglés: los mensajes de validación del servidor.

**v0.3.1, revisión del castellano y páginas legales.** Tras revisar el propietario las pantallas en su móvil, el castellano se reescribió pensando en familias de España: "barrio" en lugar de "aldea", "Escudo Mágico" y "Pase Fantasma" en lugar de los nombres en inglés, "Temporada del barrio" en lugar del literal "Estación", "Tema principal", "Activo" y "Avance" para los niveles de tema, y nombres de pase en castellano para cada temporada. "Ghost Pass" y "Magic Shield" salen ahora del diccionario en vez de estar escritos en el código. La política de privacidad y las condiciones de uso están ahora también en castellano, con el mismo contenido y el selector EN · ES. El test e2e del móvil en `es-ES` abre además las dos páginas legales.


## 2026-12-02: buzón de sugerencias y errores en castellano (v0.4.0)

El propietario pidió una forma de que amigos y familia envíen sugerencias. `/feedback` está abierto a todo el mundo, con o sin sesión, y tiene enlace en todas las pantallas con sesión, en la portada y en las páginas legales. Las sugerencias van a una tabla nueva `Feedback` (migración `20261202140000_feedback`). El propietario las lee en `/feedback/inbox`; cualquier otra persona recibe un 404. Los mensajes de validación y error del servidor ya salen en castellano.

| Comprobación | Comando | Resultado |
| --- | --- | --- |
| Tipos y lint | `npx tsc --noEmit`, `npm run lint` | 0 errores, 0 problemas |
| Unitarios, integración, basados en propiedades | `make test` | 14 archivos, **167/167** superados (antes 152). Nuevos: `unit/feedback.test.ts` (límites de longitud, correo, honeypot, valores por defecto seguros, una propiedad de ocultación del token, traducción al castellano de cada mensaje de los esquemas) e `integration/feedback.test.ts` (se guarda con la ruta ocultada, límite por usuario y hora, buzón permitido al propietario y denegado al resto, la sugerencia se conserva con `userId` nulo si se borra la cuenta) |
| Documentación bilingüe | `make test-docs` | 45/45 |
| Extremo a extremo | CI de GitHub Actions en la pull request | Ver la release v0.4.0. En local, las ejecuciones de Playwright se cortaban por el SIGINT que manda la shell del agente al agotar el tiempo, así que la prueba es la ejecución de CI |

## 2026-12-03: git flow, entornos, Speed Insights y la parte de Kiro del vídeo (v0.6.0)

El propietario pidió un modelo de ramas en condiciones. El repositorio sigue ahora git flow: `feature/*` → `dev` → `preprod` → `main`.

| Comprobación | Método | Resultado |
| --- | --- | --- |
| Ramas | `dev` y `preprod` creadas desde `main`; protección de ramas de GitHub en las tres | Checks obligatorios `verify` y `security`, sin push forzado y sin borrado. Las ramas fusionadas se borran solas |
| Primer cambio por el flujo | PR #4 → `dev`, #5 → `preprod`, #6 → `main` | CI en verde en cada PR antes de fusionar |
| Entornos | Dominios de Vercel ligados a ramas, CNAME en fareso/infra `dns-boohood` (commit `e4c981b`, `plan` y después `apply`: 0 añadidos, 1 cambiado) | `dev.boohood.app` y `preprod.boohood.app` devuelven 200 en `/api/health` (tras Vercel Authentication); `boohood.app` es público |
| Alcance del despliegue | `git.deploymentEnabled` en `src/vercel.json` | Solo se despliegan `main`, `preprod` y `dev`; las ramas de funcionalidad ya no crean previews |
| Hook | `guard-shell` bloquea los commits directos en `main`, `preprod` y `dev`, salvo `chore(release)` y `chore(changelog)` | 8 tests nuevos; unitarios 147/147 |
| Speed Insights | `@vercel/speed-insights` en `SiteAnalytics`, con los tokens de invitación ocultos | `/_vercel/speed-insights/script.js` 200 en boohood.app |
| Vídeo de demo | Cinco escenas narradas "Built with Kiro" con capturas reales: el spec (requisito 7.5), la carpeta de steering, la salida del hook `guard-shell`, el run 22 del CI leído con el servidor MCP de GitHub y la ejecución de fast-check | `BooHood-demo.mp4`, 2:54 (antes 2:17), por debajo del límite de 3:00 |

Pendiente conocido: los despliegues de Preview de `dev` y `preprod` siguen usando la base de datos Neon de producción hasta que tengan sus propias ramas de Neon.

## 2026-12-03: dominio principal boohood.app, presentación y vídeo de demo (v0.5.0)

El propietario compró `boohood.app`. Ahora es el dominio principal; `boohood.faresoft.tech` sigue activo con la misma app.

| Comprobación | Método | Resultado |
| --- | --- | --- |
| DNS | Zona de Terraform `dns-boohood` en fareso/infra (commit `76ca696`), `plan` y después `apply` | 1 añadido, 0 cambiados, 0 destruidos. A del apex `216.198.79.1` y `64.29.17.1`, CNAME `www` al proyecto. Aparcamiento de Namecheap eliminado |
| Vercel | MCP `get_domain_config` | `misconfigured: false`. Certificado emitido con MCP `issue_cert`: Let's Encrypt, `CN=boohood.app`, válido hasta el 3 mar 2027, renovación automática |
| HTTPS | `curl` contra la IP de Vercel | `/api/health` 200 `{"status":"ok","db":"ok"}`, `/` 200, portada en castellano con `Accept-Language: es`, `www` 308 al apex, `/feedback` y `/privacy` 200, `boohood.faresoft.tech` 200 |
| Google | `/api/auth/google` | 307 a `accounts.google.com` con `redirect_uri=https://boohood.app/api/auth/google/callback`; Google responde 302 a su página de acceso, sin `redirect_uri_mismatch` |
| Search Console | Código de la página | Dos etiquetas `google-site-verification`, una por propiedad |
| Tests unitarios | `npx vitest run tests/unit` | 139/139 tras el cambio de dominio; tipos sin errores |
| Documentación | `make test-docs` | 45/45 |
| Presentación | `src/scripts/build-deck.py` | `05-hackathon/presentation/BooHood-deck.{en,es}.pptx` y PDF, 10 diapositivas cada una, capturas reales, QR a boohood.app |
| Vídeo de demo | `src/scripts/video/run.sh` | `05-hackathon/video/BooHood-demo.mp4`, 2:17, 1920×1080. Nueve escenas reales grabadas con Playwright en un Pixel 7 contra un servidor local con datos sintéticos, narradas con la voz de macOS Moira (Enhanced), música original generada que baja bajo la voz |

Analítica (Vercel Web Analytics, producción): 22 visitantes y 94 páginas vistas el 2 y 3 de diciembre, 13 de ellos en el móvil; 8 visitantes abrieron una invitación.

## Contribuciones de Kiro

Todas las filas son sesiones del agente de Kiro IDE del 2026-12-01 y el 2026-12-02.

| Función de Kiro | Spec o tarea | Contribución | Verificación | Commit |
| --- | --- | --- | --- | --- |
| Chat del agente | Cumplimiento | Leyó las reglas oficiales con `curl` (la herramienta de lectura recibía un 403) y escribió la lista, que ahora es `05-hackathon/Requirements.md` | Texto de las reglas guardado en la sesión | `8fb0338` |
| Chat del agente | Procedencia | Revisó el historial de git y los metadatos de los PDF, y reescribió `PROVENANCE.md` | `git log --all --name-status`, metadatos con pypdf | `8fb0338` |
| Specs (editadas desde el chat del agente) | Requisitos, diseño y tareas | Decisiones de arquitectura, modelo de datos, estados del motor de avisos, requisitos 6.1–6.9 del motor de temas, tareas 8–10 y trazabilidad de tareas a tests y commits | Revisión de los archivos de spec | `befcfa1`, `0074270` |
| Steering | Todas las tareas | Los cuatro archivos de `.kiro/steering` (del commit inicial) se cargaron como reglas siempre activas en cada sesión. Marcaron la autorización en servidor, los datos sintéticos y la redacción de "nunca certificar la seguridad" | Presentes en el contexto de cada sesión | `47ea78d` |
| Chat del agente | Tarea 1 | Base del proyecto, esquema y migraciones de Prisma 7, PostgreSQL con Docker Compose, scripts de npm | PostgreSQL sano, migraciones aplicadas | `d4013e1` |
| Chat del agente | Tareas 2–5 | Auth y sesiones, comprobaciones de comunidad, invitaciones y QR, recetas, motor del Magic Shield, perfiles solo para su dueño | Tests más abajo | `f19e9fe` |
| Chat del agente y tests basados en propiedades | Tareas 2–5, 9 y 10 | Propiedades con fast-check para la detección de alérgenos, el aislamiento entre comunidades, la idempotencia y validez de las invitaciones, la invariancia al cambiar de tema, la seguridad de las redirecciones y el formato de los tokens | 65/65 superados. La prueba de mutación confirma que el test detecta una comprobación rota | `9d9b578` |
| Chat del agente | Tareas 8–10 | Registro de ocho temas, tokens sacados de las ilustraciones, escenas y animaciones por tema, cambio solo para administradores | Tests unitarios de contraste en los 8 temas, cambio de tema en e2e | `f19e9fe`, `a5e9b73` |
| Chat del agente | Tareas 6–7 | Datos de demo, recorrido móvil con Playwright, capturas | 3/3 e2e superados | `788f4b7`, `a953d75` |
| Agent hooks (herramienta `createHook`) | Seguridad | `guard-shell` (PreToolUse) bloquea añadir `.env` a git, hacer push y reescribir el historial. `safety-critical-edit` (PostFileSave) recuerda las reglas | El guard tiene 13 tests unitarios. El hook PostFileSave se activó con `src/server/db.ts`. El agente revisó las reglas y ejecutó la batería: 65/65 superados | `24c1007` |
| Chat del agente | CI y despliegue | GitHub Actions (lint, tipos, tests, build, e2e, npm audit, gitleaks) y un Dockerfile multietapa | El build local y la prueba del contenedor pasan. El CI no se ha ejecutado porque no se ha hecho push | `021ab83`, `c2a1e0d` |
| Chat del agente | Depuración | Permisos del sandbox y del socket de Docker, generación del cliente de Prisma 7, fallos de build y arranque de Docker | Ver la lista de fallos de arriba | varios |
| Chat del agente y agent hooks | Documentación bilingüe | Versiones en castellano (`*.es.md`) de toda la documentación pública, con enlaces entre idiomas, y el hook `bilingual-docs-sync` | `docs.test.ts`: 37 comprobaciones superadas | `dc8208b` |
| Chat del agente | Pipeline de releases (modelo de taxi.io) | Leyó fareso/taxi.io (con aprobación) y adaptó su flujo de releases: `VERSION`, `RELEASING.md`, `src/scripts/generate_changelog.py`, workflows Update Changelog y GitHub Release con tags `v*`, `.github/release.yml`, plantilla de PR, Dependabot, CODEOWNERS, `make changelog`/`bump`/`release` y una comprobación de Conventional Commits en el hook `guard-shell`. Hecho en la rama `feat/release-pipeline` | Tests del hook 19/19, changelog generado, parejas de documentos sincronizadas | merge de `feat/release-pipeline` |
| MCP (GitHub) | Job de seguridad del CI | Leyó el log del job que fallaba con `get_job_logs`: `npm audit` marcaba `effect` ≤3.22.0 (ReDoS, GHSA-7589-6fvf-x4pw), que llega por `@prisma/config`. Se arregló fijando `effect` 3.22.6 con `overrides` de npm, sin cambiar Prisma 7 | `npm audit`: 0 vulnerabilidades. CI #5 en verde en GitHub (security y verify) | `617402b` |
| Agent hooks | Refuerzo del hook | El test del propio hook mostró que `--force-with-lease` no se reconocía como force push. Ahora se permiten los push normales (decisión del propietario) y cualquier forma de force push sigue pidiendo confirmación | Tests del hook 21/21 | `8f0b67f` |
| MCP (Context7) y chat del agente | Login con Google | Consultó la documentación de Arctic con Context7: la librería está obsoleta y se sustituye por código de ejemplo, así que OAuth (PKCE S256, state, comprobación de los claims del ID token) se implementó con `fetch` y sin dependencias nuevas. Tabla `Account` nueva; los emails verificados de Google se enlazan a usuarios existentes y los no verificados se rechazan. Páginas de privacidad y condiciones para la pantalla de consentimiento | Tests unitarios del vector RFC 7636, la URL, la validación de claims y el intercambio; tests de integración del enlace (propiedad: un usuario por cuenta de Google) | `193cadb` |
| Agent hooks y tests de integración | Canje de invitaciones | Tras activarse el hook safety-critical-edit, el test de unión simultánea falló una vez con "Unable to start a transaction in the given time". El canje usa ahora un único `INSERT … ON CONFLICT DO NOTHING` atómico (`createMany` con `skipDuplicates`) en lugar de una transacción interactiva | `make test` tres ejecuciones seguidas: 137/137 en cada una; lint y tipos sin errores | `193cadb` |
| Chat del agente y agent hooks | Interfaz en castellano e inglés | Diccionarios tipados (`src/i18n/en.ts`, `es.ts`), elección de idioma por cookie y `Accept-Language`, selector EN · ES, nombres de alérgenos y temas en castellano, y `localizeWarning`, que reconstruye los textos de los avisos a partir de los códigos sin tocar el nivel. El hook safety-critical-edit se activó con `warnings.ts` (los hallazgos llevan ahora `kind`) y se ejecutó la batería completa | 152/152 tests, e2e 4/4 (ver 2026-12-02) | merge de `feat/i18n-es` |
| MCP (GitHub, Context7, Playwright, Vercel, fetch) | Herramientas | Configurados en `.kiro/settings/mcp.json` y probados uno a uno. El servidor de GitHub leyó el log del job de CI que fallaba y lista las releases; Context7 sirvió para consultar documentación antes de añadir el login con Google | Ver las filas de MCP de arriba | `fa4107b` |
| Chat del agente | Releases | Creó las releases que faltaban sobre los commits reales de cada hito (etiquetadas el 2026-12-02, como indica cada release) y añadió la regla de una release por funcionalidad a `AGENTS.md` y `RELEASING.md`. Las descripciones de las releases listan los tests y las ejecuciones de CI | `gh release list`: 12 releases, después v0.3.0 | `fa4107b` |
| Chat del agente | Estructura del repositorio y Makefile | Movió toda la aplicación a `src/` (con `git mv`, que conserva el historial de cada archivo) y añadió un `Makefile` en la raíz con `setup`, `start`, `stop`, `status`, `test` y más. El test de documentación detectó dos enlaces obsoletos del README tras el movimiento | `make check` 102/102, `make test-e2e` 3/3, `make docker-build` ok (tras reintentar un error de red), ciclo start/stop ok, sin procesos sueltos | `e7950e6` |
| Chat del agente | Marketing | `06-marketing/` en inglés y castellano: posicionamiento y vocabulario, nota de prensa, press kit (ficha, descripciones en cuatro longitudes, recursos, preguntas frecuentes, boilerplate), registro del lanzamiento con la lista previa al plazo, y posts para redes. `docs.test.ts` comprueba ahora que los textos citados no usan palabras de seguridad prohibidas (fuera del aviso legal de la app), que cada post empieza por `#KiroweenHackathon26` y que los posts de X caben en 280 caracteres | `make test-docs` | rama `docs/marketing` |

Funciones de Kiro sin usar todavía: agentes personalizados, powers, Kiro CLI, Web o Crew, y el flujo guiado del panel de Specs (requisitos, diseño y tareas). Los archivos de spec se editaron desde el chat del agente.
