# BioTour Biobío — Plataforma Turística Provincial (Fase 3)

Plataforma web comercial para hospedajes, experiencias y servicios turísticos de las 14 comunas de la Provincia de Biobío, desplegable en **Cloudflare Workers Static Assets** con backend **Supabase** (PostgreSQL 16 + JSONB/GIN + Auth JWT + Row Level Security + Storage).

---

## Inicio rápido para integrantes (2 rutas posibles)

Cada integrante puede levantar su propia copia independiente sin pisar las credenciales de los demás. **Supabase es 100% opcional**: la plataforma funciona completa solo con Cloudflare (modo local/simulado) o conectada a Supabase (modo cloud).

### Ruta A — Solo Cloudflare Workers *(Recomendada si solo quieres levantar la web rápido — 2 min)*
No necesitas crear cuenta ni configurar nada en Supabase:

1. Haz **Fork** de este repositorio a tu cuenta de GitHub.
2. En [dash.cloudflare.com](https://dash.cloudflare.com/) → **Workers & Pages → Create → Workers → Connect to Git**, selecciona tu fork.
3. En **Settings → Build**:
   - **Build command:** `node scripts/generate-supabase-config.js` *(si no defines variables, deja el modo local automáticamente sin fallar)*
   - **Deploy command:** `npx wrangler deploy`
   - **Build variables:** déjalas vacías.
4. Guarda y despliega. Listo: tu web ya funciona con las 6 cuentas de prueba y todos los flujos de Viajero, Emprendedor y Admin.

---

### Ruta B — Conectar tu propio Supabase *(Opcional — para persistencia real en PostgreSQL + RLS + Storage)*
Haz esto solo si quieres conectar base de datos real en la nube:

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com/).
2. Abre **SQL Editor**, pega las líneas `1` a `239` de `sql/01-supabase-evidencia-hibrida-y-rls.sql` y ejecuta **Run** (crea tablas, índices GIN, vista operativa Admin y políticas RLS).
3. Abre **Storage** y crea 2 buckets:
   - `biotour-multimedia-publico` (**Public** = activado)
   - `biotour-comprobantes-privado` (**Public** = desactivado)
4. Copia desde **Settings → API Keys**:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **Anon / Publishable Key** *(nunca uses ni publiques `service_role` / `secret`)*
5. En **Cloudflare → Settings → Build → Build variables and secrets**, agrega esas 2 variables y haz un nuevo deploy:
   - `SUPABASE_URL` = tu Project URL
   - `SUPABASE_ANON_KEY` = tu clave pública `anon` / `publishable`

> `wrangler.jsonc` publica únicamente `web-biotour-final/`; las carpetas `sql/`, `k6/` y `scripts/` nunca quedan expuestas en internet.

---

## Cómo cambiar entre Modo Simulado (Local) y Modo Conectado (Supabase)

El cambio es **automático** mediante las variables de build (sin editar código):

| Modo | Cómo activarlo | Comportamiento |
|---|---|---|
| **Simulado / Local (`Local`)** | No definir `SUPABASE_URL` / `SUPABASE_ANON_KEY` en Cloudflare (o ejecutar en local con el placeholder de `services/supabaseConfig.js`). | Funciona 100% en el navegador con `biotourStore.js` (ideal para pruebas offline o demos sin internet). |
| **Conectado a Supabase (`Live`)** | Definir `SUPABASE_URL` y `SUPABASE_ANON_KEY` en **Cloudflare → Settings → Build → Build variables and secrets** con el Build command `node scripts/generate-supabase-config.js` y redesplegar. | Genera `supabaseConfig.js` al vuelo: verifica conexión a `planes_suscripcion` y `fichas`, comprueba bloqueo RLS `anon` en `public.pagos`, autentica en Supabase Auth y sincroniza pagos reales. Si cae internet, mantiene respaldo local automático. |

> Para volver a **Modo Simulado**, basta con borrar las 2 variables de build en Cloudflare y hacer un nuevo deploy.

---

## Pago de prueba y reservas en ambos paneles

