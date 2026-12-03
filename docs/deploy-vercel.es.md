# Desplegar BooHood en Vercel y Neon

[English](deploy-vercel.md) · **Español**

BooHood corre en **Vercel (plan Hobby)** con **Neon PostgreSQL (plan Free)**, los dos sin coste. El plan gratuito de Neon no caduca, así que la app sigue en línea hasta el fin de la evaluación, el 29 ene 2027. El plan Hobby es para uso personal y no comercial. Una demo de hackathon encaja; un BooHood comercial necesitaría Vercel Pro.

**Despliegue en marcha (hecho el 2026-12-01 con los pasos de abajo):**

| Elemento | Valor |
| --- | --- |
| URL pública | <https://boohood.app> |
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
printf "https://boohood.app" | vercel env add APP_URL production --scope faresoft
printf "https://boohood.app" | vercel env add APP_URL preview --scope faresoft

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
vercel domains add boohood.app boohood --scope faresoft
```

```bash
vercel domains add www.boohood.app boohood --scope faresoft   # después, en Settings → Domains, haz que redirija (308) a boohood.app
```

El dominio está registrado en Namecheap y su DNS se gestiona desde el repositorio de Terraform fareso/infra. Vercel pide estos registros:

| Tipo | Host | Valor | TTL |
| --- | --- | --- | --- |
| A | `@` | `216.198.79.1` | 300 |
| A | `@` | `64.29.17.1` | 300 |
| CNAME | `www` | `b5950c9cdf4a8fe4.vercel-dns-017.com.` | 300 |

Elimina los registros de aparcamiento de Namecheap (`@` A `192.64.119.245` y `www` CNAME `parkingpage.namecheap.com.`). Vercel no necesita registro TXT. Vercel muestra `verified: true` y, cuando los registros resuelven, `misconfigured: false`. Después emite el certificado HTTPS por su cuenta. `.app` está en la lista de precarga HSTS, así que los navegadores solo lo abren por HTTPS.

**Dominio anterior.** `boohood.faresoft.tech` (CNAME en la zona `dns-faresoft`) sigue en el proyecto y sirve la misma app, para que las invitaciones QR impresas antes del cambio sigan funcionando. Mantenlo hasta el 29 ene 2027. La zona de `boohood.app` es `terraform/dns-boohood` en fareso/infra (`./tf.sh dns-boohood apply`).

El destino del CNAME no es una web. Abrir `https://b5950c9cdf4a8fe4.vercel-dns-017.com/` devuelve `404 DEPLOYMENT_NOT_FOUND`, y es lo esperado.

## 7. Comprobar

```bash
make prod-check DEPLOY_URL=https://boohood.app
```

Salida esperada:

```text
{"status":"ok","db":"ok"}
Landing: 200
Unknown pass page: ok
```

Si tu máquina sigue diciendo "Could not resolve host", tiene en caché la respuesta negativa antigua del DNS. Compruébalo con un resolvedor público:

```bash
dig +short boohood.app @8.8.8.8
curl -s --resolve boohood.app:443:$(dig +short b5950c9cdf4a8fe4.vercel-dns-017.com @8.8.8.8 | tail -1) https://boohood.app/api/health
```

En macOS, `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` limpia la caché.

Las URL de despliegue como `boohood-xxxx-faresoft.vercel.app` muestran "Protected by Vercel Authentication". Es la protección por defecto de Vercel. El dominio propio es público, y es la URL que se da al jurado.

## 8. Login con Google (opcional)

El botón "Continue with Google" solo aparece cuando están definidas `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. El login con email y contraseña sigue funcionando sin ellas, y es el que usan el jurado y los tests e2e.

1. **Proyecto de Google Cloud:** créalo en <https://console.cloud.google.com/projectcreate>, con el nombre `boohood`.
2. **Marca** (<https://console.cloud.google.com/auth/branding>):
   - Nombre de la app: `BooHood`, con tu email de asistencia y de contacto del desarrollador.
   - Página principal `https://boohood.app`, política de privacidad `https://boohood.app/privacy`, condiciones `https://boohood.app/terms`.
   - Dominio autorizado `boohood.app`.
   - Logo: `03-design/logo/BooHood.png` (120×120). Subir un logo hace que Google revise la marca.
