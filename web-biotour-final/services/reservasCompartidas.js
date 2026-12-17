/* ==========================================================================
   BioTour — Reservas compartidas entre navegadores (modo local)
   --------------------------------------------------------------------------
   Con el servidor local (`npx wrangler dev`), el Worker guarda las reservas en un JSON común. Este
   archivo envía los cambios de este navegador y trae los de los demás.
   En la web publicada queda inactivo y todo sigue en localStorage.
   ========================================================================== */
(function (global) {
  'use strict';

  const API = '/api/reservas';
  const COLA_KEY = 'biotour_reservas_cola_v1';
  const CADA_MS = 3000;
  const ESPERA_MS = 4000;
  const EVENTO = 'biotour:datos-actualizados';

  let activo = false;
  let rev = 0;
  let enCurso = null;
  let tienda = null; // { leer(), aplicar(datos, colaPendiente) } — lo entrega biotourStore.js

  const esLocal = () => Boolean(global.location) && ['localhost', '127.0.0.1', '[::1]'].includes(global.location.hostname);

  function leerCola() {
    try { return JSON.parse(global.localStorage.getItem(COLA_KEY)) || []; } catch (_) { return []; }
  }
  function guardarCola(cola) {
    try { global.localStorage.setItem(COLA_KEY, JSON.stringify(cola)); } catch (_) { /* sin espacio */ }
  }

  async function pedir(cuerpo) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ESPERA_MS);
    try {
      const res = await global.fetch(cuerpo ? API : `${API}?rev=${rev}`, {
        signal: ctrl.signal,
        ...(cuerpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) } : {})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function recibir(doc) {
    if (!doc || doc.sinCambios || !doc.datos) return;
    rev = doc.rev;
    if (tienda.aplicar(doc.datos, leerCola())) avisar();
  }

  function avisar() {
    global.dispatchEvent(new CustomEvent(EVENTO));
  }

  async function ciclo() {
    const enviar = leerCola();
    let doc = await pedir(enviar.length ? { ops: enviar } : null);
    if (doc.disponible && doc.rev === 0) {
      // Primer uso, o alguien borró el almacén local: este navegador aporta los datos.
      doc = await pedir({ inicial: tienda.leer() });
    }
    if (enviar.length) {
      const enviadas = new Set(enviar.map((o) => o.uid));
      guardarCola(leerCola().filter((o) => !enviadas.has(o.uid)));
    }
    recibir(doc);
  }

  // Si ya hay una sincronización en marcha, espera y hace otra: así incluye los últimos cambios.
  async function sincronizar() {
    if (!activo) return false;
    while (enCurso) await enCurso;
    enCurso = ciclo().then(() => true, () => false);
    const ok = await enCurso;
    enCurso = null;
    return ok;
  }

  const Compartidas = {
    EVENTO,
    estaActivo: () => activo,

    async iniciar(conexionTienda) {
      tienda = conexionTienda;
      if (activo || !esLocal() || typeof global.fetch !== 'function') return activo;
      try {
        const doc = await pedir(null);
        if (!doc.disponible) { guardarCola([]); return false; }
        activo = true;
        await sincronizar();
        setInterval(() => { if (!document.hidden) sincronizar(); }, CADA_MS);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
      } catch (_) {
        activo = false; // sin Worker: sigue en localStorage
      }
      return activo;
    },

    registrar(ops) {
      if (!activo || !ops.length) return;
      const marca = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      guardarCola(leerCola().concat(ops.map((op, i) => ({ ...op, uid: `${marca}-${i}` }))));
      setTimeout(sincronizar, 0);
    },

    sincronizar,

    async reiniciar(datos) {
      if (!activo) return;
      guardarCola([]);
      recibir(await pedir({ reiniciar: datos }));
    }
  };

  global.BioTourCompartidas = Compartidas;
})(window);
