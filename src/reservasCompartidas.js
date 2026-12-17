/* ==========================================================================
   BioTour — Reservas compartidas en JSON (SOLO modo local)
   --------------------------------------------------------------------------
   Guarda un único documento JSON (reservas, disponibilidad, anotaciones y
   notificaciones) para que todos los navegadores del mismo PC vean lo mismo.

   Solo responde en localhost. En la versión publicada la API devuelve
   { disponible: false }: estas rutas no piden inicio de sesión y el documento
   contiene datos de clientes.
   El JSON queda en la caché local de wrangler (.wrangler/state), que existe
   siempre, sin importar con qué comando o configuración se inició el servidor.
   Para la nube, reemplazar por Supabase (Auth + RLS) o D1 con sesión.

     GET  /api/reservas?rev=N          → documento (o sinCambios)
     POST /api/reservas                → { ops } | { inicial } | { reiniciar }
     GET  /api/reservas/reservas.json  → descarga el JSON
   ========================================================================== */

const CLAVE = 'http://localhost/__biotour/reservas-v1.json';
const COLECCIONES = ['reservas', 'anotaciones', 'notificaciones'];
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_NOTIFICACIONES = 50;
const PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);

// En local hay un solo proceso: esta cola evita que dos escrituras se pisen.
let turno = Promise.resolve();
function enTurno(fn) {
  const r = turno.then(fn, fn);
  turno = r.catch(() => {});
  return r;
}

const responder = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const esObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const claveValida = (k) => typeof k === 'string' && k.length > 0 && k.length < 200 && !PROHIBIDAS.has(k);

function esLocal(request) {
  const host = new URL(request.url).hostname;
  return ['localhost', '127.0.0.1', '[::1]'].includes(host);
}

function limpiar(datos) {
  const out = {};
  COLECCIONES.forEach((c) => {
    out[c] = (Array.isArray(datos && datos[c]) ? datos[c] : []).filter((x) => esObjeto(x) && claveValida(x.id));
  });
  out.disponibilidad = esObjeto(datos && datos.disponibilidad) ? datos.disponibilidad : {};
  return out;
}

export function aplicarOps(datos, ops) {
  ops.forEach((op) => {
    if (!esObjeto(op)) return;
    if (op.col === 'disponibilidad') {
      if (!claveValida(op.ficha) || !claveValida(op.clave)) return;
      if (!Object.hasOwn(datos.disponibilidad, op.ficha)) datos.disponibilidad[op.ficha] = {};
      if (op.valor == null) delete datos.disponibilidad[op.ficha][op.clave];
      else datos.disponibilidad[op.ficha][op.clave] = op.valor;
      return;
    }
    if (!COLECCIONES.includes(op.col) || !claveValida(op.id)) return;
    const lista = datos[op.col];
    const i = lista.findIndex((x) => x.id === op.id);
    if (op.valor == null) {
      // Las reservas nunca se borran: cambian de estado.
      if (op.col === 'anotaciones' && i >= 0) lista.splice(i, 1);
    } else if (i >= 0) lista[i] = op.valor;
    else if (op.col === 'anotaciones') lista.push(op.valor);
    else lista.unshift(op.valor);
  });
  datos.notificaciones = datos.notificaciones.slice(0, MAX_NOTIFICACIONES);
  return datos;
}

async function leer() {
  const guardado = await caches.default.match(CLAVE);
  return guardado ? guardado.json() : { rev: 0, actualizadoEn: null, datos: null };
}

async function guardar(rev, datos) {
  const doc = { rev, actualizadoEn: new Date().toISOString(), datos };
  await caches.default.put(CLAVE, new Response(JSON.stringify(doc), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=31536000' }
  }));
  return doc;
}

export async function handleReservas(request) {
  if (!esLocal(request)) return responder({ disponible: false });
  const url = new URL(request.url);

  if (request.method === 'GET') {
    const doc = await leer();
    if (url.pathname.endsWith('/reservas.json')) {
      return new Response(JSON.stringify(doc, null, 2), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'content-disposition': 'attachment; filename="reservas.json"',
          'cache-control': 'no-store'
        }
      });
    }
    if (doc.rev > 0 && Number(url.searchParams.get('rev')) === doc.rev) {
      return responder({ disponible: true, rev: doc.rev, sinCambios: true });
    }
    return responder({ disponible: true, ...doc });
  }

  if (request.method !== 'POST') return responder({ error: 'Método no permitido.' }, 405);
  const origen = request.headers.get('origin');
  if (origen && origen !== url.origin) return responder({ error: 'Origen no permitido.' }, 403);
  if (!(request.headers.get('content-type') || '').includes('application/json')) return responder({ error: 'Se espera JSON.' }, 415);
  const texto = await request.text();
  if (texto.length > MAX_BYTES) return responder({ error: 'Documento demasiado grande.' }, 413);
  let cuerpo;
  try { cuerpo = JSON.parse(texto); } catch (_) { return responder({ error: 'JSON inválido.' }, 400); }
  if (!esObjeto(cuerpo)) return responder({ error: 'JSON inválido.' }, 400);

  return enTurno(async () => {
    const doc = await leer();
    if (esObjeto(cuerpo.reiniciar)) {
      return responder({ disponible: true, ...(await guardar(doc.rev + 1, limpiar(cuerpo.reiniciar))) });
    }
    if (esObjeto(cuerpo.inicial)) {
      // Solo el primer navegador aporta los datos de partida.
      if (doc.rev > 0) return responder({ disponible: true, ...doc });
      return responder({ disponible: true, ...(await guardar(1, limpiar(cuerpo.inicial))) });
    }
    if (!Array.isArray(cuerpo.ops)) return responder({ error: 'Faltan las operaciones.' }, 400);
    if (doc.rev === 0) return responder({ disponible: true, ...doc });
    return responder({ disponible: true, ...(await guardar(doc.rev + 1, aplicarOps(limpiar(doc.datos), cuerpo.ops))) });
  });
}