3. **Acceso a los datos:** solo los permisos no sensibles `openid`, `.../auth/userinfo.email` y `.../auth/userinfo.profile`.
4. **Público:** Externo. Pulsa **Publicar app** para pasar de Prueba a En producción.
5. **Propiedad del dominio:** la verificación de la marca exige que el dominio de la página principal esté verificado en Search Console (<https://search.google.com/search-console>). La app ya sirve la etiqueta HTML `google-site-verification` desde `src/app/layout.tsx`. Añade la propiedad de prefijo de URL `https://boohood.app` y pulsa **Verificar**. Tras un intento fallido, Google pide esperar 24 horas antes de repetir la verificación de la marca.
6. **Cliente:** crea uno de tipo **Aplicación web** en <https://console.cloud.google.com/auth/clients>.
   - Orígenes autorizados de JavaScript: `https://boohood.app` y `http://localhost:3000`.
   - URI de redireccionamiento autorizados: `https://boohood.app/api/auth/google/callback` y `http://localhost:3000/api/auth/google/callback`.
7. **Guarda las credenciales en Vercel.** No las pegues en chats ni las subas al repositorio.

   ```bash
   vercel env add GOOGLE_CLIENT_ID production --scope faresoft      # tipo: Config (el client id es público)
   vercel env add GOOGLE_CLIENT_SECRET production --scope faresoft  # tipo: Secret
   ```

   Para probar en local, pon esas dos líneas en `src/.env`.
8. Ejecuta `make prod-migrate`, que crea la tabla `Account`, antes de desplegar el código que la necesita.

Comprueba que `/api/auth/google` responde `307` hacia `accounts.google.com`.

## 9. Web Analytics

BooHood usa Vercel Web Analytics, que no pone cookies. `src/components/SiteAnalytics.tsx` sustituye `/join/<token>` por `/join/[token]` antes de enviar cada visita, así que los tokens de invitación nunca llegan a los datos de analítica.

1. En el proyecto de Vercel, abre **Analytics** y elige **Enable**.
2. Vuelve a desplegar. Comprueba que `https://boohood.app/_vercel/insights/script.js` devuelve `200`.

## 10. Idiomas

No hace falta configurar nada. BooHood sigue el idioma del navegador (castellano o inglés) y guarda la elección del selector EN · ES en la cookie `bh_locale`. Para comprobar la web de producción en castellano:

```bash
curl -s -H "Accept-Language: es-ES" https://boohood.app/ | grep -o 'lang="es"\|Tu barrio. Tu magia.'
```

## 11. Buzón de sugerencias

Cualquiera puede enviar sugerencias en `/feedback`. Se guardan en la tabla `Feedback`, y solo los correos de `FEEDBACK_ADMIN_EMAILS` pueden leerlas en `/feedback/inbox` tras iniciar sesión.

```bash
vercel env add FEEDBACK_ADMIN_EMAILS production --scope faresoft   # p. ej. owner@example.com (separados por comas)
make prod-migrate                                                   # crea la tabla Feedback
```

Aplica la migración antes de desplegar el código que la necesita.

## 12. Entornos (git flow)

| Rama | URL | Entorno de Vercel | `APP_URL` |
| --- | --- | --- | --- |
| `main` | `https://boohood.app` | Production | `https://boohood.app` |
| `preprod` | `https://preprod.boohood.app` | Preview, rama `preprod` | `https://preprod.boohood.app` |
| `dev` | `https://dev.boohood.app` | Preview, rama `dev` | `https://dev.boohood.app` |

- Cada subdominio es un dominio del proyecto de Vercel ligado a su rama de git, y un CNAME en `terraform/dns-boohood` (fareso/infra).
- `src/vercel.json` define `git.deploymentEnabled` para que solo se desplieguen `main`, `preprod` y `dev`.
- `APP_URL` se define por rama (`vercel env add APP_URL preview dev`), así que los enlaces de invitación apuntan al entorno correcto.
- **Base de datos:** ahora mismo los despliegues de Preview usan la base de datos Neon de producción. Da a `dev` y `preprod` sus propias ramas de Neon antes de probar escrituras allí (Vercel → Storage → Neon → Branches), y define `DATABASE_URL` y `DATABASE_URL_UNPOOLED` para esas ramas de git.
- El login con Google solo funciona en los orígenes registrados en el cliente OAuth. Añade `https://dev.boohood.app` y `https://preprod.boohood.app` (y su `/api/auth/google/callback`) para usarlo allí.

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
| El dominio muestra "Invalid Configuration" | El CNAME aún no está publicado. Compruébalo con `dig +short boohood.app CNAME @8.8.8.8` |
