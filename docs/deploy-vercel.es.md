# Desplegar BooHood en Vercel y Neon

[English](deploy-vercel.md) · **Español**

BooHood corre en **Vercel (plan Hobby)** con **Neon PostgreSQL (plan Free)**, los dos sin coste. El plan gratuito de Neon no caduca, así que la app sigue en línea hasta el fin de la evaluación, el 29 ene 2027. El plan Hobby es para uso personal y no comercial. Una demo de hackathon encaja; un BooHood comercial necesitaría Vercel Pro.

**Despliegue en marcha (hecho el 2026-12-01 con los pasos de abajo):**

| Elemento | Valor |
| --- | --- |
| URL pública | <https://boohood.faresoft.tech> |
| Health check | `GET /api/health` devuelve `{"status":"ok","db":"ok"}` |
| Proyecto de Vercel | `faresoft/boohood`, Root Directory `src`, conectado a GitHub `yoplait/boohood` (rama de producción `main`) |
| Región de las funciones | `fra1` (Fráncfort), fijada en `src/vercel.json` |
| Base de datos | Neon `boohood-db`, plan `free_v3`, región `fra1`, conectada a Production y Preview |
| DNS | `CNAME boohood → b5950c9cdf4a8fe4.vercel-dns-017.com.` (TTL 300), gestionado en el Terraform de fareso/infra (`dns-faresoft`) |
| HTTPS | Certificado de Let's Encrypt emitido por Vercel, válido hasta el 1 mar 2027 |

El resto de la guía explica cómo reproducirlo desde cero con la CLI de Vercel.

## 0. Requisitos

- El código está en `main` en GitHub.
- La CLI de Vercel está instalada. Usa la **versión 65.16.0**: la versión 68 trae un binario nativo que falló en este Mac con `Unknown system error -88`.

  ```bash
  npm i -g vercel@65.16.0
  vercel login           # abre el navegador; lo apruebas una vez
  vercel teams ls        # el equipo es "faresoft"
  ```

## 1. Crear el proyecto (Root Directory `src`)

`vercel link` no permite fijar el Root Directory, así que el proyecto se crea con la API de Vercel usando el token de la CLI. Después se enlaza la copia local:

```bash
TOKEN=$(python3 -c "import json;print(json.load(open('$HOME/Library/Application Support/com.vercel.cli/auth.json'))['token'])")
curl -s -X POST "https://api.vercel.com/v11/projects?slug=faresoft" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"boohood","framework":"nextjs","rootDirectory":"src","gitRepository":{"type":"github","repo":"yoplait/boohood"}}'

vercel link --yes --project boohood --scope faresoft
```

- **Conexión con Git:** el proyecto queda enlazado a GitHub, así que cada push a `main` despliega en producción y cada pull request recibe una preview.
- **Versión de Node.js:** se toma de `"engines": {"node": "24.x"}` en `src/package.json`. La API no acepta el campo `nodeVersion`.
- **Archivos ignorados:** `vercel link` crea `.vercel/` y `.env.local`. Git ignora los dos.

## 2. Crear la base de datos Neon

```bash
vercel integration add neon --name boohood-db --billing-plan free_v3 \
  --meta region=fra1 --meta auth=false -e production -e preview --no-env-pull --scope faresoft
```

La CLI pide aceptar el anexo del Marketplace de Vercel y los términos y la política de privacidad de Neon. Este paso lo tiene que hacer una persona. Neon añade después estas variables al proyecto:

- `DATABASE_URL`: conexión con pooling. La usa la app.
- `DATABASE_URL_UNPOOLED`: conexión directa. La usan las migraciones.
- Variables auxiliares `PG*` y `POSTGRES_*`.

## 3. Variables de producción y secretos locales

```bash
printf "https://boohood.faresoft.tech" | vercel env add APP_URL production --scope faresoft
printf "https://boohood.faresoft.tech" | vercel env add APP_URL preview --scope faresoft

vercel env pull src/.env.production --environment production --yes --scope faresoft
```

Git ignora `src/.env.production` y `.vercelignore` lo excluye de la subida. Añade la contraseña de demo en ese archivo, en local. No es una variable de Vercel.

```bash
printf 'DEMO_PASSWORD="%s"\n' "$(openssl rand -base64 18 | tr -d '/+=')" >> src/.env.production
```

## 4. Migrar y cargar datos

