# Cumplimiento de las reglas de Kiroween 2026 y lista de entrega

[English](Requirements.md) · **Español**

Esta es la única lista de cumplimiento y de entrega de BooHood. Los demás borradores de esta carpeta ([Demo-Script.es.md](Demo-Script.es.md), [Devpost-Submission.es.md](Devpost-Submission.es.md) y [Project-Story.md](Project-Story.md)) solo pueden describir funciones implementadas.

Fuente: [Official Rules](https://kiroween.devpost.com/rules), leídas el 2026-12-01 (la página dice "Updated November 16, 2026"). Devpost bloquea algunos lectores automáticos, así que vuelve a leer la página en un navegador antes de enviar. Las reglas oficiales prevalecen sobre este resumen. Este documento no garantiza la elegibilidad.

**Categoría:** Costume Contest

## Fechas (hora del Pacífico)

| Evento | Fecha |
| --- | --- |
| Periodo de envío | 30 oct 2026 09:00 – 4 dic 2026 14:00 (23:00 CET). Sin prórrogas. |
| Fin de solicitud de créditos de Kiro | 1 dic 2026 12:00 (21:00 CET) |
| Fin de canje de créditos | 4 dic 2026 |
| Periodo de evaluación | 16 dic 2026 – 29 ene 2027 13:00 |
| Anuncio de ganadores | hacia el 3 feb 2027 |

## Requisitos obligatorios (riesgo de descalificación)

| # | Regla | Estado |
| --- | --- | --- |
| 1 | App funcional construida con Kiro (IDE, CLI, Web o Crew). "Insufficient use of Kiro" descalifica. | Hecho. App en producción construida con Kiro IDE. El uso real, con commits y resultados de tests, queda en `docs/progress.es.md`. |
| 2 | Proyecto creado dentro del periodo de envío. Hay que declarar el código o trabajo previo que vaya más allá de frameworks, librerías y plantillas estándar. | Primer commit el 2026-11-30. Material de planificación declarado en `PROVENANCE.es.md`. |
| 3 | Repositorio público en GitHub (no GitLab ni Bitbucket) con una licencia de código abierto visible en la sección About. | Hecho. Comprobado el 2026-12-02 con la API de GitHub: público, licencia detectada como "MIT License" y página https://boohood.app. |
| 4 | `/.kiro` en la raíz del repositorio y con commit. Nunca añadir `.kiro` a `.gitignore`. | OK. Comprobado con `git check-ignore`. |
| 5 | El repositorio contiene todo el código, los recursos y las instrucciones necesarios para que la app funcione. | Hecho: instrucciones en el README y objetivos de `make`, verificados desde cero con tests, build y Docker. La CI ejecuta las mismas comprobaciones en cada push. |
| 6 | URL pública de la app funcionando. Las credenciales del jurado van solo en el campo del formulario de Devpost. La app debe seguir gratuita y sin restricciones hasta el 29 ene 2027. | Hecho: https://boohood.app (Vercel Hobby y Neon gratis, sin muro de pago). Mantener los dos hasta el 29 ene 2027. |
| 7 | Vídeo de demo de menos de 3 minutos, público en YouTube, que muestre la app en su dispositivo (el recorrido en el móvil), sin marcas de terceros ni música con copyright. | Hecho: https://youtu.be/dyiEdwDXEoA (2:54, publicado; generado a partir de la app real, música original). Escenas en `Demo-Script.es.md`. |
| 8 | Descripción en texto de las funciones implementadas. Todos los materiales en inglés. | Borrador actualizado para la v0.4.1 en `Devpost-Submission.es.md`, que describe solo funciones en producción. |
| 9 | Explicación de cómo se usó Kiro (ver abajo). | Borrador actualizado en `Devpost-Submission.es.md` ("Cómo usamos Kiro"). Evidencia en `docs/progress.es.md` y en cada release. |
| 10 | Elegir la categoría (Costume Contest) y las categorías de bonus. | Pendiente. |
| 11 | Trabajo original y propiedad del participante. SDK, API, datos y código abierto de terceros usados según sus licencias. | Dependencias con licencias abiertas. `npm audit` en el CI. |
| 12 | Sin apoyo económico ni preferente de AWS ni de Devpost para el proyecto. | Confírmalo tú. Confirma también que no eres empleado de AWS ni de Devpost ni familiar de uno (las reglas los excluyen). |

## Trabajo previo y herramientas de IA

Los hechos y la evidencia están en [PROVENANCE.es.md](../PROVENANCE.es.md). En resumen:

- **Paquete de planificación:** preparado con ChatGPT entre el 30 nov y el 1 dic 2026, dentro del periodo de envío. No contiene código de la aplicación. Hay que declararlo en la explicación de Devpost.
- **Preparación inicial:** Codex redactó los dos primeros commits el 2026-11-30. Solo contienen Markdown, `LICENSE` y `.gitignore`. También hay que declararlo.
- **Otras herramientas de IA:** las reglas revisadas el 2026-12-01 no las prohíben. Usar Kiro como único agente de programación a partir de ahora es decisión del participante, no una regla.
- **Funciones planificadas:** nunca se presentan como terminadas en la descripción, el vídeo ni la explicación.

### Petición de aclaración a la organización (borrador, sin enviar)

Envíala por el foro de discusión de Devpost o a la dirección de la sección 15 de las reglas antes de enviar el proyecto. **Se envía en inglés:**

> Hello Kiroween team. For our Costume Contest entry, BooHood, we used ChatGPT during the submission period to prepare concept documents and illustrations. We also used Codex to draft the first repository files (Markdown specs, README, MIT license); these contain no application code. All application code, tests and debugging are done with Kiro. We disclose all of this in the repository's PROVENANCE.md and in the Devpost write-up. Could you confirm that (1) using other AI tools for planning and initial documentation is allowed when it is disclosed, and (2) Kiro-authored refinement of specs first drafted with another tool counts as Kiro usage? Thank you.

Traducción: "Hola, equipo de Kiroween. Para nuestra candidatura al Costume Contest, BooHood, usamos ChatGPT durante el periodo de envío para preparar documentos de concepto e ilustraciones. También usamos Codex para redactar los primeros archivos del repositorio (specs en Markdown, README y licencia MIT), que no contienen código de la aplicación. Todo el código, los tests y la depuración se hacen con Kiro. Lo declaramos todo en el PROVENANCE.md del repositorio y en la explicación de Devpost. ¿Podéis confirmar que (1) se permite usar otras herramientas de IA para la planificación y la documentación inicial si se declara, y (2) que el refinamiento con Kiro de specs redactadas primero con otra herramienta cuenta como uso de Kiro? Gracias."

## Requisitos de elegibilidad del participante

- Mayoría de edad donde vives.
- No residir en un lugar excluido. Las reglas citan Quebec, Argentina, Brasil, Italia, Filipinas, Rusia, Cuba, Irán, Corea del Norte, Siria, Bielorrusia, Crimea, DNR, LNR y Emiratos Árabes Unidos, además de cualquier país sancionado por la OFAC. España no aparece.
- Equipos: como máximo 3 personas, con un Representative autorizado.
- No ser empleado ni familiar de AWS o Devpost, ni miembro del jurado.
- Las funciones y modelos de Kiro varían según la región. Consulta <https://kiro.dev> por si alguna restricción te afecta.

## Criterios de evaluación (fase 2, 20 % cada uno)

1. Impacto potencial: problema real, público real, usable y accesible.
2. Implementación técnica: profundidad y variedad en el uso de Kiro, estrategia pensada con la IA, experimentación.
3. Diseño: producto completo, coherente y pulido. Es el foco del Costume Contest.
4. Innovación e idea.
5. Presentación: vídeo de demo de principio a fin y un mensaje claro.

La fase 1 es de apto o no apto: el proyecto encaja con el tema y usa Kiro.

## Lista para la explicación del uso de Kiro

Registra evidencia real de cada punto en `docs/progress.md` y escribe "not used" cuando sea verdad. No inventes ningún uso.

- [x] Superficies de Kiro usadas (IDE, CLI, Web, Crew) y en qué se diferencian. Solo IDE.
- [ ] Agentes personalizados. Sin usar todavía.
- [x] Agent hooks y los flujos que automatizan.
- [x] Desarrollo guiado por specs frente a vibe coding.
- [x] Archivos de steering y qué estrategia ayudó más.
- [x] Servidores MCP y lo que permitieron. GitHub (logs de jobs de CI, el aviso de `effect`, comprobación de ejecuciones y jobs) y Context7 (documentación de la librería de OAuth); Playwright, Vercel y fetch configurados y probados.
- [x] Tests basados en propiedades y los fallos que encontraron.
- [ ] Kiro powers. Sin usar todavía.

## Premios bonus opcionales

| Premio | Requisito | Plazo |
| --- | --- | --- |
| Blog (2.000 créditos) | Entrada pública en una plataforma de terceros que mencione Kiroween 2026, publicada dentro del periodo. Añade la URL. | Hecho: [dev.to](https://dev.to/perezpardojc/from-vibe-coding-to-spec-driven-engineering-how-we-built-boohood-with-kiro-5hjp). Menciona Kiroween 2026 (comprobado el 2026-12-03) |
| Social Blitz | Publicación que empiece por `#KiroweenHackathon26`, dentro del periodo. Añade el enlace. | Publicado: [X](https://x.com/perezpardojc/status/2128463126014095393), [LinkedIn](https://www.linkedin.com/feed/update/urn:li:share:7534229648726228992/). Comprueba que cada publicación **empiece** por el hashtag |
| Best Demo | Nota de presentación, dentro del 10 % mejor en total. | ninguno |
| Startup, Student, Ghost of Kiroween Past, Kiro Crew | Pruebas o campos adicionales. Decide si te aplican. | 4 dic |

## Pasos finales de la entrega

- [x] Comprobar que el repositorio es público y que GitHub muestra la licencia MIT en About (2026-12-02).
- [ ] Comprobar la URL de la app desde un móvil con datos.
- [ ] Poner las credenciales de demo del jurado solo en el campo de pruebas de Devpost.
- [ ] Escribir en inglés la descripción de las funciones implementadas, a partir de los borradores de `05-hackathon/` y de los resultados reales.
- [x] Subir el vídeo a YouTube como público, de menos de 3 minutos.
- [ ] Elegir Costume Contest, revisar todo en inglés y enviar antes del 4 dic 2026 a las 14:00 PST.
- [ ] Mantener la app en marcha hasta el 29 ene 2027 a las 13:00 PT.

## Consecuencias para el desarrollo

- Mantener `.kiro/` con commit y que crezca con specs, steering y hooks reales.
- Ofrecer cuentas de demo con datos sintéticos.
- No incluir logotipos de terceros, imágenes sin licencia, música con copyright ni las marcas de Kiro y AWS más allá de una referencia legítima.
- El README debe dar instrucciones que funcionen desde un clon limpio.
