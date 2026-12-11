# BioTour — Integración Google Calendar (Push + iCal)

Esta guía explica cómo activar la integración **real** con Google Calendar.
Mientras no la actives, la plataforma sigue funcionando igual: el panel usa el
**modo simulado** (como antes) y el botón de iCal descarga un archivo `.ics` local.

La integración es **opcional** y vive en un **Cloudflare Worker** que ahora también
sirve la web estática. Alcance de esta versión:

- **BioTour → Google (push):** al aprobar el Voucher 1 de una reserva, se crea el
  evento en el Google Calendar del emprendedor. El botón **Sincronizar ahora**
  empuja todas las reservas confirmadas futuras.
- **Feed iCal (.ics):** una URL pública y suscribible con la **disponibilidad**
  (solo fechas ocupadas, sin datos personales) para pegar en Booking / Airbnb.
- *(Pendiente para una 2ª etapa: Google → BioTour, traer eventos externos.)*

---

## 1. Requisitos previos

- Node.js y `npx` (viene con Node).
- Una cuenta de Cloudflare (gratis) y `wrangler` (se usa vía `npx wrangler`).
- Una cuenta de Google para crear el proyecto en Google Cloud.

---

## 2. Crear credenciales en Google Cloud Console

1. Entra a <https://console.cloud.google.com/> y crea un **proyecto** (ej. `biotour`).
2. **APIs y servicios → Biblioteca** → busca **Google Calendar API** → **Habilitar**.
3. **APIs y servicios → Pantalla de consentimiento OAuth**:
   - Tipo de usuario: **Externo**.
   - Completa nombre de la app, correo de soporte y dominio.
   - **Scopes:** agrega `https://www.googleapis.com/auth/calendar.events` (es un
     scope *sensible*, no *restringido*: la verificación es gratis).
   - En **Usuarios de prueba** agrega los correos con los que vas a probar
     (hasta 100). Así no necesitas que Google verifique la app para desarrollar.
4. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente OAuth**:
   - Tipo: **Aplicación web**.
   - **URI de redirección autorizado:** debe ser EXACTAMENTE tu dominio + `/api/gcal/callback`.
     - Local: `http://localhost:8787/api/gcal/callback`
     - Producción: `https://TU-WORKER.workers.dev/api/gcal/callback`
   - Guarda el **Client ID** y el **Client Secret**.

---

## 3. Crear el KV y configurar el Worker

```powershell
# 1) Crear el namespace KV (guarda tokens + snapshot iCal)
npx wrangler kv namespace create GCAL_KV
```

Copia el `id` que devuelve y pégalo en `wrangler.jsonc` reemplazando
`PEGA_AQUI_TU_KV_ID`.

```powershell
# 2) Cargar los secrets (no quedan en Git)
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put OAUTH_STATE_SECRET
```

- `OAUTH_STATE_SECRET`: cualquier cadena larga y aleatoria (firma el parámetro
  `state` del OAuth para evitar manipulación). Puedes generar una con:
  ```powershell
  [guid]::NewGuid().ToString() + [guid]::NewGuid().ToString()
  ```

Opcional: define `APP_BASE_URL` (tu dominio público) si el Worker no lo deduce
bien detrás de un proxy.

---

## 4. Probar en local

```powershell
npx wrangler dev
```

Esto levanta el Worker en `http://localhost:8787` sirviendo la web **y** las
rutas `/api/gcal/*`. (El KV funciona en modo local sin `id` real.)

Recuerda que el URI de redirección en Google debe incluir
`http://localhost:8787/api/gcal/callback`.

En el panel del emprendedor → pestaña **Calendario** verás el bloque de Google
Calendar. Pulsa **Conectar**, autoriza con una cuenta de prueba y vuelve.

> Nota: con `python -m http.server` (el preview estático) NO hay backend, así que
> la integración queda en modo simulado. Para probar lo real usa `wrangler dev`.

---

## 5. Desplegar

```powershell
npx wrangler deploy
```

Después, en Google Cloud agrega el URI de redirección de producción
(`https://TU-WORKER.workers.dev/api/gcal/callback`) si aún no está.

---

## 6. Cómo se usa (emprendedor)

1. **Calendario → Conectar Google Calendar** → autoriza con tu cuenta Google.
2. Al **aprobar el Voucher 1** de una reserva, el evento aparece automáticamente
   en tu Google Calendar.
3. **Sincronizar ahora** reenvía las reservas confirmadas futuras y actualiza el
   feed iCal.
4. **Copiar enlace .ics** → pega esa URL en Booking / Airbnb para que lean tus
   fechas ocupadas.

---

## 7. Privacidad y seguridad

- El **feed iCal** solo expone fechas con el título genérico **"No disponible"**.
  Nunca incluye nombres, teléfonos ni montos de los clientes.
- Los **tokens** de Google se guardan en KV del lado servidor, nunca en el
  navegador. El `client_secret` vive solo como secret del Worker.
- El consentimiento OAuth lo realiza **el usuario**; la app no autentica sola.
- El scope es `calendar.events` (crear/editar eventos), no acceso total a la
  agenda.

---

## 8. Arquitectura (resumen técnico)

| Pieza | Archivo | Rol |
|---|---|---|
| Worker + rutas API | `src/worker.js` | OAuth, push a Google, feed iCal, sirve assets |
| Config de despliegue | `wrangler.jsonc` | `main`, binding `ASSETS`, KV `GCAL_KV` |
| Cliente frontend | `web-biotour-final/services/googleCalendarClient.js` | Detecta backend y llama a `/api/gcal/*`; fallback .ics local |
| Wiring UI/datos | `web-biotour-final/app.js` | Botones conectar/sync/desconectar, push al aprobar |

Flujo de datos: el navegador tiene las reservas (localStorage/Supabase) → al
aprobar/sincronizar las envía al Worker → el Worker usa el token de KV para
crear el evento en Google y publica el snapshot de disponibilidad para el iCal.
