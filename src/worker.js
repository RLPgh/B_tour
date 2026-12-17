/* ==========================================================================
   BioTour — Cloudflare Worker (backend opcional)
   --------------------------------------------------------------------------
   Sirve la web estática de web-biotour-final/ (igual que antes) y añade:
     - /api/gcal/*  → integración real con Google Calendar (OAuth + push)
     - /ical/:emp.ics → feed iCal público de disponibilidad (solo ocupado/libre)

   TODO es OPCIONAL y DEGRADA con elegancia:
     - Si no hay GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / OAUTH_STATE_SECRET
       configurados, /api/gcal/status responde { configured:false } y el frontend
       usa su modo simulado de siempre.
     - Si no hay binding KV (GCAL_KV), la conexión no persiste y se informa.

   Requisitos de binding (ver wrangler.jsonc):
     - env.ASSETS  → binding de los assets estáticos
     - env.GCAL_KV → KV namespace para tokens + snapshots iCal
   Secrets (wrangler secret put ...):
     - GOOGLE_CLIENT_ID
     - GOOGLE_CLIENT_SECRET
     - OAUTH_STATE_SECRET   (cualquier cadena larga aleatoria; firma el "state")
   Variables (wrangler.jsonc vars o secrets):
     - APP_BASE_URL         (ej. https://biotour-biobio.workers.dev) opcional;
                             si falta, se deduce del request.
   ========================================================================== */

const GOOGLE = {
  auth: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
  revoke: 'https://oauth2.googleapis.com/revoke',
  userinfo: 'https://www.googleapis.com/oauth2/v2/userinfo',
  calendar: 'https://www.googleapis.com/calendar/v3'
};

// Pruebas locales (scripts/dev-prueba.js): usa el Google simulado en vez del real.
// Solo acepta direcciones de este equipo, así que no tiene efecto en producción.
function google(env) {
  const base = String(env.GOOGLE_SIMULADO_URL || '').replace(/\/+$/, '');
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)) return GOOGLE;
  return {
    auth: `${base}/o/oauth2/v2/auth`,
    token: `${base}/token`,
    revoke: `${base}/revoke`,
    userinfo: `${base}/oauth2/v2/userinfo`,
    calendar: `${base}/calendar/v3`
  };
}
// Crear/editar eventos, más el correo de la cuenta para mostrar cuál quedó vinculada.
const GCAL_SCOPE = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email';

const TOKEN_KEY = (empId) => `gcal:token:${empId}`;
const ICAL_KEY = (empId) => `gcal:ical:${empId}`;

/* ------------------------------ utilidades ------------------------------ */

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders }
  });
}

function isGcalConfigured(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.OAUTH_STATE_SECRET);
}

function appBaseUrl(request, env) {
  if (env.APP_BASE_URL) return env.APP_BASE_URL.replace(/\/+$/, '');
  const u = new URL(request.url);
  return `${u.protocol}//${u.host}`;
}

function redirectUri(request, env) {
  return `${appBaseUrl(request, env)}/api/gcal/callback`;
}

// HMAC-SHA256 del "state" para evitar manipulación (CSRF / inyección de empId).
async function signState(payload, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const data = enc.encode(payload);
  const sig = await crypto.subtle.sign('HMAC', key, data);
  const b64 = btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64;
}

async function makeState(empId, secret) {
  const nonce = crypto.randomUUID();
  const payload = `${empId}.${nonce}`;
  const sig = await signState(payload, secret);
  return `${payload}.${sig}`;
}

async function verifyState(state, secret) {
  if (!state) return null;
  const parts = state.split('.');
  if (parts.length !== 3) return null;
  const [empId, nonce, sig] = parts;
  const expected = await signState(`${empId}.${nonce}`, secret);
  if (sig !== expected) return null;
  return empId;
}

/* ----------------------------- tokens / KV ------------------------------ */

async function readToken(env, empId) {
  if (!env.GCAL_KV) return null;
  const raw = await env.GCAL_KV.get(TOKEN_KEY(empId));
  return raw ? JSON.parse(raw) : null;
}

async function writeToken(env, empId, data) {
  if (!env.GCAL_KV) return;
  await env.GCAL_KV.put(TOKEN_KEY(empId), JSON.stringify(data));
}

async function deleteToken(env, empId) {
  if (!env.GCAL_KV) return;
  await env.GCAL_KV.delete(TOKEN_KEY(empId));
}

