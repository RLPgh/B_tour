# BioTour — Integración Google Calendar (Push + iCal)

Esta guía explica cómo activar la integración **real** con Google Calendar.
Mientras no la actives, la plataforma sigue funcionando igual: el panel usa el
**modo simulado** (como antes) y el botón de iCal descarga un archivo `.ics` local.

La integración es **opcional** y vive en un **Cloudflare Worker** que ahora también
sirve la web estática. Alcance de esta versión:

- **BioTour → Google:** al confirmarse una reserva (pago en línea aprobado o
  Voucher 1 validado) se crea el evento en el Google Calendar del emprendedor.
  Si la reserva se reprograma, el evento se mueve; si se cancela, se borra.
  El botón **Sincronizar ahora** repasa todas las reservas futuras.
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
     scope *sensible*, no *restringido*: la verificación es gratis) y
     `https://www.googleapis.com/auth/userinfo.email` (para mostrar qué cuenta
     quedó vinculada).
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

### Sin cuenta de Google (cuenta ficticia)

```powershell
node scripts/dev-prueba.js
```

Levanta BioTour en `http://localhost:8787` y un **Google simulado** en
`http://localhost:8799`, con una cuenta ficticia. No usa claves ni dinero real.
Los eventos simulados se borran al cerrar.

1. Entra como emprendedor → **Configuración → Conectar Google Calendar** → **Permitir**.
2. En el **mismo navegador**, entra como viajero, reserva y elige
   **Aprobar pago de prueba** (solo existe en localhost).
3. Mira el evento en `http://localhost:8799` y la fecha ocupada en el panel.
4. Reprograma o cancela: el evento se mueve o desaparece.

El simulador imita las reglas de Google que usa la integración, pero no
reemplaza una prueba final con una cuenta real. Pruebas automáticas:
`node --test tests/googleCalendar.test.js`.

### Con una cuenta de Google real

```powershell
npx wrangler dev
```

Esto levanta el Worker en `http://localhost:8787` sirviendo la web **y** las
rutas `/api/gcal/*`. (El KV funciona en modo local sin `id` real.)

Recuerda que el URI de redirección en Google debe incluir
`http://localhost:8787/api/gcal/callback`.

En el panel del emprendedor → pestaña **Configuración** verás el bloque de Google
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

1. **Configuración → Conectar Google Calendar** → autoriza con tu cuenta Google.
2. Al **confirmarse** una reserva, el evento aparece automáticamente en tu
   Google Calendar. Se mueve si cambia la fecha y se borra si se cancela.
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
- Los scopes son `calendar.events` (crear/editar eventos) y `userinfo.email`.
- **Pendiente antes de producción:** las rutas `/api/gcal/*` aún no comprueban que
  quien llama sea el dueño del emprendimiento. Hay que exigir la sesión del usuario.

---

## 8. Arquitectura (resumen técnico)

| Pieza | Archivo | Rol |
|---|---|---|
| Worker + rutas API | `src/worker.js` | OAuth, push a Google, feed iCal, sirve assets |
| Config de despliegue | `wrangler.jsonc` | `main`, binding `ASSETS`, KV `GCAL_KV` |
| Cliente frontend | `web-biotour-final/services/googleCalendarClient.js` | Detecta backend y llama a `/api/gcal/*`; fallback .ics local |
| Wiring UI/datos | `web-biotour-final/app.js` | Botones conectar/sync/desconectar, sincroniza al confirmar, mover o cancelar |
| Google simulado | `scripts/google-simulado.js`, `scripts/dev-prueba.js`, `wrangler.prueba.jsonc` | Solo pruebas locales |

Flujo de datos: el navegador tiene las reservas (localStorage/Supabase) → al
aprobar/sincronizar las envía al Worker → el Worker usa el token de KV para
crear el evento en Google y publica el snapshot de disponibilidad para el iCal.
