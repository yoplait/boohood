# Desplegar BooHood en Vercel y Neon

[English](deploy-vercel.md) · **Español**

Esta guía publica BooHood en una URL pública sin coste. La app corre en **Vercel (plan Hobby)** y PostgreSQL en **Neon (plan Free)**. Los dos son gratuitos y sin tarjeta. El plan gratuito de Neon no caduca, así que la app puede seguir en línea hasta el fin de la evaluación, el 29 ene 2027.

El plan Hobby de Vercel es para uso personal y no comercial. Una demo de hackathon encaja. Un BooHood comercial necesitaría Vercel Pro u otro alojamiento.

## Resumen

| Paso | Quién | Dónde |
| --- | --- | --- |
| 1. Subir el código a GitHub | Tú | Terminal |
| 2. Crear la base de datos | Tú | neon.com |
| 3. Migrar y cargar datos en la base de datos | Kiro o tú | `make prod-migrate`, `make prod-seed` |
| 4. Importar el repositorio | Tú | vercel.com |
| 5. Comprobar el despliegue | Kiro o tú | `make prod-check` |
| 6. Añadir `boohood.faresoft.tech` | Tú en Vercel, y después el paso de DNS (Terraform) | Vercel y Namecheap |

## 1. Subir el código a GitHub

Vercel construye desde GitHub, así que el repositorio debe tener los últimos commits.

```bash
git push origin main
```

Después comprueba en <https://github.com/yoplait/boohood> que el repositorio es **público** y que **About** muestra la licencia MIT.

## 2. Crear la base de datos en Neon

1. Entra en <https://neon.com> y crea un proyecto:
   - **Name:** `boohood`
   - **Postgres version:** 17
   - **Region:** AWS Europe Central (Frankfurt), `eu-central-1`
2. Abre **Connect** y copia dos cadenas de conexión:
   - **Con pooling** (el host contiene `-pooler`). La usa la app.
   - **Directa** (desactiva "Connection pooling"). La usan las migraciones.

   Las dos deben terminar en `?sslmode=require`.

## 3. Migrar y cargar datos en la base de datos de producción

En tu máquina, crea `src/.env.production` a partir del ejemplo. Git ignora este archivo, así que nunca se sube.

```bash
cp src/.env.production.example src/.env.production
```

Rellena los valores:

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | Cadena de Neon **con pooling** |
| `DIRECT_DATABASE_URL` | Cadena de Neon **directa** |
| `APP_URL` | `https://boohood.faresoft.tech` |
| `DEMO_PASSWORD` | Una contraseña larga y aleatoria nueva, distinta de la local. Genérala con `openssl rand -base64 18` |

Después ejecuta:

```bash
make prod-migrate     # crea las tablas en Neon
make prod-seed        # pide confirmación y carga los datos de demo sintéticos
```

`make prod-seed` imprime un enlace de invitación de demo. Guárdalo para probar. Solo reemplaza las cuentas que terminan en `@demo.boohood.app`.

## 4. Importar el repositorio en Vercel

1. En <https://vercel.com/new>, elige **Import Git Repository**, luego **GitHub**, y autoriza el acceso a `yoplait/boohood`.
2. Configura el proyecto:

   | Ajuste | Valor |
   | --- | --- |
   | Project name | `boohood` |
   | Framework preset | Next.js (se detecta solo) |
   | **Root Directory** | **`src`** (pulsa **Edit** y elige `src`). Es obligatorio: la app está en `src/` |
   | Build command | por defecto (`npm run build`, que ejecuta `prisma generate && next build`) |
   | Install command | por defecto |
   | Node.js version | 24.x (se lee de `package.json`) |

3. En **Environment Variables**, añade estas para **Production** y **Preview**:

   | Nombre | Valor |
   | --- | --- |
   | `DATABASE_URL` | Cadena de Neon **con pooling** |
   | `APP_URL` | `https://boohood.faresoft.tech`. Hasta que el dominio funcione, usa la dirección `https://boohood-….vercel.app` que te da Vercel, y cámbiala en el paso 6 |

   No añadas `DEMO_PASSWORD` ni `DIRECT_DATABASE_URL`. La app en marcha no las necesita.