// Devuelve un access_token válido, refrescándolo si expiró.
async function getValidAccessToken(env, empId) {
  const tok = await readToken(env, empId);
  if (!tok || !tok.refresh_token) return null;
  const now = Date.now();
  if (tok.access_token && tok.expires_at && now < tok.expires_at - 60_000) {
    return tok.access_token;
  }
  // Refrescar
  const body = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    refresh_token: tok.refresh_token,
    grant_type: 'refresh_token'
  });
  const resp = await fetch(google(env).token, { method: 'POST', body });
  if (!resp.ok) return null;
  const data = await resp.json();
  const updated = {
    ...tok,
    access_token: data.access_token,
    expires_at: Date.now() + (Number(data.expires_in || 3600) * 1000)
  };
  await writeToken(env, empId, updated);
  return updated.access_token;
}

/* ------------------------------- rutas ---------------------------------- */

// GET /api/gcal/status?emp=ID
async function handleStatus(request, env) {
  const empId = new URL(request.url).searchParams.get('emp') || '';
  const configured = isGcalConfigured(env);
  if (!configured) return json({ configured: false, connected: false });
  const tok = empId ? await readToken(env, empId) : null;
  return json({
    configured: true,
    hasStorage: Boolean(env.GCAL_KV),
    connected: Boolean(tok && tok.refresh_token),
    email: tok ? tok.email || '' : '',
    calendarId: tok ? tok.calendarId || 'primary' : 'primary',
    lastSync: tok ? tok.lastSync || null : null,
    icalUrl: empId ? `${appBaseUrl(request, env)}/ical/${encodeURIComponent(empId)}.ics` : null
  });
}

// GET /api/gcal/connect?emp=ID&calendarId=...  → redirige al consentimiento de Google
async function handleConnect(request, env) {
  if (!isGcalConfigured(env)) return json({ error: 'Integración no configurada en el servidor.' }, 400);
  const url = new URL(request.url);
  const empId = url.searchParams.get('emp');
  if (!empId) return json({ error: 'Falta el parámetro emp.' }, 400);
  const calendarId = url.searchParams.get('calendarId') || 'primary';
  const state = await makeState(`${empId}::${calendarId}`, env.OAUTH_STATE_SECRET);
  const authUrl = new URL(google(env).auth);
  authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri(request, env));
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', GCAL_SCOPE);
  authUrl.searchParams.set('access_type', 'offline'); // pide refresh_token
  authUrl.searchParams.set('prompt', 'consent');
  authUrl.searchParams.set('include_granted_scopes', 'true');
  authUrl.searchParams.set('state', state);
  return Response.redirect(authUrl.toString(), 302);
}

// GET /api/gcal/callback?code=...&state=...
async function handleCallback(request, env) {
  if (!isGcalConfigured(env)) return json({ error: 'Integración no configurada.' }, 400);
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const stateRaw = url.searchParams.get('state');
  const err = url.searchParams.get('error');
  const base = appBaseUrl(request, env);
  const back = (status) => `${base}/?gcal=${status}#panel`;
  if (err) return Response.redirect(back('denied'), 302);
  const stateVal = await verifyState(stateRaw, env.OAUTH_STATE_SECRET);
  if (!stateVal || !code) return Response.redirect(back('error'), 302);
  const [empId, calendarId = 'primary'] = stateVal.split('::');

  // Canjear code por tokens
  const body = new URLSearchParams({
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri(request, env),
    grant_type: 'authorization_code'
  });
  const resp = await fetch(google(env).token, { method: 'POST', body });
  if (!resp.ok) return Response.redirect(back('token_error'), 302);
  const data = await resp.json();

  // Obtener email de la cuenta (userinfo) — opcional, best-effort
  let email = '';
  try {
    const ui = await fetch(google(env).userinfo, {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });
    if (ui.ok) email = (await ui.json()).email || '';
  } catch (_) { /* no bloquea */ }

  const existing = await readToken(env, empId);
  await writeToken(env, empId, {
    refresh_token: data.refresh_token || (existing && existing.refresh_token) || null,
    access_token: data.access_token,
    expires_at: Date.now() + (Number(data.expires_in || 3600) * 1000),
    email,
    calendarId,
    connectedAt: new Date().toISOString(),
    lastSync: null
  });
  return Response.redirect(back('connected'), 302);
}

// POST /api/gcal/disconnect  { empId }
async function handleDisconnect(request, env) {
  const { empId } = await request.json().catch(() => ({}));
  if (!empId) return json({ error: 'Falta empId.' }, 400);
  // Revocar en Google (best-effort) y borrar de KV
  const tok = await readToken(env, empId);
  if (tok && tok.refresh_token) {
    try {
      await fetch(`${google(env).revoke}?token=${encodeURIComponent(tok.refresh_token)}`, { method: 'POST' });
    } catch (_) { /* no bloquea */ }
  }
  await deleteToken(env, empId);
  return json({ ok: true, connected: false });
}

