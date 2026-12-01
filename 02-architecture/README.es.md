# Arquitectura

[English](README.md) · **Español**

La arquitectura tal y como está construida, con las decisiones que hay detrás, está en la spec de Kiro: [.kiro/specs/boohood-mvp/design.md](../.kiro/specs/boohood-mvp/design.md). Esa spec también explica qué partes de la propuesta original se simplificaron o se aplazaron.

Esta carpeta conserva el material de la propuesta original:

| Archivo | Contenido |
| --- | --- |
| [Seasonal-Theme-Engine.pdf](Seasonal-Theme-Engine.pdf) | "Una plataforma, infinitas fiestas". Colección de temas, arquitectura de referencia y plan de implementación |
| [04_arquitectura.png](04_arquitectura.png) | Diagrama por capas: cliente, Next.js, API, PostgreSQL, almacenamiento, IA y Kiro |
| [arquitectura_estacional.svg](arquitectura_estacional.svg) / [.png](arquitectura_estacional.png) | Diagrama del motor de temas estacionales (SVG editable) |
| [themes.example.json](themes.example.json) | Configuración de temas de ejemplo, no es un esquema de producción |

## Resumen de lo construido

- **Un único despliegue:** Next.js 16 (App Router y Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17 con Prisma 7 y Zod. Sin microservicios ni Kubernetes.
- **Organización por funcionalidades:** `src/features/` agrupa auth, neighborhoods, invitations, recipes y allergens. Los servicios solo se ejecutan en el servidor.
- **Aislamiento entre comunidades:** toda consulta pasa por `requireMembership` y filtra por barrio en la misma consulta.
- **Motor de temas:** `src/theme/themes.ts` es el registro de los 8 temas y `src/theme/tokens.css` guarda los tokens CSS. El dominio solo guarda el identificador del tema.
- **Aplazado:** almacenamiento de fotos e IA (Bedrock), porque no hay credenciales autorizadas y la IA no se va a simular.
