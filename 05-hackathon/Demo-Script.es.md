# Guion del vídeo de demo (menos de 3 minutos)

[English](Demo-Script.md) · **Español**

Actualizado el 2026-12-02 para la v0.4.1. Graba solo funciones que estén en producción en https://boohood.faresoft.tech. La locución va en inglés porque las reglas exigen materiales en inglés.

## Antes de grabar

- **Dispositivos:** dos móviles, o un móvil y un navegador con vista de móvil. El móvil A es quien administra, con la sesión de `judge@demo.boohood.app`. El móvil B es un vecino nuevo en una ventana privada, sin sesión. Las reglas piden mostrar el proyecto funcionando en el dispositivo para el que se hizo.
- **Datos:** solo los datos sintéticos de la demo. No enseñes nunca la contraseña de la demo ni un correo real, y no dejes en pantalla un enlace de invitación real más de lo necesario. Crea un Pase Fantasma nuevo justo antes de grabar.
- **Sonido:** solo tu voz, o audio libre de derechos que puedas usar. Sin música con copyright ni logos de terceros.
- **Ajustes:** tema de Halloween activo, idioma del móvil en inglés, brillo alto y notificaciones desactivadas.
- **Duración:** apunta a 2:45. El jurado no tiene por qué ver más allá de 3:00.

## Guion

| Tiempo | Pantalla (móvil) | Locución (en inglés) |
| --- | --- | --- |
| 0:00–0:15 | Móvil B: portada con el barrio animado, murciélagos y luna | "Halloween is the one night a whole street shares food. For families with allergies, it is also a night of guesswork. This is BooHood." |
| 0:15–0:40 | Móvil A: Pumpkin Valley → Invite neighbors → Create a Ghost Pass. Aparece el pergamino con el QR | "A neighbor creates a private village and prints a Ghost Pass. Each pass is a QR code that expires after 14 days and can be revoked." |
| 0:40–1:05 | Móvil B: escanear o abrir el enlace → Create an account to join (o Continue with Google) → Join → banner de bienvenida | "My neighbor scans it, signs up with email or Google, and joins in seconds. No app to install, and tapping the pass twice still gives one membership." |
| 1:05–1:20 | Móvil B: My Magic Shield → marcar Gluten en Allergies → Save | "Each family sets up a private Magic Shield. Nobody else can see it." |
| 1:20–1:50 | Móvil B: lista de recetas con insignias → Monster cookies: "Curse detected · Conflict: contains Gluten". Volver → una receta con "Fog over the shield · Check with the cook" | "Every recipe is checked against my shield: a conflict in red, with an icon and a text, never color alone. Fog means the cook has not confirmed everything. BooHood never says a dish is safe, and every warning tells you to check with the cook." |
| 1:50–2:05 | Móvil B: tocar ES en la cabecera. La misma receta pasa a "Maldición detectada · Conflicto: contiene Gluten". Tocar EN | "It also speaks Spanish, following the phone's language. Same page, same QR, same warning level: a test makes sure a translation can never soften a warning." |
| 2:05–2:25 | Móvil A: Village season → HollyHood y después BunnyHood. El móvil B recarga: mismas recetas, mismos avisos, escenario nuevo | "Halloween is our starting point, not our limitation. One tap turns the village into Christmas or Easter. Members, recipes, shields and invitations do not change." |
| 2:25–2:45 | Grabación de pantalla de Kiro IDE: requisitos en `.kiro/specs`, un hook activándose, una ejecución de tests de fast-check y una página de release con sus pruebas | "We built it with Kiro: specs traced to tests, steering for the safety rules, hooks that guard secrets and run the tests on every safety-critical edit, MCP to read our CI, and property-based tests that caught a broken access check." |
| 2:45–2:55 | Móvil A: escena del barrio de Halloween y el enlace 💡 al buzón de sugerencias | "BooHood. Your neighborhood. Your magic. One platform, endless celebrations." |

## Después de grabar

- Súbelo a YouTube como **Público**, con el título "BooHood — Kiroween 2026 (Costume Contest)", y añade la URL a `Devpost-Submission.md` y `.es.md`.
- Comprueba el vídeo en un navegador sin sesión y confirma que dura menos de 3:00.
