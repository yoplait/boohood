# Marketing

[English](README.md) · **Español**

Todo lo necesario para hablar de BooHood: posicionamiento, mensajes, nota de prensa, press kit, registro del lanzamiento y textos listos para publicar. Cada cifra sale de la app en producción, del repositorio o de [docs/progress.es.md](../docs/progress.es.md). Todos los datos de demo son ficticios.

| Documento | Para qué sirve |
| --- | --- |
| [Press-Release.es.md](Press-Release.es.md) | Anunciar BooHood a medios, blogs y comunidades |
| [Press-Kit.es.md](Press-Kit.es.md) | Ficha, descripciones en cuatro longitudes, recursos, preguntas frecuentes, boilerplate |
| [Launch-Plan.es.md](Launch-Plan.es.md) | Qué está publicado, qué falta antes del plazo, qué medir |
| [Social-Posts.es.md](Social-Posts.es.md) | Posts publicados y textos listos para los siguientes |

## Posicionamiento

**Para** vecinos que comparten comida en Halloween y otras celebraciones, y para familias que conviven con alergias alimentarias, **BooHood es** una app de barrio privada en el móvil **que** convierte una invitación QR en recetas compartidas con un aviso de alérgenos personal en cada plato. **A diferencia de** un grupo de chat o una web de recetas, cada aviso se calcula a partir de lo que declaró quien cocina y del Escudo Mágico de la familia, muestra lo que nadie ha confirmado todavía y nunca dice que un plato es apto sin más.

## Eslogan

Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween.

Línea de campaña: **Halloween es nuestro punto de partida, no nuestro límite. Una plataforma. Celebraciones sin fin.**

## Mensajes clave

1. **De un QR en la puerta a un aviso personal en menos de un minuto.** Escanea el Pase Fantasma, únete y abre una receta. Sin instalar nada.
2. **Sinceros con los alérgenos.** Cuatro estados, siempre texto más icono: Conflicto, Pregunta a quien cocina, Sin conflicto declarado, Escudo sin activar. Lo desconocido se muestra como desconocido.
3. **Privado por defecto.** Cada barrio es un inquilino aparte. Quien no es miembro recibe un 404, y los tokens de invitación solo se guardan como resumen SHA-256.
4. **Todas las temporadas.** BooHood, HollyHood y BunnyHood están completos; FiestaHood, LoveHood, CarnivalHood, HarvestHood y PartyHood son avances. Los datos no cambian cuando cambia la temporada.
5. **Hecho con Kiro, con la spec primero.** Requisitos, diseño y tareas en `.kiro/specs`, steering, hooks de agente, MCP y tests basados en propiedades.

## Pruebas

| Afirmación | Evidencia |
| --- | --- |
| En producción con dominio propio | [boohood.app](https://boohood.app) |
| Cuatro estados de aviso en dos idiomas | Un test de propiedades comprueba que los avisos traducidos mantienen su nivel |
| Aislamiento entre barrios | Test de propiedades sobre cada operación; al romper a propósito la comprobación de miembro, falló |
| Invitaciones idempotentes | El canje es un único insert atómico; un hook destapó un fallo con uniones simultáneas y llevó a la corrección |
| Accesibilidad | Botones de 44 px, contraste 4,5:1 en los ocho temas (con test), las animaciones se paran con `prefers-reduced-motion` |
| Releases con evidencias | [GitHub Releases](https://github.com/yoplait/boohood/releases), la última v0.6.1 |

## Palabras que usamos y que evitamos

| Usar | Evitar |
| --- | --- |
| aviso de alérgenos, alérgenos declarados, sin conflicto declarado, pregunta a quien cocina | seguro, sin alérgenos, certificado, garantizado, sin riesgo |
| información dietética | consejo médico, diagnóstico |
| barrio, vecinos, guardián (admin), Pase Fantasma, Escudo Mágico | nombres reales, direcciones o datos de salud de nadie |
| datos de demo ficticios | "familias reales", "usuarios reales" en material de demo |

La única frase que puede contener "seguro" es el aviso legal de la app, citado palabra por palabra:

> BooHood no certifica la seguridad alimentaria. Comprueba los ingredientes y la contaminación cruzada con quien preparó la comida. Que no aparezca ningún aviso no significa que un plato sea seguro.

`make test-docs` comprueba cada post citado y cada línea de texto de esta carpeta contra esta lista.

## Reglas para cada post

- Reglas de Kiroween: los posts para el premio Social Blitz empiezan por `#KiroweenHackathon26`.
- Menciona a `@kirodotdev` en X y enlaza la app o el repositorio.
- Usa el barrio de demo Pumpkin Valley y vecinos ficticios en imágenes y vídeos.
- Nunca publiques credenciales de jueces, enlaces de invitación ni tokens. En las capturas, usa un Pase Fantasma revocado o de demo.

## Tono

Cercano, de barrio y un poco terrorífico. Frases cortas. Deja que las palabras de Halloween expliquen lo que hace cada función: el escudo protege, el pergamino es una invitación, la niebla significa "todavía sin confirmar".
