/* ==========================================================================
   BioTour — Cliente de Google Calendar (frontend)
   --------------------------------------------------------------------------
   Habla con el Worker (/api/gcal/*). Si el backend NO está disponible
   (modo estático local, o integración no configurada en el servidor),
   degrada con elegancia: isAvailable() resuelve false y el panel sigue
   usando su modo simulado de siempre (emp.googleCalendar en localStorage).

   Nunca envía datos personales del cliente al feed iCal: solo rangos de
   fechas ocupadas con un título genérico ("No disponible").
   ========================================================================== */
(function (global) {
  'use strict';

  const API = {
    status: '/api/gcal/status',
    connect: '/api/gcal/connect',
    disconnect: '/api/gcal/disconnect',
    push: '/api/gcal/push',
    remove: '/api/gcal/delete',
    ical: '/api/gcal/ical'
  };

  let _availability = null; // Promise<boolean> cacheada

  // Tiempo máximo por petición: con señal débil una petición colgada dejaba
  // el calendario del panel en blanco indefinidamente.
  const REQUEST_TIMEOUT_MS = 8000;

  async function fetchJson(url, options) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS) : null;
    let resp;
    try {
      resp = await fetch(url, Object.assign({}, options, ctrl ? { signal: ctrl.signal } : {}));
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Google Calendar no respondió a tiempo. Revisa tu conexión e inténtalo de nuevo.');
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg = (data && data.error) || `Error ${resp.status}`;
      throw new Error(msg);
    }
    return data;
  }

  // ¿Hay backend configurado con la integración real activa?
  function isAvailable() {
    if (_availability) return _availability;
    _availability = (async () => {
      try {
        const data = await fetchJson(API.status);
        return Boolean(data && data.configured);
      } catch (_) {
        return false; // no hay Worker (estático) o falló → modo simulado
      }
    })();
    return _availability;
  }

  // Estado real por emprendedor (requiere backend).
  async function getStatus(empId) {
    return fetchJson(`${API.status}?emp=${encodeURIComponent(empId)}`);
  }

  // URL a la que redirigir para iniciar el consentimiento OAuth (lo hace el usuario).
  function getConnectUrl(empId, calendarId) {
    const q = new URLSearchParams({ emp: empId });
    if (calendarId) q.set('calendarId', calendarId);
    return `${API.connect}?${q.toString()}`;
  }

  async function disconnect(empId) {
    return fetchJson(API.disconnect, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ empId })
    });
  }

  // Empuja un evento a Google Calendar (BioTour → Google).
  // event: { summary, description, start, end, allDay, timeZone }
  async function pushEvent(empId, event, dedupeId) {
    return fetchJson(API.push, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ empId, event, dedupeId })
    });
  }

  // Quita de Google el evento de una reserva cancelada.
  async function deleteEvent(empId, dedupeId) {
    return fetchJson(API.remove, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ empId, dedupeId })
    });
  }

  // Publica el snapshot de disponibilidad para el feed iCal (solo fechas).
  async function publishIcal(empId, events) {
    return fetchJson(API.ical, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ empId, events })
    });
  }

  /* ---------- Helpers de construcción de eventos desde una reserva ---------- */

  // Convierte una reserva BioTour en el payload de evento (sin exponer de más).
  function reservaToEvent(reserva) {
    const esAlojamiento = reserva.modalidad === 'alojamiento';
    const summary = `Reserva BioTour · ${reserva.clienteNombre || 'Cliente'} (${reserva.codigo || ''})`;
    const descLines = [
      `Código: ${reserva.codigo || ''}`,
      reserva.clienteTelefono ? `Teléfono: ${reserva.clienteTelefono}` : '',
      reserva.tarifaTipo ? `Tarifa: ${reserva.tarifaTipo}` : '',
      `Total: $${Number(reserva.totalTransferir || 0).toLocaleString('es-CL')}`
    ].filter(Boolean);

    if (esAlojamiento) {
      return {
        summary,
        description: descLines.join('\n'),
        allDay: true,
        start: reserva.fechaInicio,
        end: reserva.fechaFin || reserva.fechaInicio
      };
    }
    // Experiencia / evento por bloque horario → evento con hora si se puede parsear.
    const times = parseBloque(reserva.bloqueHorario);
    if (times) {
      return {
        summary,
        description: descLines.join('\n'),
        allDay: false,
        start: `${reserva.fechaInicio}T${times.inicio}:00`,
        end: `${reserva.fechaInicio}T${times.fin}:00`,
        timeZone: 'America/Santiago'
      };
    }
    return { summary, description: descLines.join('\n'), allDay: true, start: reserva.fechaInicio, end: reserva.fechaInicio };
  }

  function parseBloque(bloque) {
    const m = String(bloque || '').match(/(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/);
    return m ? { inicio: m[1], fin: m[2] } : null;
  }

  // Construye la lista de eventos iCal (solo disponibilidad) desde reservas + bloqueos.
  function buildIcalEvents(reservas, disponibilidad) {
    const events = [];
    (reservas || []).forEach((r) => {
      if (r.estado !== 'Reservado' && r.estado !== 'Completada') return;
      const { allDay, start, end } = reservaToEvent(r);
      events.push({ uid: `res-${r.id}`, allDay, start, end, summary: 'No disponible' });
    });
    // Bloqueos manuales (día completo) → también se exportan como ocupado.
    Object.keys(disponibilidad || {}).forEach((key) => {
      const entry = disponibilidad[key];
      if (!entry || entry.estado !== 'manual') return;
      const iso = extractDateFromKey(key);
      if (iso) events.push({ uid: `blk-${key}`, allDay: true, start: iso, end: iso, summary: 'No disponible' });
    });
    return events;
  }

  function extractDateFromKey(key) {
    const m = String(key || '').match(/(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : null;
  }

  /* ---------- Generación de .ics en el navegador (fallback sin backend) ---------- */

  function icsEscape(t) {
    return String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }
  function icsDate(iso) { return String(iso || '').replace(/-/g, ''); }
  function icsDateTime(iso) { return String(iso || '').replace(/[-:]/g, ''); }
  function addDays(iso, n) {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function buildIcsText(events, empId) {
    const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0',
      'PRODID:-//BioTour Biobio//Disponibilidad//ES',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      `X-WR-CALNAME:BioTour ${icsEscape(empId || '')}`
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

  // Dispara la descarga de un .ics en el navegador.
  function downloadIcs(events, empId) {
    const text = buildIcsText(events, empId);
    const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biotour-${empId || 'disponibilidad'}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  global.BioTourGoogleCalendar = {
    isAvailable,
    getStatus,
    getConnectUrl,
    disconnect,
    pushEvent,
    deleteEvent,
    publishIcal,
    reservaToEvent,
    buildIcalEvents,
    buildIcsText,
    downloadIcs
  };
})(window);