```bash
make prod-migrate      # usa DATABASE_URL_UNPOOLED; aplica todas las migraciones
make prod-seed         # pide confirmación; carga los datos de demo sintéticos
```

`make prod-seed` solo reemplaza las cuentas que terminan en `@demo.boohood.app` e imprime un enlace de invitación nuevo.

## 5. Desplegar

```bash
vercel deploy --prod --yes --scope faresoft
```

La CLI sube la raíz del repositorio, unos 850 KB, y construye en `src/`. `.vercelignore` deja fuera de la subida los secretos, `node_modules`, la salida del build y las carpetas de planificación. Después de este primer despliegue, los push a `main` despliegan solos.

## 6. Dominio propio y DNS

```bash
vercel domains add boohood.faresoft.tech boohood --scope faresoft
```

Vercel responde con el registro DNS que hay que crear:

| Tipo | Nombre | Valor | TTL |
| --- | --- | --- | --- |
| CNAME | `boohood` | `b5950c9cdf4a8fe4.vercel-dns-017.com.` | 300 |

`cname.vercel-dns.com.` también funciona, pero el valor propio del proyecto va primero. La zona `faresoft.tech` está en el repositorio aparte de Terraform de fareso/infra (`dns-faresoft`), que publica el registro en Namecheap. No hace falta registro TXT. Vercel muestra `verified: true` y, cuando el CNAME resuelve, `misconfigured: false`. Después emite el certificado HTTPS por su cuenta.

El destino del CNAME no es una web. Abrir `https://b5950c9cdf4a8fe4.vercel-dns-017.com/` devuelve `404 DEPLOYMENT_NOT_FOUND`, y es lo esperado.

## 7. Comprobar

```bash
make prod-check DEPLOY_URL=https://boohood.faresoft.tech
```

Salida esperada:

```text
{"status":"ok","db":"ok"}
Landing: 200
Unknown pass page: ok
```

Si tu máquina sigue diciendo "Could not resolve host", tiene en caché la respuesta negativa antigua del DNS. Compruébalo con un resolvedor público:

```bash
dig +short boohood.faresoft.tech @8.8.8.8
curl -s --resolve boohood.faresoft.tech:443:$(dig +short b5950c9cdf4a8fe4.vercel-dns-017.com @8.8.8.8 | tail -1) https://boohood.faresoft.tech/api/health
```

En macOS, `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` limpia la caché.

Las URL de despliegue como `boohood-xxxx-faresoft.vercel.app` muestran "Protected by Vercel Authentication". Es la protección por defecto de Vercel. El dominio propio es público, y es la URL que se da al jurado.

## Acceso para el jurado

- Pon `judge@demo.boohood.app` y el `DEMO_PASSWORD` de producción **solo** en el campo de pruebas de Devpost. Nunca en el repositorio ni en el vídeo.
- Mantén el proyecto de Vercel y la base de datos de Neon hasta el **29 ene 2027, 13:00 PT**.
- Neon suspende la base de datos tras 5 minutos sin tráfico. La primera petición después tarda menos de un segundo más.

## Actualizaciones y vuelta atrás

- **Cambios de código:** cada push a `main` despliega solo, y las pull requests reciben URL de preview.
- **Vuelta atrás:** abre **Deployments**, elige el último bueno y pulsa **⋯** y **Promote to Production**. Es inmediato.
- **Migraciones nuevas:** ejecuta `make prod-migrate` **antes** de subir el código que las necesita.

## Problemas frecuentes

| Síntoma | Causa probable y solución |
| --- | --- |
| `vercel` falla con "Unknown system error -88" | Instala la CLI en JavaScript: `npm i -g vercel@65.16.0` |
| `vercel integration add` se para tras el texto de los términos | Está esperando la respuesta a "Accept all of the documents?". Ejecútalo en una terminal interactiva |
| El build falla con "No Next.js version detected" | Root Directory no es `src`. Corrígelo en **Settings**, luego **General** |
| `/api/health` devuelve 503 `db: unreachable` | Falta `DATABASE_URL` en el entorno o la base de datos no está migrada |
| Los enlaces de invitación apuntan a otro host | `APP_URL` es incorrecta. Actualízala y vuelve a desplegar |
| El dominio muestra "Invalid Configuration" | El CNAME aún no está publicado. Compruébalo con `dig +short boohood.faresoft.tech CNAME @8.8.8.8` |
