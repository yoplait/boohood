# Releases (versiones, tags y changelog)

[English](RELEASING.md) · **Español**

BooHood sigue el mismo flujo que fareso/taxi.io: Conventional Commits, un archivo `VERSION`, tags `v*` y dos workflows que se disparan con cada tag. Los workflows son **Update Changelog** (`.github/workflows/changelog.yml`) y **GitHub Release** (`.github/workflows/github-release.yml`).

## Ramas y commits

1. Trabaja en una rama con el nombre del cambio: `feat/<tema>`, `fix/<tema>`, `docs/<tema>`, `chore/<tema>`.
2. Escribe cada commit con Conventional Commits: `tipo(ámbito opcional): descripción`.
   - **Tipos:** `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `chore`, `ci`, `build`, `revert`.
   - **Cambios incompatibles:** añade `!`, por ejemplo `feat(theme)!: rename theme ids`.
   - **Control:** el hook `guard-shell` de Kiro bloquea los commits cuyo asunto no siga el formato.
3. Abre una pull request a `main` con la plantilla. Haz merge cuando el **CI** esté en verde. Nada de push directo a `main`.

## Semver en BooHood

| Parte | Cuándo |
| --- | --- |
| **MAJOR** | Cambio incompatible: modelo de datos o migración incompatible, URL eliminadas, enlaces de invitación que dejan de funcionar |
| **MINOR** | Funcionalidad nueva: una pantalla, un tema o una opción de invitación, sin romper los datos existentes |
| **PATCH** | Correcciones, cambios de textos, dependencias, CI y documentación |

## Archivo `VERSION`

**Cuándo hacer release:** en cuanto llegue a `main` una funcionalidad visible, un arreglo de seguridad o una migración de base de datos. Sube la versión menor para funcionalidades y migraciones, y el parche para correcciones. Lección aprendida: `v0.2.0` agrupó seis funcionalidades porque no se etiquetó cada una.

`VERSION` guarda la **próxima** versión que se va a etiquetar. Después de publicar un tag, súbela para la siguiente release con `make bump PART=patch|minor|major`, que hace el commit `chore(release): bump version to X.Y.Z`.

## Crear una release

```bash
git switch main
git pull --ff-only
make check                 # lint, tipos y tests deben pasar
make release               # regenera CHANGELOG.md y crea el tag vX.Y.Z (solo en local)
git push origin main
git push origin vX.Y.Z     # dispara Update Changelog y GitHub Release
make bump PART=patch       # prepara la siguiente versión
```

`make release` no se ejecuta fuera de `main`, con cambios sin commit ni cuando el tag ya existe. Nunca hace push. El hook `guard-shell` de Kiro permite un push normal y pide confirmación ante cualquier push forzado.

**Sin `[skip ci]` en el commit local del changelog.** GitHub se salta todos los workflows de un push, también los de los tags, cuando el último commit del push contiene `[skip ci]`. Hasta la v0.3.1 el commit local del changelog lo llevaba, así que CI, Update Changelog y GitHub Release no se ejecutaron en v0.3.0 ni en v0.3.1, y esas releases se crearon a mano con las pruebas en su descripción. Solo el workflow Update Changelog, que hace push con `GITHUB_TOKEN`, puede usar `[skip ci]`.

## Qué pasa en GitHub

| Disparador | Workflow | Resultado |
| --- | --- | --- |
| Pull request o push a `main` | **CI** | Lint, tipos, tests unitarios, de integración y basados en propiedades, build, e2e en móvil, `npm audit` y gitleaks |
| Push del tag `v*` | **Update Changelog** | Regenera `CHANGELOG.md` en `main` y hace el commit `chore(changelog): … [skip ci]` si ha cambiado |
| Push del tag `v*` | **GitHub Release** | Crea la Release `BooHood vX.Y.Z`: un enlace fijo a `CHANGELOG.md` y las notas de GitHub, categorizadas según `.github/release.yml` |

## Despliegue

Vercel despliega producción desde `main` en cada merge y da una URL de preview a cada pull request (ver [docs/deploy-vercel.es.md](docs/deploy-vercel.es.md)). Esto difiere de taxi.io, que despliega en su propio servidor solo desde tags `v*`. Con Vercel, el tag marca y documenta una versión, y la vuelta atrás se hace promoviendo un despliegue anterior en Vercel.

## Changelog

- `CHANGELOG.md` se genera a partir de los asuntos de los commits con `src/scripts/generate_changelog.py` (`make changelog`). Nunca se edita a mano.
- Lista las releases (tags) y después una sección por día, agrupada en Features, Fixes, Documentation, etc. Se omiten los commits `chore(changelog):`.
- Está solo en inglés, porque se genera a partir de mensajes de commit en inglés.

## Alternativa manual

Si falla el workflow de GitHub Release, crea la release a mano:

```bash
gh release create vX.Y.Z --repo yoplait/boohood --generate-notes --title "BooHood vX.Y.Z"
```
