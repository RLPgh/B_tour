/* ==========================================================================
   BioTour — Live Supabase REST / Auth / Storage Client (Zero External CDN)
   Keeps strict CSP (script-src 'self') using native fetch() directly against
   Supabase PostgREST, GoTrue Auth, and Storage endpoints.
   ========================================================================== */

(function (global) {
  'use strict';

  const SESSION_STORAGE_KEY = 'biotour_sb_session_v1';
  const PLACEHOLDER_KEY = 'PEGA_AQUI_TU_ANON_O_PUBLISHABLE_KEY';

  function getConfig() {
    const cfg = global.BIOTOUR_SUPABASE_CONFIG || {};
    return {
      url: String(cfg.url || '').replace(/\/+$/, ''),
      anonKey: String(cfg.anonKey || '').trim(),
      publicBucket: String(cfg.publicBucket || 'biotour-multimedia-publico').trim(),
      privateBucket: String(cfg.privateBucket || 'biotour-comprobantes-privado').trim()
    };
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(
      cfg.url.startsWith('https://') &&
      cfg.anonKey &&
      cfg.anonKey !== PLACEHOLDER_KEY &&
      cfg.anonKey.length >= 20
    );
  }

  function getSession() {
    try {
      const raw = global.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.accessToken !== 'string' || !parsed.user || !parsed.user.id) {
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveSession(data) {
    if (!data || !data.access_token || !data.user || !data.user.id) return null;
    const safeSession = {
      accessToken: data.access_token,
      expiresAt: data.expires_at ? Number(data.expires_at) : null,
      user: {
        id: String(data.user.id),
        email: String(data.user.email || ''),
        appRole: String((data.user.app_metadata && data.user.app_metadata.app_role) || '')
      }
    };
    try {
      global.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeSession));
    } catch (_err) {
      // Ignore storage quota errors in restricted browsing modes
    }
    return safeSession;
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_err) {
      // Ignore
    }
  }

  function buildHeaders(useAuthToken, extra) {
    const cfg = getConfig();
    const session = useAuthToken ? getSession() : null;
    const bearer = session && session.accessToken ? session.accessToken : cfg.anonKey;
    return Object.assign(
      {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + bearer,
        'Content-Type': 'application/json'
      },
      extra || {}
    );
  }

  async function requestJson(path, options) {
    const cfg = getConfig();
    if (!isConfigured()) {
      return { ok: false, status: 0, error: 'Supabase anon/publishable key is not configured yet.' };
    }
    const opts = options || {};
    const url = cfg.url + path;
    try {
      const res = await global.fetch(url, {
        method: opts.method || 'GET',
        headers: buildHeaders(opts.useAuth !== false, opts.headers),
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_parseErr) {
        data = text;
      }
      if (!res.ok) {
        const msg =
          (data && (data.msg || data.message || data.error_description || data.error)) ||
          'HTTP ' + res.status;
        return { ok: false, status: res.status, error: String(msg), data: data };
      }
      return { ok: true, status: res.status, data: data };
    } catch (err) {
      return { ok: false, status: 0, error: err && err.message ? err.message : 'Network error' };
    }
  }

  async function checkConnection() {
    if (!isConfigured()) {
      return {
        configured: false,
        ok: false,
        planes: [],
        fichas: [],
        pagosAnonVisible: 0,
        error: 'Falta pegar la anon/publishable key en services/supabaseConfig.js'
      };
    }

    const [planesRes, fichasRes, pagosRes] = await Promise.all([
      requestJson('/rest/v1/planes_suscripcion?select=id,nombre,precio_clp,activo&activo=eq.true&order=id.asc', { useAuth: false }),
      requestJson('/rest/v1/fichas?select=id,titulo,comuna,tipo,es_empresa,unidades_iniciales,unidades_actuales&estado=eq.publicado&order=id.asc', { useAuth: false }),
      requestJson('/rest/v1/pagos?select=id_pago,reserva_codigo,metodo,monto_total_clp', { useAuth: false })
    ]);

    const ok = planesRes.ok && fichasRes.ok && pagosRes.ok;
    const planes = Array.isArray(planesRes.data) ? planesRes.data : [];
    const fichas = Array.isArray(fichasRes.data) ? fichasRes.data : [];
    const pagosAnon = Array.isArray(pagosRes.data) ? pagosRes.data : [];

    return {
      configured: true,
      ok: ok,
      planes: planes,
      fichas: fichas,
      planesCount: planes.length,
      fichasCount: fichas.length,
      pagosAnonVisible: pagosAnon.length,
      error: ok ? null : (planesRes.error || fichasRes.error || pagosRes.error || 'Error de conexión')
    };
  }

  async function signUp(email, password) {
    const res = await requestJson('/auth/v1/signup', {
      method: 'POST',
      useAuth: false,
      body: { email: String(email || '').trim(), password: String(password || '') }
    });
    if (res.ok && res.data && res.data.access_token) {
      saveSession(res.data);
    }
    return res;
  }

  async function signIn(email, password) {
    const res = await requestJson('/auth/v1/token?grant_type=password', {
      method: 'POST',
      useAuth: false,
      body: { email: String(email || '').trim(), password: String(password || '') }
    });
    if (res.ok && res.data && res.data.access_token) {
      saveSession(res.data);
    }
    return res;
  }

  async function signOut() {
    const session = getSession();
    if (session && session.accessToken) {
      await requestJson('/auth/v1/logout', { method: 'POST', useAuth: true });
    }
    clearSession();
    return { ok: true };
  }

  async function sendEmailOtp(email) {
    return requestJson('/auth/v1/otp', {
      method: 'POST',
      useAuth: false,
      body: { email: String(email || '').trim(), create_user: false }
    });
  }

  async function verifyEmailOtp(email, token) {
    const res = await requestJson('/auth/v1/verify', {
      method: 'POST',
      useAuth: false,
      body: {
        email: String(email || '').trim(),
        token: String(token || '').trim(),
        type: 'email'
      }
    });
    if (res.ok && res.data && res.data.access_token) {
      saveSession(res.data);
    }
    return res;
  }

  async function listMyPagos() {
    return requestJson(
      '/rest/v1/pagos?select=id_pago,reserva_codigo,metodo,monto_neto_clp,iva_clp,comision_pasarela_clp,monto_total_clp,estado_validacion,creado_en&order=creado_en.desc&limit=10',
      { useAuth: true }
    );
  }

  async function createTestPago(metodo) {
    const session = getSession();
    if (!session || !session.user || !session.user.id) {
      return { ok: false, status: 401, error: 'Inicia sesión en Supabase Auth primero para insertar un pago protegido por RLS.' };
    }
    const allowedMetodo = ['mercadopago', 'kushki', 'transferencia'].includes(metodo) ? metodo : 'mercadopago';
    const neto = 50000;
    const iva = Math.round(neto * 0.19);
    const subtotal = neto + iva;
    const comision = allowedMetodo === 'transferencia' ? 0 : Math.round(subtotal * 0.02);
    const total = subtotal + comision;
    const codigo = 'BT-LIVE-' + Date.now().toString().slice(-6);

    return requestJson('/rest/v1/pagos', {
      method: 'POST',
      useAuth: true,
      headers: { Prefer: 'return=representation' },
      body: {
        reserva_codigo: codigo,
        viajero_uid: session.user.id,
        emprendedor_uid: '11111111-1111-1111-1111-111111111111',
        pago_servicio: 'reserva',
        metodo: allowedMetodo,
        monto_neto_clp: neto,
        iva_clp: iva,
        comision_pasarela_clp: comision,
        monto_total_clp: total,
        estado_validacion: allowedMetodo === 'transferencia' ? 'en_revision_dia_siguiente' : 'validado_inmediato',
        referencia_externa: 'web-live-test-' + codigo
      }
    });
  }

  async function syncReservaPago(reserva, metodo) {
    const session = getSession();
    if (!isConfigured() || !session || !session.user || !session.user.id || !reserva) {
      return { ok: false, skipped: true };
    }
    const allowedMetodo = ['mercadopago', 'kushki', 'transferencia'].includes(metodo) ? metodo : 'transferencia';
    const totalFinal = Math.max(1000, Math.round(Number(reserva.totalTransferir) || 50000));
    const comision = allowedMetodo === 'transferencia' ? 0 : Math.max(0, Math.round(Number(reserva.recargoPasarela) || 0));
    const baseConIva = Math.max(0, totalFinal - comision);
    const neto = Math.round(baseConIva / 1.19);
    const iva = Math.max(0, baseConIva - neto);

    return requestJson('/rest/v1/pagos', {
      method: 'POST',
      useAuth: true,
      headers: { Prefer: 'return=representation' },
      body: {
        reserva_codigo: String(reserva.codigo || ('BT-' + Date.now().toString().slice(-6))),
        viajero_uid: session.user.id,
        emprendedor_uid: '11111111-1111-1111-1111-111111111111',
        pago_servicio: 'reserva',
        metodo: allowedMetodo,
        monto_neto_clp: neto,
        iva_clp: iva,
        comision_pasarela_clp: comision,
        monto_total_clp: totalFinal,
        estado_validacion: allowedMetodo === 'transferencia' ? 'en_revision_dia_siguiente' : 'validado_inmediato',
        referencia_externa: 'biotour-web-' + String(reserva.codigo || Date.now())
      }
    });
  }

  function getPublicStorageUrl(storageKey) {
    const cfg = getConfig();
    if (!cfg.url || !storageKey) return '';
    const cleanKey = String(storageKey).replace(/^\/+/, '');
    return cfg.url + '/storage/v1/object/public/' + encodeURIComponent(cfg.publicBucket) + '/' + cleanKey;
  }

  global.BioTourSupabase = {
    getConfig: getConfig,
    isConfigured: isConfigured,
    getSession: getSession,
    clearSession: clearSession,
    checkConnection: checkConnection,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    sendEmailOtp: sendEmailOtp,
    verifyEmailOtp: verifyEmailOtp,
    listMyPagos: listMyPagos,
    createTestPago: createTestPago,
    syncReservaPago: syncReservaPago,
    getPublicStorageUrl: getPublicStorageUrl
  };
})(window);