// POST /api/gcal/push  { empId, event:{summary,description,start,end,allDay}, dedupeId? }
async function handlePush(request, env) {
  if (!isGcalConfigured(env)) return json({ error: 'Integración no configurada.' }, 400);
  const payload = await request.json().catch(() => ({}));
  const { empId, event, dedupeId } = payload;
  if (!empId || !event) return json({ error: 'Faltan empId o event.' }, 400);
  const accessToken = await getValidAccessToken(env, empId);
  if (!accessToken) return json({ error: 'No conectado a Google Calendar.' }, 409);
  const tok = await readToken(env, empId);
  const calendarId = (tok && tok.calendarId) || 'primary';

  const gEvent = buildGoogleEvent(event, dedupeId);
  const eventsUrl = `${google(env).calendar}/calendars/${encodeURIComponent(calendarId)}/events`;
  const send = (method, url, body) => fetch(url, {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  let resp = await send('POST', eventsUrl, gEvent);
  // 409: el evento ya existe (reprogramación o nueva sincronización) → se actualiza.
  if (resp.status === 409 && gEvent.id) {
    resp = await send('PUT', `${eventsUrl}/${gEvent.id}`, { ...gEvent, status: 'confirmed' });
  }
  if (!resp.ok) {
    const detail = await resp.text().catch(() => '');
    return json({ error: 'Google rechazó el evento.', detail }, 502);
  }
  const created = await resp.json();
  // marca lastSync
  if (tok) { tok.lastSync = new Date().toISOString(); await writeToken(env, empId, tok); }
  return json({ ok: true, eventId: created.id, htmlLink: created.htmlLink || null });
}

// POST /api/gcal/delete  { empId, dedupeId }  → quita el evento de una reserva cancelada
async function handleDelete(request, env) {
  if (!isGcalConfigured(env)) return json({ error: 'Integración no configurada.' }, 400);
  const { empId, dedupeId } = await request.json().catch(() => ({}));
  if (!empId || !dedupeId) return json({ error: 'Faltan empId o dedupeId.' }, 400);
  const accessToken = await getValidAccessToken(env, empId);
  if (!accessToken) return json({ error: 'No conectado a Google Calendar.' }, 409);
  const tok = await readToken(env, empId);
  const calendarId = (tok && tok.calendarId) || 'primary';
  const resp = await fetch(
    `${google(env).calendar}/calendars/${encodeURIComponent(calendarId)}/events/${googleEventId(dedupeId)}`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${accessToken}` } }
  );
  // 404/410: nunca se creó o ya estaba borrado.
  if (!resp.ok && resp.status !== 404 && resp.status !== 410) return json({ error: 'Google no pudo borrar el evento.' }, 502);
  return json({ ok: true });
}

// POST /api/gcal/ical  { empId, events:[{uid,start,end,summary,allDay}] }
// Guarda el snapshot de disponibilidad (solo ocupado/libre, sin datos personales).
async function handleIcalPublish(request, env) {
  if (!env.GCAL_KV) return json({ error: 'Sin almacenamiento (KV) configurado.' }, 400);
  const { empId, events } = await request.json().catch(() => ({}));
  if (!empId || !Array.isArray(events)) return json({ error: 'Faltan empId o events.' }, 400);
  // Sanitiza: nunca guardamos nombres/teléfonos; solo fechas y un título genérico.
  const safe = events.map((e, i) => ({
    uid: String(e.uid || `${empId}-${i}`),
    start: String(e.start || ''),
    end: String(e.end || e.start || ''),
    allDay: Boolean(e.allDay),
    summary: String(e.summary || 'No disponible').slice(0, 80)
  })).filter((e) => e.start);
  await env.GCAL_KV.put(ICAL_KEY(empId), JSON.stringify({ events: safe, updatedAt: new Date().toISOString() }));
  return json({ ok: true, count: safe.length, feedUrl: `${appBaseUrl(request, env)}/ical/${encodeURIComponent(empId)}.ics` });
}

// GET /ical/:emp.ics  → feed público (solo disponibilidad)
async function handleIcalFeed(request, env, empId) {
  const notFound = () => new Response('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//BioTour//ES\r\nEND:VCALENDAR\r\n', {
    headers: { 'content-type': 'text/calendar; charset=utf-8' }
  });
  if (!env.GCAL_KV) return notFound();
  const raw = await env.GCAL_KV.get(ICAL_KEY(empId));
  if (!raw) return notFound();
  const { events } = JSON.parse(raw);
  const ics = buildIcs(events, empId);
  return new Response(ics, {
    headers: {
      'content-type': 'text/calendar; charset=utf-8',
      'content-disposition': `inline; filename="biotour-${empId}.ics"`,
      'cache-control': 'public, max-age=300'
    }
  });
}

/* --------------------------- helpers de calendario ---------------------- */

// Google solo admite [a-v0-9] en los ids: se codifica en hexadecimal para que
// dos reservas distintas nunca compartan evento.
function googleEventId(dedupeId) {
  const hex = Array.from(new TextEncoder().encode(String(dedupeId)), (b) => b.toString(16).padStart(2, '0')).join('');
  return `biotour${hex}`.slice(0, 1024);
}

// Convierte un evento interno al formato de la Google Calendar API.
function buildGoogleEvent(event, dedupeId) {
  const base = {
    summary: event.summary || 'Reserva BioTour',
    description: event.description || '',
    source: { title: 'BioTour Biobío', url: 'https://biotour.cl' }
  };
  if (dedupeId) {
    // id determinista para evitar duplicados al re-sincronizar
    base.id = googleEventId(dedupeId);
  }
  if (event.allDay) {
    // date (YYYY-MM-DD); end es exclusivo en Google → sumar 1 día si viene igual
    base.start = { date: event.start };
    base.end = { date: event.end && event.end !== event.start ? event.end : addDays(event.start, 1) };
  } else {
    base.start = { dateTime: event.start, timeZone: event.timeZone || 'America/Santiago' };
    base.end = { dateTime: event.end, timeZone: event.timeZone || 'America/Santiago' };
  }
  return base;
}

function addDays(isoDate, n) {
  const d = new Date(isoDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function icsDate(isoDate) {
  return String(isoDate || '').replace(/-/g, '');
}

// 2027-02-14T10:00:00 → 20270214T100000 (hora local, formato exigido por iCalendar)
function icsDateTime(iso) {
  return String(iso || '').replace(/[-:]/g, '');
}

function icsEscape(text) {
  return String(text || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function buildIcs(events, empId) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BioTour Biobio//Disponibilidad//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:BioTour ${icsEscape(empId)}`
  ];
  (events || []).forEach((e) => {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${icsEscape(e.uid)}@biotour.cl`);
    lines.push(`DTSTAMP:${now}`);
    if (e.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(e.start)}`);
      lines.push(`DTEND;VALUE=DATE:${icsDate(e.end && e.end !== e.start ? e.end : addDays(e.start, 1))}`);
    } else {
      lines.push(`DTSTART:${icsDateTime(e.start)}`);
      lines.push(`DTEND:${icsDateTime(e.end || e.start)}`);
    }
    lines.push(`SUMMARY:${icsEscape(e.summary || 'No disponible')}`);
    lines.push('TRANSP:OPAQUE');
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

/* ------------------------------ router ---------------------------------- */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === '/api/gcal/status' && request.method === 'GET') return handleStatus(request, env);
      if (pathname === '/api/gcal/connect' && request.method === 'GET') return handleConnect(request, env);
      if (pathname === '/api/gcal/callback' && request.method === 'GET') return handleCallback(request, env);
      if (pathname === '/api/gcal/disconnect' && request.method === 'POST') return handleDisconnect(request, env);
      if (pathname === '/api/gcal/push' && request.method === 'POST') return handlePush(request, env);
      if (pathname === '/api/gcal/delete' && request.method === 'POST') return handleDelete(request, env);
      if (pathname === '/api/gcal/ical' && request.method === 'POST') return handleIcalPublish(request, env);

      const icalMatch = pathname.match(/^\/ical\/(.+)\.ics$/);
      if (icalMatch && request.method === 'GET') {
        return handleIcalFeed(request, env, decodeURIComponent(icalMatch[1]));
      }

      // Reservas compartidas entre navegadores (solo responde en localhost).
      if (pathname === '/api/reservas' || pathname === '/api/reservas/reservas.json') {
        const { handleReservas } = await import('./reservasCompartidas.js');
        return await handleReservas(request);
      }

      if (pathname.startsWith('/api/')) return json({ error: 'Ruta no encontrada.' }, 404);
    } catch (e) {
      return json({ error: 'Error interno del Worker.', detail: String(e && e.message || e) }, 500);
    }

    // Todo lo demás → assets estáticos (la web de siempre)
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('ASSETS binding no configurado.', { status: 500 });
  }
};
