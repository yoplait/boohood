# Alcance del producto BooHood

[English](MVP-Scope.md) · **Español**

Candidatura al Costume Contest. Conectando vecinos con recetas terroríficas, conciencia sobre alergias y la magia de Halloween. Visión a largo plazo: una plataforma, infinitas celebraciones.

Concepto original: [Product-Vision.pdf](Product-Vision.pdf). Requisitos comprobables: [.kiro/specs/boohood-mvp/requirements.md](../.kiro/specs/boohood-mvp/requirements.md).

## Concepto

"Trick or Treat Together". Un vecino crea una comunidad privada para su calle, su colegio o su pueblo. La app genera un código QR que se comparte en un grupo de chat, se imprime en carteles o se pega en las puertas. Los vecinos se unen desde el móvil sin instalar nada, publican recetas y dulces, e indican las restricciones alimentarias de su familia.

Recorrido: crear la comunidad, escanear el QR, compartir y descubrir, personalizar.

## Seis experiencias

| Nombre | Función | Prioridad |
| --- | --- | --- |
| Ghost Pass | Invitaciones QR | P0 |
| The Witch's Cookbook | Recetario comunitario con ingredientes, pasos y raciones | P0 |
| Magic Shield | Avisos de alérgenos e intolerancias | P0 |
| Haunted Map | Casas participantes y horarios, con ubicación voluntaria y privada | P1 |
| The AI Witch | Ideas de recetas y sustituciones que requieren verificación humana | P1 |
| Pumpkin Awards | Concursos, votaciones y recompensas | P2 |

## Prioridades

- **P0:** autenticación, comunidades privadas con aislamiento entre ellas, invitaciones QR que caducan, recetas con ingredientes y alérgenos declarados, preferencias alimentarias personales, avisos deterministas de conflicto y de información desconocida, interfaz de Halloween pensada para el móvil, demo con datos cargados, tests críticos y despliegue ejecutable.
- **P1:** QR por plato, AI Witch con sugerencias validadas, temas de Navidad y Pascua, perfiles familiares, mapa voluntario del barrio y fotos de recetas.
- **P2:** votaciones, gamificación, el resto de temas estacionales, notificaciones y marca blanca.

El P0 va siempre por delante de los temas secundarios.

## Comportamiento del Magic Shield (según la maqueta del simulador)

- El usuario marca sus alergias e intolerancias. El producto cubre los 14 alérgenos principales de la UE.
- Cada receta lista sus alérgenos declarados y muestra "Conflict" o "No declared conflict".
- La app muestra siempre este aviso: no certifica la seguridad alimentaria, los ingredientes y la contaminación cruzada deben verificarse con quien prepara la comida, y que no haya avisos no garantiza que un plato sea seguro.
- Un conflicto nunca se indica solo con color. Se usa texto y un icono.
- Los datos de salud de la familia nunca se muestran en público.

## Aceptación

Un usuario nuevo se une con un QR, publica una receta, ve un conflicto declarado y una información desconocida, y el administrador cambia el tema sin perder datos. Las comunidades ajenas no pueden acceder a registros privados.

## Idioma

Las reglas exigen materiales de entrega en inglés, así que el inglés es el idioma por defecto de la interfaz y la demo lo usa. Desde la v0.3.0 la interfaz también está en castellano: BooHood sigue el idioma del móvil, y un selector EN · ES guarda la elección en una cookie. Las URL y las invitaciones QR no cambian con el idioma. Los avisos de alérgenos se reconstruyen a partir de los códigos del motor, así que una traducción no puede cambiar el nivel de un aviso. Los mensajes de validación del servidor y las páginas legales siguen en inglés. La documentación está en inglés y en castellano.
