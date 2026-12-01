# Procedencia

[English](PROVENANCE.md) · **Español**

Este archivo recoge de dónde viene cada parte de BooHood. Responde a la regla de Kiroween 2026 que obliga a declarar "any other pre-existing code or work incorporated into the Project" ([Official Rules, sección 4, New Projects Only](https://kiroween.devpost.com/rules)). La versión en inglés es la que cuenta para la entrega.

Revisado el 2026-12-01 contra `git log --all` y los metadatos de los archivos. El periodo de envío va del 30 oct 2026 a las 09:00 PT al 4 dic 2026 a las 14:00 PT.

## Resumen

| Fase | Herramienta | Fechas (evidencia) | ¿Contiene código de la aplicación? |
| --- | --- | --- | --- |
| Trabajo anterior al periodo de envío | no se ha encontrado | Ningún archivo ni commit es anterior al 30 oct 2026 | No |
| Planificación conceptual (PDF, ilustraciones, briefs) | ChatGPT | 2026-11-30 y 2026-12-01 (metadatos de los PDF, fechas de archivo) | No |
| Preparación inicial del repositorio (2 commits) | Codex | 2026-11-30 (historial de git) | No. Solo Markdown, LICENSE y `.gitignore` |
| Implementación, tests y depuración | Kiro (IDE) | Desde el 2026-12-01 | Sí |

Todo el trabajo encontrado se creó dentro del periodo de envío.

## 1. Planificación conceptual (ChatGPT)

La idea del producto, los documentos de concepto y las ilustraciones se prepararon con ChatGPT. No contienen código de la aplicación.

| Archivo | Evidencia |
| --- | --- |
| `01-product/Product-Vision.pdf` | Metadatos `CreationDate` 2026-12-01 02:45 UTC, ReportLab |
| `02-architecture/Seasonal-Theme-Engine.pdf` | Metadatos `CreationDate` 2026-12-01 02:53 UTC, ReportLab. La página 6 se titula "Guía técnica para Codex y Kiro · propuesta, no estado implementado", una propuesta temprana de cómo podían seguir el plan los agentes |
| `02-architecture/*.png`, `*.svg`, `themes.example.json` | Diagramas de concepto y una configuración de ejemplo |
| `03-design/**/*.png` | Ilustraciones vectoriales originales de concepto. No se descargaron ni reutilizaron imágenes de terceros. La app no incluye estos archivos: redibuja las escenas como SVG propio (`src/components/VillageScene.tsx`) |
| `04-development/KIRO-PROMPT.md` | Instrucciones escritas para Kiro |
| `05-hackathon/Demo-Script.md`, `Devpost-Submission.md`, `Project-Story.md` | Primeros borradores de la entrega. Kiro reescribió `Demo-Script.md` y `Devpost-Submission.md` el 2026-12-01 a partir de resultados verificados. Los originales siguen en el commit `8fb0338` |

El paquete de planificación también tenía notas cortas y un PDF combinado. En esta sesión de Kiro, las notas se integraron en los documentos detallados (`01-product/MVP-Scope.md`, `03-design/Design-System.md`, `05-hackathon/Requirements.md` y las specs de `.kiro`). El PDF combinado se eliminó porque solo unía los dos PDF anteriores.

## 2. Preparación inicial del repositorio (Codex)

| Commit | Fecha | Contenido |
| --- | --- | --- |
| `47ea78d` "Initialize BooHood for Kiroween 2026" | 2026-11-30 17:36 CET | 13 archivos: `.gitignore`, `LICENSE` (MIT), `README.md`, `AGENTS.md`, `docs/kiroween-submission.md`, `docs/progress.md`, y los primeros borradores de `.kiro/steering/*.md` y `.kiro/specs/boohood-mvp/{requirements,design,tasks}.md` |
| `83c3f60` "Record public repository verification" | 2026-11-30 18:02 CET | Una edición de `docs/kiroween-submission.md` |

Ninguno de los dos commits contiene código de la aplicación. En todo el historial anterior a Kiro no aparece ningún archivo `.ts`, `.tsx`, `.js`, `.json`, `.prisma`, `.css`, `.yml` ni `.sql`. El `docs/progress.md` de `47ea78d` ya lo decía: "Codex drafted the repository documentation, MVP specifications, and steering."

## 3. Desarrollo con Kiro (desde el 2026-12-01)

Las sesiones del agente de Kiro IDE produjeron todos los commits desde `8fb0338` en adelante. Cada mensaje de commit termina en `Assisted-by: Kiro IDE agent`.

- **Specs:** refinó `requirements.md`, `design.md` y `tasks.md` (commit `befcfa1`). Cada tarea apunta a sus tests y commits.
- **Base del proyecto:** ejecutó `create-next-app` (un starter estándar de Next.js, que las reglas aceptan como recurso de desarrollo estándar), instaló las dependencias y preparó el esquema de Prisma, las migraciones y Docker Compose (`d4013e1`).
- **Código de la aplicación:** todo lo que hay en `src/` (`f19e9fe`, `a5e9b73`, `c2a1e0d`).
- **Tests:** unitarios, de integración, basados en propiedades y end-to-end (`9d9b578`, `a953d75`).
- **Hooks, CI y despliegue:** `.kiro/hooks`, GitHub Actions y el Dockerfile (`24c1007`, `021ab83`).
- **Diagnóstico:** los permisos del sandbox y del socket de Docker, y cuatro fallos encontrados al verificar (listados en `docs/progress.es.md`).

## Corrección del email de autor (2026-12-01)

A petición del propietario, el email de autor, committer y tagger de todos los commits pasó de la dirección noreply de GitHub (`2921648+yoplait@users.noreply.github.com`) a la dirección del propietario (`perezpardojc@gmail.com`). El cambio se hizo con `git fast-export`/`fast-import` y solo tocó los metadatos de identidad. Las fechas, los mensajes, el contenido de los archivos y el orden de los commits no cambian, así que cambiaron los hashes. Las referencias a commits de estos documentos se actualizaron a los hashes nuevos. El historial completo anterior al cambio se conserva en un bundle de git local, `boohood-pre-email-rewrite.bundle`.

## Pregunta abierta para la organización

Las reglas exigen "a working software application using Kiro" y dicen que "insufficient use of Kiro will result in disqualification". No prohíben otras herramientas de IA. También dicen que la entrega debe ser "the result of the Entrant's ideas and creativity" y que se puede "contract with a third party for technical assistance". No está claro si la planificación asistida por IA, o unos primeros documentos del repositorio redactados con IA, cuentan como "trabajo previo" que haya que declarar. Este archivo los declara de todos modos. La petición de aclaración está redactada en `05-hackathon/Requirements.es.md`.

## Recursos de terceros

- Las dependencias de código abierto están en `package.json` y mantienen sus propias licencias.
- Las fuentes son Creepster y Lato, de Google Fonts, con licencia SIL Open Font License 1.1.
- No se incluyen imágenes, música ni marcas de terceros.
