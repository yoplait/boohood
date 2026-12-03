# Press kit

[English](Press-Kit.md) · **Español**

## Ficha

| | |
| --- | --- |
| Nombre | BooHood |
| Eslogan | Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween. |
| Qué es | App de barrio privada pensada para el móvil: invitaciones QR, recetas compartidas, avisos de alérgenos personales |
| En producción | [boohood.app](https://boohood.app), gratis, sin instalar, en inglés y español |
| Evento | Kiroween 2026, categoría Costume Contest |
| Hecha con | Kiro (agente del IDE), con la spec primero, steering, hooks, MCP y tests basados en propiedades |
| Tecnología | Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL 17, Prisma 7, Zod; Vercel y Neon (Frankfurt) |
| Licencia | MIT, [github.com/yoplait/boohood](https://github.com/yoplait/boohood) |
| Última release | [v0.6.1](https://github.com/yoplait/boohood/releases) |
| Creador | Juan Carlos Perez ([@yoplait](https://github.com/yoplait)) |
| App complementaria | [BooHood Event Crew](https://github.com/yoplait/boohood-crew), una app nativa de Kiro Crew |

## Descripciones

**Diez palabras.** Recetas privadas del barrio con avisos de alérgenos sinceros, desde un QR.

**Una línea.** BooHood convierte una invitación QR en un recetario privado del barrio donde cada plato muestra un aviso de alérgenos personal.

**Corta (unas 50 palabras).** BooHood es una app pensada para el móvil para compartir comida con los vecinos. Un Pase Fantasma con QR lleva a las familias a un barrio privado, comparten recetas y su Escudo Mágico muestra uno de cuatro avisos en cada plato. Lo desconocido se muestra como desconocido, y la app nunca dice que un plato es apto sin más.

**Larga (unas 150 palabras).** Halloween es la única noche en que toda una calle comparte comida, y para las familias con alergias es la noche de más incertidumbre. BooHood es una app de barrio pensada para el móvil, hecha con Kiro para Kiroween 2026. Un vecino crea un barrio privado e imprime un Pase Fantasma, un código QR sobre un pergamino mágico. Las familias se unen desde el móvil, comparten recetas en El recetario de la bruja y tienen un Escudo Mágico privado que cubre los 14 alérgenos principales de la UE. Cada receta muestra Conflicto, Pregunta a quien cocina, Sin conflicto declarado o Escudo sin activar, siempre como texto más icono. Lo que quien cocina no ha confirmado sigue viéndose como desconocido. El guardián puede pasar el barrio a Navidad, Pascua u otras cinco temporadas sin tocar miembros, recetas ni avisos. La app funciona en inglés y español, cumple un contraste de 4,5:1 y botones de 44 px, y respeta la preferencia de reducir el movimiento.

## Nombres de las funciones

| Nombre | Qué es |
| --- | --- |
| Barrio | Un vecindario privado (inquilino) |
| Guardián | El administrador del barrio |
| Pase Fantasma | Una invitación QR revocable que caduca a los 14 días |
| El recetario de la bruja | Las recetas compartidas del barrio |
| Escudo Mágico | Las alergias, intolerancias y preferencias privadas de una familia |
| Motor de temas de temporada | Cambia el aspecto del barrio para ocho celebraciones sin cambiar los datos |

## Recursos

Todas las imágenes usan datos de demo ficticios (Pumpkin Valley).

| Recurso | Fichero |
| --- | --- |
| Logo (1024 px) | [03-design/logo/BooHood-1024.png](../03-design/logo/BooHood-1024.png) |
| Capturas de la app | [docs/screenshots/](../docs/screenshots/02-village-halloween.png): barrio, recetario, avisos, Pase Fantasma, Escudo Mágico, Navidad y Pascua |
| Avances de temporadas | [docs/screenshots/theme-halloween.png](../docs/screenshots/theme-halloween.png) y otros siete `theme-*.png` |
| Vídeo de demo (2:54) | [YouTube](https://youtu.be/dyiEdwDXEoA) · [05-hackathon/video/BooHood-demo.mp4](../05-hackathon/video/BooHood-demo.mp4) |
| Presentación | [PDF en inglés](../05-hackathon/presentation/BooHood-deck.en.pdf) · [PDF en español](../05-hackathon/presentation/BooHood-deck.es.pdf) (con su PPTX al lado) |
| Visión de producto | [01-product/Product-Vision.pdf](../01-product/Product-Vision.pdf) |
| Nota de prensa | [Press-Release.es.md](Press-Release.es.md) |

Pies de foto sugeridos:

- *Una invitación Pase Fantasma: los vecinos escanean el QR del pergamino para unirse al barrio.*
- *Escudo Mágico en una receta: «Conflicto: contiene Gluten», mostrado como texto y un icono.*
- *El mismo barrio como HollyHood: nuevo escenario, mismos miembros, recetas y avisos.*

## Aviso legal (citar palabra por palabra)

> BooHood no certifica la seguridad alimentaria. Comprueba los ingredientes y la contaminación cruzada con quien preparó la comida. Que no aparezca ningún aviso no significa que un plato sea seguro.

## Preguntas frecuentes

**¿BooHood me dice si puedo comer un plato?**
No. Compara lo que declaró quien cocina con tu Escudo Mágico y muestra uno de cuatro avisos. «Sin conflicto declarado» significa que nada coincide con lo declarado, no que el plato sea apto.

**¿Y si quien cocina no lo sabe?**
La receta muestra «Pregunta a quien cocina» y dice qué es desconocido: la lista de alérgenos, la posible contaminación cruzada o una preferencia sin marcar.

**¿Quién puede ver mis alergias?**
Solo tú. Tu Escudo Mágico es privado, y los avisos se calculan en el servidor para tu cuenta.

**¿Pueden ver nuestro barrio desconocidos?**
No. Los barrios son privados, y quien no es miembro recibe un 404.

**¿Usa IA?**
La app no tiene funciones de IA hoy. El asistente previsto, la Bruja IA, espera a tener credenciales autorizadas y una salida validada. La app en sí se construyó con Kiro, un agente de programación con IA.

**¿Es solo para Halloween?**
No. Halloween es el punto de partida. HollyHood y BunnyHood están completos, y otras cinco temporadas son avances.

**¿Cómo la prueban los jueces?**
Abre [boohood.app](https://boohood.app) y regístrate con cualquier email o con Google. Las credenciales de jueces solo están en el campo de pruebas de Devpost, nunca en textos públicos.

## Boilerplate

BooHood conecta vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween. Es una app de código abierto pensada para el móvil, de Juan Carlos Perez, hecha con Kiro para Kiroween 2026 y disponible en boohood.app.

## Contacto

GitHub [@yoplait](https://github.com/yoplait) · ideas y problemas en [boohood.app/feedback](https://boohood.app/feedback)
