# Guion del vídeo de demo (menos de 3 minutos)

[English](Demo-Script.md) · **Español**

Actualizado el 2026-12-03 para la v0.6.0. El vídeo publicado es `05-hackathon/video/BooHood-demo.mp4` (2:54, 1920×1080). Lo genera `src/scripts/video/run.sh` a partir de `src/scripts/video/scenes.json`: uso real de la app grabado con Playwright en un Pixel 7 contra un servidor local con datos sintéticos, la voz de macOS Moira (Enhanced) y música original generada que baja bajo la voz. La locución va en inglés porque las reglas exigen materiales en inglés.

## Escenas

| # | Pantalla | Locución (en inglés) |
| --- | --- | --- |
| 1 | Diapositiva de portada | "Halloween is the one night a whole street shares food. For families with allergies, it is also a night of guesswork. This is BooHood." |
| 2 | ✓ Sarah (administra) → Invite neighbors → Create a Ghost Pass; el pergamino con el QR y `https://boohood.app/join/…` | "Sarah runs Pumpkin Valley. She creates a Ghost Pass: a QR code on a magic scroll, for a door, a poster, or a group chat. It expires after fourteen days." |
| 3 | ✓ Tom abre el pase, crea una cuenta y se une; banner de bienvenida | "Her new neighbour, Tom, opens the pass on his phone. No app to install. He creates an account, and joins the village in seconds." |
| 4 | ✕ Tom vuelve a abrir el mismo pase: "already a member" | "If Tom opens the same pass again, nothing is duplicated. BooHood knows he is already a member." |
| 5 | ✓ Perfil → Allergies: Gluten → Save | "Now Tom sets up his Magic Shield. His daughter is allergic to gluten. This profile is private. No neighbour can ever see it." |
| 6 | ✓ Monster cookies: "Curse detected · Conflict: contains Gluten" | "Every recipe is checked against his shield. Monster cookies contain gluten, so the shield shows a conflict, in words and with an icon, never with colour alone." |
| 7 | ✕ Chocolate pumpkins: "Fog over the shield · Check with the cook"; el descargo | "Here, the cook has not confirmed the allergens. BooHood does not guess. It tells Tom to check with the cook. And it never, ever, says a dish is safe." |
| 8 | ✓ Tocar ES: la misma receta en castellano, mismo aviso; vuelta a EN | "Tom's grandmother speaks Spanish. One tap, and the same page is in Spanish, with exactly the same warning." |
| 9 | ✓ Sarah cambia la temporada a HollyHood (Navidad) | "Halloween is only the start. Sarah switches the village to Christmas. New scenery and new words, but the same members, recipes, and shields." |
| 10 | ✕ Tom no tiene selector de temporada; un pase falso se rechaza; sin sesión, el barrio es privado | "Some things are not allowed. Only the keeper can change the season. A fake pass is rejected, with a clear message. And once you sign out, the village stays private." |
| 11 | Kiro · Specs: `.kiro/specs/boohood-mvp/requirements.md` en GitHub (requisito 7.5) | "We built BooHood with Kiro. Every feature started as a spec. Requirements like: never label food as safe, in every language." |
| 12 | Kiro · Steering: la carpeta `.kiro/steering` | "Four steering files keep those rules in every session: check access on the server, and use only synthetic data." |
| 13 | Kiro · Hooks: salida real de `guard-shell` bloqueando un commit directo en `main`, un `.env` y un mensaje sin formato | "Agent hooks check every command before Kiro runs it. Here, one stops a direct commit to main, a secrets file, and a commit message that breaks our convention." |
| 14 | Kiro · MCP: run 22 del CI de GitHub Actions, `verify` y `security` en verde | "Through MCP, Kiro reads our GitHub pipeline. It found a vulnerable dependency in a failing job, and checks every run before a release." |
| 15 | Kiro · Tests basados en propiedades: la ejecución de fast-check ("never says 'safe'") | "And property based tests check the safety rules with thousands of random cases. They caught a broken access check before it shipped." |
| 16 | Diapositiva de cierre con boohood.app y su QR | "BooHood. Your neighbourhood. Your magic. Try it at boohood dot app." |

## Regenerarlo

```bash
cd src
sh scripts/video/kiro-capture.sh       # salidas reales del hook y de los tests
node scripts/video/kiro-shots.mjs      # capturas del spec, steering, CI y terminal
sh scripts/video/run.sh                # locución, grabación local, música y mezcla final
```

## Publicación

- Sube `BooHood-demo.mp4` a YouTube como **Público**, con el título "BooHood — Kiroween 2026 (Costume Contest)". Comprueba el enlace en una ventana sin sesión.
- Genera o sube subtítulos en inglés; el texto de la locución está en `src/scripts/video/scenes.json`.
- Añade la URL a `Devpost-Submission.md` y `.es.md`.
- Sin música con copyright ni logos de terceros: la música la genera `src/scripts/video/music.py`.
