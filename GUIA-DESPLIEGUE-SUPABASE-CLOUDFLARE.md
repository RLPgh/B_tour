# Guía Paso a Paso — Despliegue Seguro en Cloudflare Pages + Supabase y Evidencias

Esta guía te permite desplegar la versión final de BioTour (`web-biotour-final/`) gratis, con endurecimiento de seguridad validado, y obtener en **~15 minutos** las evidencias empíricas para tu informe.

> **Regla crítica de seguridad:** JAMÁS incluyas la `service_role` key de Supabase en `web-biotour-final/` ni en comandos CLI de `k6`. El frontend solo puede usar la clave pública `anon`/`publishable`.

---

## Parte 1 — Subir la página a Cloudflare Pages (Frontend estático + `_headers`, $0)

1. Crea una cuenta gratuita en [https://dash.cloudflare.com](https://dash.cloudflare.com).
2. Entra a **Workers & Pages** → **Create** → pestaña **Pages** → **Upload assets**.
3. Asigna nombre al proyecto (ej. `biotour-biobio`) y **arrastra la carpeta completa `fase-3-implementacion/web-biotour-final/`** (ya incluye el archivo `_headers` con `CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Referrer-Policy`).
4. Haz clic en **Deploy site**. En 20 segundos tendrás tu URL pública con HTTPS/TLS 1.3 (ej. `https://biotour-biobio.pages.dev`).
5. *(Producción futura)*: Al comprar `biotour.cl` en NIC Chile, vincula el dominio en **Custom domains** de Cloudflare Pages.

---

## Parte 2 — Levantar Supabase (PostgreSQL + JSONB + Storage + RLS, $0)

1. Crea una cuenta gratuita en [https://supabase.com](https://supabase.com) → **New project** (región **South America — São Paulo `sa-east-1`**).
2. **Crear los 2 buckets en Storage con límites MIME y tamaño:**
   - **Storage** → **New bucket**:
     - `biotour-multimedia-publico` (**Public = ON**, `File size limit = 30 MB`, `Allowed MIME types = image/jpeg, image/png, image/webp, video/mp4, video/webm`). Sube una imagen de prueba en `fichas/huicaleifu/portada-demo.jpg`.
     - `biotour-comprobantes-privado` (**Public = OFF**, `File size limit = 5 MB`, `Allowed MIME types = image/jpeg, image/png, image/webp, application/pdf`). Sube un archivo en `vouchers_1/33333333-3333-3333-3333-333333333333/BT-2026-0318-voucher1.jpg`.
3. **Ejecutar el SQL endurecido (tablas, JSONB/GIN, RLS en todas las tablas y políticas `storage.objects`):**
   - Ve a **SQL Editor** → **New query** → pega `sql/01-supabase-evidencia-hibrida-y-rls.sql` (hasta antes de `CONSULTAS DE EVIDENCIA`) → **Run**.
4. **Verificar 0 errores en Supabase Security Advisor:**
   - Ve a **Advisors → Security Advisor** y comprueba que no existan alertas `ERROR` (`rls_disabled_in_public`). Saca captura como evidencia extra.
5. **Sacar las capturas de evidencia:**
   - Ejecuta `EVIDENCIA 1A` (consulta `JSONB` con `@>` y `->>`) y `EVIDENCIA 1B` (join SQL + `storage_key` + vista del objeto en Storage).
   - Ejecuta `EVIDENCIA 2A` (Emprendedor A autorizado → **1 fila**) y `EVIDENCIA 2B` (Emprendedor B ajeno → **`0 filas`** por RLS).

---

## Parte 3 — Ejecutar `k6` (50 usuarios virtuales) y Lighthouse

1. Instala `k6` en Windows (PowerShell):
   ```powershell
   winget install k6 --source winget
   ```
2. Ejecuta la prueba real de **50 usuarios virtuales concurrentes** (frontend + Supabase PostgREST + verificación RLS `anon`):
   ```powershell
   $env:SUPABASE_ANON_KEY="tu_anon_key_publica"
   k6 run -e BASE_URL="https://biotour-biobio.pages.dev" -e SUPABASE_URL="https://TU-ID.supabase.co" ".\k6\prueba-carga-biotour.js"
   ```
   - Saca captura de la tabla final de métricas (`http_req_duration p(95)`, `http_req_failed`, `checks 100%`).
3. **Lighthouse (Performance + Accessibility):**
   - Abre `https://biotour-biobio.pages.dev` en Chrome/Edge → `F12` → **Lighthouse** → modo **Mobile** → **Analyze page load** y guarda captura.

---

## Parte 4 — Mini Sesión de Usabilidad (15 minutos)

1. Comparte `https://biotour-biobio.pages.dev` con Catalina y 2 usuarios representativos/emprendedores.
2. Registra en tabla: `Participante | Tarea (Afiliación 8.1 / Bloqueo Calendario / Cotización Modalidad+Extra) | Completó sin asistencia | Tiempo | Hallazgo`.
