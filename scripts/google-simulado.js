'use strict';
/* Google simulado para pruebas locales.
   Imita las partes de Google que usa src/worker.js: pantalla de permisos, tokens,
   correo de la cuenta y eventos del calendario, con sus mismas reglas y errores.
   Muestra el calendario recibido en su página de inicio.
   Todo vive en memoria: al cerrar el proceso se borra. */

const http = require('node:http');
const crypto = require('node:crypto');

const CUENTA = 'emprendedor.prueba@gmail.example';
const LOCAL = /^(localhost|127\.0\.0\.1)$/;

function crearGoogleSimulado() {
  const codigos = new Map(); // code → { scope, redirectUri }
  const tokens = new Map(); // access_token → scope
  const refrescos = new Map(); // refresh_token → scope
  const eventos = new Map(); // `${calendario}/${id}` → evento
  const registro = [];

  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const nuevo = (p) => `${p}-${crypto.randomUUID()}`;

  function pagina(titulo, cuerpo, extra = '') {
    return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(titulo)}</title>${extra}<style>
      body{font-family:system-ui,sans-serif;margin:0;background:#f6f8fc;color:#1f1f1f}main{max-width:900px;margin:0 auto;padding:20px}
      .aviso{background:#fff4d6;border:1px solid #e0b84c;border-radius:8px;padding:10px 14px;margin-bottom:16px}
      .caja{background:#fff;border:1px solid #dadce0;border-radius:12px;padding:16px;margin-bottom:16px}
      h1{font-size:1.4rem}h2{font-size:1.1rem;margin:0 0 10px;text-transform:capitalize}
      .mes{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.mes b{font-size:.75rem;text-align:center;color:#5f6368}
      .dia{min-height:58px;border:1px solid #e8eaed;border-radius:6px;padding:4px;font-size:.75rem}
      .ev{display:block;background:#1a73e8;color:#fff;border-radius:4px;padding:2px 4px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      button{font:inherit;padding:10px 18px;border-radius:20px;border:1px solid #747775;background:#fff;cursor:pointer}button.si{background:#0b57d0;border-color:#0b57d0;color:#fff}
      li{margin-bottom:8px}small{color:#5f6368}</style></head><body><main><div class="aviso"><strong>Simulación local.</strong> Esto no es Google: es una cuenta ficticia para probar BioTour en tu equipo.</div>${cuerpo}</main></body></html>`;
  }

  // Días que ocupa un evento. En los de día completo el término es exclusivo, como en Google.
  function diasDe(ev) {
    if (ev.start.dateTime) return [ev.start.dateTime.slice(0, 10)];
    const dias = [];
    for (let d = new Date(`${ev.start.date}T12:00:00Z`); d.toISOString().slice(0, 10) < ev.end.date; d.setUTCDate(d.getUTCDate() + 1)) {
      dias.push(d.toISOString().slice(0, 10));
    }
    return dias;
  }

  function vistaCalendario() {
    const activos = [...eventos.values()]
      .filter((e) => e.status !== 'cancelled')
      .sort((a, b) => (a.start.date || a.start.dateTime).localeCompare(b.start.date || b.start.dateTime));
    const porDia = {};
    activos.forEach((e) => diasDe(e).forEach((d) => (porDia[d] = porDia[d] || []).push(e)));
    const meses = [...new Set(Object.keys(porDia).map((d) => d.slice(0, 7)))].sort();
    const mesesHtml = meses.map((m) => {
      const [a, mm] = m.split('-').map(Number);
      const vacios = (new Date(Date.UTC(a, mm - 1, 1)).getUTCDay() + 6) % 7;
      const total = new Date(Date.UTC(a, mm, 0)).getUTCDate();
      let celdas = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => `<b>${d}</b>`).join('') + '<span></span>'.repeat(vacios);
      for (let d = 1; d <= total; d++) {
        const evs = porDia[`${m}-${String(d).padStart(2, '0')}`] || [];
        celdas += `<div class="dia">${d}${evs.map((e) => `<span class="ev" title="${esc(e.summary)}">${esc((e.start.dateTime ? e.start.dateTime.slice(11, 16) + ' ' : '') + e.summary)}</span>`).join('')}</div>`;
      }
      const nombre = new Date(Date.UTC(a, mm - 1, 15)).toLocaleDateString('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      return `<div class="caja"><h2>${esc(nombre)}</h2><div class="mes">${celdas}</div></div>`;
    }).join('');
    return pagina('Calendario de prueba', `
      <h1>Calendario de ${esc(CUENTA)}</h1>
      <div class="caja"><h2>${activos.length} evento(s)</h2>${activos.length ? `<ul>${activos.map((e) => `<li><strong>${esc(e.summary)}</strong><br><small>${esc(e.start.date || e.start.dateTime)} → ${esc(e.end.date || e.end.dateTime)}<br>${esc(e.description).replace(/\n|&#10;/g, ' · ')}</small></li>`).join('')}</ul>` : '<p>Sin eventos todavía. Conecta el calendario en BioTour y confirma una reserva.</p>'}</div>
      ${mesesHtml}
      <div class="caja"><h2>Últimas peticiones recibidas</h2><ul>${registro.slice(-12).reverse().map((r) => `<li><small>${esc(r)}</small></li>`).join('') || '<li><small>Ninguna</small></li>'}</ul></div>
    `, '<meta http-equiv="refresh" content="3">');
  }

  function validarEvento(ev) {
    if (!ev || !ev.start || !ev.end) return 'Missing start or end time.';
    if (ev.id && !/^[a-v0-9]{5,1024}$/.test(ev.id)) return 'Invalid resource id value.';
    const a = ev.start.date || ev.start.dateTime;
    const b = ev.end.date || ev.end.dateTime;
    if (!a || !b || Boolean(ev.start.date) !== Boolean(ev.end.date)) return 'Invalid start time.';
    if (ev.start.date ? !/^\d{4}-\d{2}-\d{2}$/.test(a) : isNaN(new Date(a).getTime()) || isNaN(new Date(b).getTime())) return 'Invalid start time.';
    if (ev.start.date ? b <= a : b < a) return 'The specified time range is empty.';
    return '';
  }

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const ruta = url.pathname;
    const json = (status, data) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
    const html = (texto) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(texto); };
    const error = (status, mensaje) => json(status, { error: { code: status, message: mensaje } });
    let cuerpo = '';
    for await (const parte of req) cuerpo += parte;

    if (ruta === '/' && req.method === 'GET') return html(vistaCalendario());

    if (ruta === '/o/oauth2/v2/auth') {
      const destino = url.searchParams.get('redirect_uri') || '';
      let destinoUrl;
      try { destinoUrl = new URL(destino); } catch (_) { return error(400, 'redirect_uri_mismatch'); }
      if (!LOCAL.test(destinoUrl.hostname)) return error(400, 'redirect_uri_mismatch');
      const decision = url.searchParams.get('decision');
      const scope = url.searchParams.get('scope') || '';
      if (decision) {
        destinoUrl.searchParams.set('state', url.searchParams.get('state') || '');
        if (decision === 'permitir') {
          const code = nuevo('code');
          codigos.set(code, { scope, redirectUri: destino });
          destinoUrl.searchParams.set('code', code);
        } else {
          destinoUrl.searchParams.set('error', 'access_denied');
        }
        res.writeHead(302, { location: destinoUrl.toString() });
        return res.end();
      }
      const ocultos = [...url.searchParams].map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join('');
      return html(pagina('Permisos de prueba', `<div class="caja"><h1>BioTour quiere acceder a la cuenta de prueba</h1><p><strong>${esc(CUENTA)}</strong></p><p>Permisos solicitados:</p><ul>${scope.split(' ').map((s) => `<li>${esc(s.split('/').pop())}</li>`).join('')}</ul>
        <form method="get" action="/o/oauth2/v2/auth">${ocultos}<button name="decision" value="rechazar">Cancelar</button> <button class="si" name="decision" value="permitir">Permitir</button></form></div>`));
    }

    if (ruta === '/token' && req.method === 'POST') {
      const p = new URLSearchParams(cuerpo);
      let scope;
      if (p.get('grant_type') === 'authorization_code') {
        const c = codigos.get(p.get('code'));
        codigos.delete(p.get('code')); // cada código sirve una sola vez
        if (!c || c.redirectUri !== p.get('redirect_uri')) return json(400, { error: 'invalid_grant' });
        scope = c.scope;
      } else {
        scope = refrescos.get(p.get('refresh_token'));
        if (scope === undefined) return json(400, { error: 'invalid_grant' });
      }
      const access = nuevo('access');
      tokens.set(access, scope);
      const salida = { access_token: access, expires_in: 3600, scope, token_type: 'Bearer' };
      if (p.get('grant_type') === 'authorization_code') {
        salida.refresh_token = nuevo('refresh');
        refrescos.set(salida.refresh_token, scope);
      }
      return json(200, salida);
    }

    if (ruta === '/revoke') {
      refrescos.delete(url.searchParams.get('token'));
      tokens.clear();
      return json(200, {});
    }

    const scope = tokens.get(String(req.headers.authorization || '').replace(/^Bearer /, ''));
    if (ruta === '/oauth2/v2/userinfo') {
      return scope && scope.includes('userinfo.email') ? json(200, { email: CUENTA }) : error(401, 'Request is missing required authentication credential.');
    }

    const m = ruta.match(/^\/calendar\/v3\/calendars\/([^/]+)\/events(?:\/([^/]+))?$/);
    if (!m) return error(404, 'Not Found');
    if (scope === undefined) return error(401, 'Invalid Credentials');
    if (!scope.includes('calendar.events')) return error(403, 'Insufficient Permission');
    const calendario = decodeURIComponent(m[1]);
    const anotar = (status, ev) => registro.push(`${new Date().toLocaleTimeString('es-CL')} · ${req.method} · ${status}${ev ? ` · ${ev.summary}` : ''}`);

    if (!m[2] && req.method === 'GET') {
      return json(200, { items: [...eventos].filter(([k, e]) => k.startsWith(`${calendario}/`) && e.status !== 'cancelled').map(([, e]) => e) });
    }
    if ((!m[2] && req.method === 'POST') || (m[2] && req.method === 'PUT')) {
      let ev;
      try { ev = JSON.parse(cuerpo); } catch (_) { return error(400, 'Parse Error'); }
      const falla = validarEvento(ev);
      if (falla) { anotar(400, ev); return error(400, falla); }
      const id = m[2] || ev.id || crypto.randomUUID().replace(/-/g, '');
      const clave = `${calendario}/${id}`;
      // Como en Google, el id queda ocupado incluso si el evento fue borrado.
      if (req.method === 'POST' && eventos.has(clave)) { anotar(409, ev); return error(409, 'The requested identifier already exists.'); }
      if (req.method === 'PUT' && !eventos.has(clave)) { anotar(404, ev); return error(404, 'Not Found'); }
      const guardado = { ...ev, id, status: ev.status || 'confirmed', htmlLink: `http://${req.headers.host}/` };
      eventos.set(clave, guardado);
      anotar(200, guardado);
      return json(200, guardado);
    }
    if (m[2] && req.method === 'DELETE') {
      const ev = eventos.get(`${calendario}/${m[2]}`);
      if (!ev) { anotar(404); return error(404, 'Not Found'); }
      if (ev.status === 'cancelled') { anotar(410, ev); return error(410, 'Resource has been deleted'); }
      ev.status = 'cancelled';
      anotar(204, ev);
      res.writeHead(204);
      return res.end();
    }
    return error(405, 'Method Not Allowed');
  });
}

module.exports = { crearGoogleSimulado, CUENTA };