Mientras no haya pasarela conectada, el botón **Pagar** registra la reserva sin cobrar dinero. Queda confirmada, bloquea las fechas y aparece en *Reservas* del emprendedor y en *Mis reservas* del viajero, marcada como pago de prueba.

| Dónde se usa | Qué ve cada navegador |
|---|---|
| **Local** (`npx wrangler dev --port 8788`) | Todos los navegadores del mismo computador comparten las reservas, en un JSON descargable en `/api/reservas/reservas.json`. Los paneles se actualizan solos en unos 3 segundos. |
| **Publicada** en Cloudflare | Cada navegador guarda sus propias reservas. Para verla en ambos paneles hay que usar el mismo navegador. Compartirlas en internet requiere guardarlas en Supabase, que aún no tiene tabla de reservas. |

Para conectar la pasarela real: completa `GATEWAY_CONFIG` en `services/paymentGatewayAdapter.js` e implementa el cobro donde dice `TODO(pasarela)` en `app.js`. La reserva debe crearse solo cuando la pasarela confirme el pago.

---

## Cuentas de prueba (contraseña: `123`)

Para demostraciones en vivo se recomienda abrir 3 ventanas separadas (normal, incógnito y otro perfil/navegador):

| Rol | Correo | Qué demuestra |
|---|---|---|
| **Viajero** | `viajero@biotour.cl` | Buscador dual, carrito flotante con redirección a login, cálculo IVA 19% + pasarela y calificaciones verificadas. |
| **PYME · Plan 1 (Formalizado)** | `expediciones@altobiobioaventura.cl` | Reservas online + IVA, sin bloque de producción mensual de video. |
| **PYME · Plan 2 (Formalizado)** | `contacto@huicaleifu.cl` | Reservas online + IVA + **Producción Mensual de Video** + cupones + pestaña *Configuración* (banco y Google Reviews). |
| **PYME · Plan 3 (Formalizado)** | `reservas@refugioantuco.cl` | Plan a medida formalizado, sin bloque fijo de video del Plan 2. |
| **PYME · Vitrina (No formalizado)** | `parcelariobiobio@gmail.com` | Solo contacto WhatsApp (sin carrito ni pestaña Reservas) y acceso a *Empresa en un Día* en Configuración. |
| **Admin BioTour** | `catalina@biotourbiobio.cl` | **Verificación 2FA de 6 dígitos** (código mostrado en aviso para demo), moderación, impacto sin montos privados de terceros y diagnóstico **☁ Cloud Supabase**. |

---

## Estructura del repositorio

| Ruta | Propósito | ¿Se publica en Cloudflare? |
|---|---|---|
| `web-biotour-final/` | Aplicación web comercial (`index.html`, `styles.css`, `app.js`, `_headers`, `assets/`, `services/`). | Sí |
| `scripts/generate-supabase-config.js` | Inyecta `SUPABASE_URL` y `SUPABASE_ANON_KEY` en tiempo de build sin guardar claves en Git. | No |
| `sql/01-supabase-evidencia-hibrida-y-rls.sql` | Esquema PostgreSQL 16, JSONB/GIN, vista Admin sin montos privados y políticas RLS. | No |
| `k6/prueba-carga-biotour.js` | Script de prueba de carga (50 usuarios virtuales concurrentes) contra Cloudflare + Supabase. | No |
| `wrangler.jsonc` | Configuración de despliegue de Cloudflare Workers Static Assets. | No |

---

## Checklist rápido de verificación

- [ ] Al abrir la URL de Cloudflare, el encabezado muestra solo la interfaz comercial (sin controles de demo).
- [ ] En *Parcela Familiar Río Biobío* (no formalizada) no aparecen botones `+ Agregar` ni carrito.
- [ ] En *Complejo Turístico Huicaleifu* (formalizada), `+ Agregar` muestra el carrito flotante y **Pagar →** redirige a login sin perder los servicios.
- [ ] Al iniciar sesión como `catalina@biotourbiobio.cl`, solicita código 2FA y el botón **☁ Cloud Supabase** muestra estado `Live` (si las variables están configuradas) y `RLS anon (pagos): 0 filas (RLS OK)`.