4. Pulsa **Deploy**. El primer build tarda alrededor de un minuto.

## 5. Comprobar el despliegue

Cambia la dirección por tu URL de Vercel:

```bash
make prod-check DEPLOY_URL=https://boohood-xxxx.vercel.app
```

Salida esperada:

```text
{"status":"ok","db":"ok"}
Landing: 200
Unknown pass page: ok
```

Después prueba en un móvil con datos móviles:

1. Entra como `judge@demo.boohood.app` con el `DEMO_PASSWORD` de producción.
2. Abre una receta y comprueba el aviso.
3. Cambia la estación y vuelve.
4. Abre el enlace de invitación del paso 3 en una ventana privada.

## 6. Dominio propio `boohood.faresoft.tech`

1. En Vercel, abre **BooHood**, luego **Settings**, luego **Domains**, luego **Add**, y escribe `boohood.faresoft.tech`.
2. Vercel muestra un registro DNS que hay que crear:

   | Tipo | Nombre | Valor |
   | --- | --- | --- |
   | CNAME | `boohood` | el valor que muestre Vercel (por ejemplo `xxxx.vercel-dns-xxx.com`) |

3. **Traspaso al paso de DNS:** copia el **Value** tal cual o haz una captura. La zona `faresoft.tech` se gestiona en el repositorio aparte de Terraform de infraestructura (`dns-faresoft`), no en este. Ese paso añade el CNAME, lo aplica en Namecheap y comprueba que resuelve públicamente.
4. Espera a que Vercel muestre **Valid Configuration**. Vercel emite entonces el certificado HTTPS por su cuenta.
5. Si `APP_URL` sigue apuntando a la dirección `vercel.app`, cámbiala a `https://boohood.faresoft.tech` (**Settings**, luego **Environment Variables**) y vuelve a desplegar (**Deployments**, luego **⋯**, luego **Redeploy**). Los enlaces de invitación y los QR se construyen con `APP_URL`.
6. Vuelve a comprobar:

   ```bash
   make prod-check DEPLOY_URL=https://boohood.faresoft.tech
   ```

   Después crea un Ghost Pass nuevo en la app, para que su QR use el dominio definitivo.

## Acceso para el jurado

- Pon `judge@demo.boohood.app` y el `DEMO_PASSWORD` de producción **solo** en el campo de pruebas de Devpost. Nunca en el repositorio ni en el vídeo.
- Mantén el proyecto de Vercel y la base de datos de Neon hasta el **29 ene 2027, 13:00 PT**.
- Neon suspende la base de datos tras 5 minutos sin tráfico. La primera petición después tarda menos de un segundo más.

## Actualizaciones y vuelta atrás

- Cada push a `main` despliega solo. Las pull requests reciben URL de preview.
- Si un despliegue nuevo falla, abre **Deployments**, elige el último bueno y pulsa **⋯** y **Promote to Production**. Es inmediato.
- Migraciones nuevas: ejecuta `make prod-migrate` **antes** de subir el código que las necesita.

## Problemas frecuentes

| Síntoma | Causa probable y solución |
| --- | --- |
| El build falla con "No Next.js version detected" | Root Directory no es `src`. Corrígelo en **Settings**, luego **General** |
| `/api/health` devuelve 503 `db: unreachable` | Falta `DATABASE_URL` en Vercel o es incorrecta, o la cadena no tiene `?sslmode=require` |
| Puedes entrar pero faltan datos | No se ejecutó `make prod-migrate` o `make prod-seed` contra esta base de datos |
| Los enlaces de invitación apuntan a `localhost` o a `vercel.app` | `APP_URL` es incorrecta. Actualízala y vuelve a desplegar |
| El dominio se queda en "Invalid Configuration" | El CNAME aún no está publicado. Compruébalo con `dig +short boohood.faresoft.tech CNAME` |
