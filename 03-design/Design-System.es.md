# Sistema de diseño de BooHood

[English](Design-System.md) · **Español**

Las referencias visuales están en esta carpeta: [Halloween/](Halloween/), [Christmas/](Christmas/), [Easter/](Easter/), [Other-Seasons/](Other-Seasons/) y [UI-Mockups/](UI-Mockups/). Son ilustraciones originales de concepto (ver [PROVENANCE.es.md](../PROVENANCE.es.md)) y sirven de inspiración. La app no incluye estos PNG: recrea las escenas con su propio SVG y CSS.

## Principios

1. Cada elemento terrorífico tiene una función. El pergamino es una invitación, la página del grimorio es una receta, el escudo es el estado de alérgenos, el caldero burbujeante indica que algo está cargando y la aldea es la comunidad.
2. El texto lleva el significado. Los iconos y el color lo refuerzan. Los avisos se entienden en escala de grises y sin movimiento.
3. La interfaz se diseña primero para el móvil. Las zonas táctiles miden al menos 44 px y la navegación inferior queda al alcance del pulgar.
4. El resultado no debe parecer un panel de control genérico con colores de Halloween.

## Pantallas de referencia

- **Inicio** ([UI-Mockups/02_maqueta_interfaz.png](UI-Mockups/02_maqueta_interfaz.png)): título, lema "Your neighborhood. Your magic.", aldea, tres tarjetas de datos, la lista "Tonight's magical menu" y la navegación inferior.
- **Magic Shield** ([UI-Mockups/03_simulador_alergenos.png](UI-Mockups/03_simulador_alergenos.png)): selectores de alérgenos, lista de recetas con "Conflict" o "No declared conflict" y el panel de descargo.
- **Aldea** ([Halloween/01_vecindario_halloween.png](Halloween/01_vecindario_halloween.png)): cielo nocturno con luna pálida y estrellas, cinco casas con ventanas encendidas y una calabaza en cada puerta. Está recreada en `src/components/VillageScene.tsx`.

## Tokens (`src/theme/tokens.css`)

| Token | Valor en Halloween | Uso |
| --- | --- | --- |
| `--bh-night` | `#0d0b1a` | Fondo de página |
| `--bh-sky` | `#34235a` | Cielo de la aldea, paneles elevados |
| `--bh-surface` | `#261c3d` | Tarjetas |
| `--bh-surface-2` | `#3a2b58` | Estados seleccionado y hover |
| `--bh-ink` | `#f5f0ff` | Texto principal (contraste superior a 15:1 sobre el fondo) |
| `--bh-muted` | `#c9b8f0` | Texto secundario (superior a 9:1) |
| `--bh-accent` | `#ffab52` | Acciones principales y titulares (superior a 9:1) |
| `--bh-magic` | `#8ee6b0` | Estados positivos y "no declared conflict" |
| `--bh-danger` | `#ff8a7a` | Estados de conflicto |
| `--bh-caution` | `#ffd66b` | Estados desconocidos y de contaminación cruzada |
| `--bh-moon` | `#f8ddaa` | Luna, brillos del pergamino |

Los temas estacionales sobrescriben estas mismas variables con `[data-theme="…"]`. Los temas disponibles son `halloween`, `christmas`, `easter`, `summer`, `valentine`, `carnival`, `harvest` y `birthday`. Ningún tema sobrescribe `--bh-danger`, `--bh-caution` ni `--bh-magic`, así que los avisos se ven igual en todos.

## Tipografía

- Los titulares usan **Creepster** (Google Fonts, OFL), solo a partir de 28 px y para textos destacados.
- El cuerpo y la interfaz usan **Lato** (Google Fonts, OFL). Coincide con las maquetas y se lee bien en tamaños pequeños.

## Componentes

| Componente | Metáfora | Notas |
| --- | --- | --- |
| `VillageScene` | Aldea encantada | SVG en línea con colores por tema. Las estrellas titilan y las ventanas parpadean. Queda estática con movimiento reducido. |
| Pergamino de invitación | Ghost Pass | Tarjeta de pergamino con el QR y un botón para copiar el enlace. |
| Página del grimorio | Receta | Página con lomo encuadernado, ingredientes y pasos. |
| `MagicShield` | Estado de alérgenos | Una variante por nivel: protección, niebla, maldición y sin perfil. Cada una tiene icono, título, una explicación clara y el descargo. |
| `Cauldron` | Carga | SVG burbujeante con el texto "Brewing…". |
| `BottomNav` | Navegación de la aldea | Elementos con etiqueta: Village, Recipes, Profile. Map y AI Witch se ocultan hasta que existan. |

## Metáforas por estación

El tema solo cambia la presentación. Los nombres distintos de BooHood son provisionales y no se han comprobado como marcas.

| Función | Halloween (BooHood) | Navidad (HollyHood) | Pascua (BunnyHood) | Verano (FiestaHood) |
| --- | --- | --- | --- | --- |
| Comunidad | Aldea encantada | Aldea nevada con luces cálidas | Jardín primaveral pastel | Fiesta en la calle |
| Invitación QR | Pergamino mágico | Postal festiva | Huevo decorado | Entrada con farolillo |
| Recetario | Grimorio | Libro de recetas navideñas | Cesta de recetas | Libro del banquete callejero |
| Asistente (P1) | Bruja amable | Elfo de cocina | Conejito de cocina | Chef de fiesta |
| Puntos (P2) | Calabazas | Estrellas | Huevos | — |
| Movimiento ambiental | Fantasmas, murciélagos | Copos de nieve | Mariposas | Luciérnagas |
| Concurso (P2) | Mejor disfraz | Mejor decoración | Búsqueda de huevos | — |

Temas en vista previa, basados en [Other-Seasons/](Other-Seasons/): LoveHood (corazones), CarnivalHood (máscaras), HarvestHood (mercado de otoño) y PartyHood (globos). Tienen paleta, escena y textos propios, pero se marcan como vista previa.

## Movimiento

- Solo se usan keyframes de CSS. El MVP no necesita ninguna librería de animación.
- Efectos: titileo de estrellas (4–7 s), parpadeo de ventanas, fantasma flotante, vuelo de murciélagos, partículas por estación, burbujas del caldero y una transición de paso de página.
- Con `@media (prefers-reduced-motion: reduce)`, todas las animaciones se detienen y las transiciones bajan a 0 ms.
