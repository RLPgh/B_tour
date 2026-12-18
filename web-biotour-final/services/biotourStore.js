/* ==========================================================================
   BioTour — Capa de Persistencia Local (Store v6)
   - IndexedDB (`biotour_media_db`): Blobs reales de fotos, videos y vouchers
   - localStorage (`biotour_state_v6`): Entidades relacionales, planes y reglas
   ========================================================================== */

(function (global) {
  'use strict';

  const STATE_KEY = 'biotour_state_v14';
  const DB_NAME = 'biotour_media_db';
  const DB_VERSION = 1;
  const BLOB_STORE = 'media_blobs';

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;   // 5 MB
  const MAX_VIDEO_BYTES = 30 * 1024 * 1024;  // 30 MB
  const MAX_VOUCHER_BYTES = 5 * 1024 * 1024; // 5 MB
  const SLA_MEDIA_HOURS = 24;
  const TRANSFER_HOLD_MINUTES = 15;

  const SECCIONES_GALERIA = [
    { key: 'alojamiento', label: 'Hospedaje' },
    { key: 'experiencia', label: 'Experiencias y servicios' },
    { key: 'instalaciones', label: 'Instalaciones' }
  ];

  const COMUNAS_BIOBIO = [
    'Los Ángeles',
    'Antuco',
    'Cabrero',
    'Laja',
    'Mulchén',
    'Nacimiento',
    'Negrete',
    'Quilaco',
    'Quilleco',
    'San Rosendo',
    'Santa Bárbara',
    'Tucapel',
    'Yumbel',
    'Alto Biobío'
  ];

  const TIPOS_EVENTO_DIA = [
    'Tinajas y Spa',
    'Piscinas y Quinchos',
    'Aventura y Rafting',
    'Trekking y Senderos',
    'Canopy y Cabalgatas',
    'Gastronomía Local',
    'Paseos y Eventos',
    'Turismo Cultural y Rural'
  ];

  const POLITICAS_CANCELACION = [
    {
      key: 'flexible',
      nombre: 'Política flexible',
      nombreCorto: 'Flexible',
      descripcion: 'Mayor flexibilidad para el viajero, favoreciendo la confianza y la decisión de reserva.',
      resumen: '1 día o más de anticipación: 100% devolución · Menos de 24 horas: 0% sin devolución.',
      tramos: [
        { plazo: '1 día o más de anticipación', pct: 100, detalle: 'Devolución total de la reserva' },
        { plazo: 'Menos de 24 horas', pct: 0, detalle: 'Sin devolución' }
      ]
    },
    {
      key: 'moderada',
      nombre: 'Política moderada',
      nombreCorto: 'Moderada',
      descripcion: 'Equilibrio entre la flexibilidad del viajero y la planificación del prestador turístico.',
      resumen: '5 días o más: 100% · Entre 1 y menos de 5 días: 50% · Menos de 24 horas: 0%.',
      tramos: [
        { plazo: '5 días o más de anticipación', pct: 100, detalle: 'Devolución total de la reserva' },
        { plazo: 'Entre 1 y menos de 5 días', pct: 50, detalle: 'Devolución del 50% de la reserva' },
        { plazo: 'Menos de 24 horas', pct: 0, detalle: 'Sin devolución' }
      ]
    },
    {
      key: 'estricta',
      nombre: 'Política estricta',
      nombreCorto: 'Estricta',
      descripcion: 'Mayor protección para el prestador turístico frente a cancelaciones cercanas a la fecha reservada.',
      resumen: '14 días o más: 100% · Entre 7 y menos de 14 días: 50% · Menos de 7 días: 0%.',
      tramos: [
        { plazo: '14 días o más de anticipación', pct: 100, detalle: 'Devolución total de la reserva' },
        { plazo: 'Entre 7 y menos de 14 días', pct: 50, detalle: 'Devolución del 50% de la reserva' },
        { plazo: 'Menos de 7 días', pct: 0, detalle: 'Sin devolución' }
      ]
    }
  ];

  const REFUND_SLAS = {
    respuestaCancelacionHoras: 24,
    reembolsoDiasHabiles: 3,
    incidenciasHoras: 48,
    graciaSuscripcionDias: 5,
    devolucionSuscripcionDiasHabiles: 5,
    ventanaEvaluacionDias: 30,
    reincorporacionMinDias: 30,
    reincorporacionResolucionDiasHabiles: 10,
    reincorporacionSeguimientoDias: 90
  };

  const CALIFICACION_GENERAL_ESCALA = [
    { valor: 5, etiqueta: 'Excelente', descripcion: 'Superó las expectativas.' },
    { valor: 4, etiqueta: 'Muy bueno', descripcion: 'Cumplió satisfactoriamente las expectativas.' },
    { valor: 3, etiqueta: 'Aceptable', descripcion: 'Cumplió parcialmente las expectativas.' },
    { valor: 2, etiqueta: 'Deficiente', descripcion: 'Presentó deficiencias importantes.' },
    { valor: 1, etiqueta: 'Muy deficiente', descripcion: 'La experiencia fue insatisfactoria.' }
  ];

  const CRITERIOS_ESPECIFICOS = [
    { key: 'atencion', titulo: 'Atención y hospitalidad', descripcion: 'Amabilidad, disposición y trato recibido.' },
    { key: 'limpieza', titulo: 'Limpieza y mantenimiento', descripcion: 'Estado de las instalaciones y equipamiento.' },
    { key: 'cumplimiento', titulo: 'Cumplimiento de lo ofrecido', descripcion: 'Correspondencia entre la publicación y el servicio recibido.' },
    { key: 'seguridad', titulo: 'Calidad y seguridad', descripcion: 'Condiciones en las que se desarrolla el servicio.' },
    { key: 'precioCalidad', titulo: 'Relación precio-calidad', descripcion: 'Valor percibido respecto al precio pagado.' }
  ];

  const RANGOS_CALIFICACION_BIOTOUR = [
    { min: 4.5, max: 5.0, rango: '4,5 a 5,0', etiqueta: 'Excelente', bandKey: 'excelente', descripcion: 'Experiencias de alta calidad y satisfacción.' },
    { min: 4.0, max: 4.4999, rango: '4,0 a 4,4', etiqueta: 'Muy bueno', bandKey: 'muy-bueno', descripcion: 'Servicios con un alto nivel de satisfacción.' },
    { min: 3.0, max: 3.9999, rango: '3,0 a 3,9', etiqueta: 'Bueno', bandKey: 'bueno', descripcion: 'Servicios satisfactorios con oportunidades de mejora.' },
    { min: 2.0, max: 2.9999, rango: '2,0 a 2,9', etiqueta: 'Regular', bandKey: 'regular', descripcion: 'Servicios que presentan deficiencias importantes.' },
    { min: 1.0, max: 1.9999, rango: '1,0 a 1,9', etiqueta: 'Deficiente', bandKey: 'deficiente', descripcion: 'Servicios con un bajo nivel de satisfacción.' }
  ];

  const ESTADOS_PERMANENCIA = [
    { key: 'activo_destacado', rango: '4,5 – 5,0 ★', nivel: 'Excelente', estado: 'Activo destacado', badgeClass: 'badge-ok' },
    { key: 'activo', rango: '4,0 – 4,4 ★', nivel: 'Muy bueno', estado: 'Activo', badgeClass: 'badge-info' },
    { key: 'en_observacion', rango: '3,0 – 3,9 ★', nivel: 'Bueno', estado: 'En observación', badgeClass: 'badge-warn' },
    { key: 'suspension', rango: 'Inferior a 3,0 ★', nivel: 'Regular o deficiente', estado: 'Suspensión*', badgeClass: 'badge-danger' }
  ];

  function getRatingRangeInfo(avgReal, count) {
    const total = Number(count) || 0;
    if (total <= 0) {
      return {
        sinEvaluaciones: true,
        badgeNuevo: 'Nuevo en BioTour',
        textoSinEvaluaciones: 'Sin evaluaciones todavía',
        etiqueta: 'Nuevo en BioTour',
        bandKey: 'nuevo',
        descripcion: 'Emprendimiento nuevo sin evaluaciones verificadas todavía.',
        promedioTexto: null,
        promedioReal: null,
        total: 0
      };
    }
    const avg = Number(avgReal) || 0;
    const match =
      RANGOS_CALIFICACION_BIOTOUR.find((r) => avg >= r.min && avg <= r.max) ||
      (avg >= 4.5 ? RANGOS_CALIFICACION_BIOTOUR[0] : RANGOS_CALIFICACION_BIOTOUR[RANGOS_CALIFICACION_BIOTOUR.length - 1]);
    return {
      sinEvaluaciones: false,
      badgeNuevo: null,
      textoSinEvaluaciones: null,
      etiqueta: match.etiqueta,
      bandKey: match.bandKey,
      descripcion: match.descripcion,
      promedioTexto: avg.toFixed(1).replace('.', ','),
      promedioReal: avg,
      total
    };
  }

  const memoryBlobs = new Map();
  const objectUrlCache = new Map();
  let dbPromise = null;

  /* ---------- SHA-256 determinístico para Lista Negra (Ley 21.719) ---------- */
  function sha256Hex(message) {
    const utf8 = unescape(encodeURIComponent(String(message || '').trim().toLowerCase()));
    const words = [];
    for (let i = 0; i < utf8.length; i += 1) {
      words[i >> 2] |= utf8.charCodeAt(i) << (24 - (i % 4) * 8);
    }
    const bitLen = utf8.length * 8;
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));

    for (let i = 0; i < words.length; i += 16) {
      const W = new Array(64);
      for (let t = 0; t < 16; t += 1) W[t] = words[i + t] || 0;
      for (let t = 16; t < 64; t += 1) {
        const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
        const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t += 1) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H = [
        (H[0] + a) | 0, (H[1] + b) | 0, (H[2] + c) | 0, (H[3] + d) | 0,
        (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0
      ];
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function maskEmail(email) {
    const clean = String(email || '').trim();
    const parts = clean.split('@');
    if (parts.length !== 2) return clean.slice(0, 2) + '***';
    const user = parts[0];
    return `${user.slice(0, Math.min(2, user.length))}***@${parts[1]}`;
  }

  /* ---------- Utilidades de fecha, temporada e ID ---------- */
  function isoDateOffset(daysOffset, fromIso) {
    const d = fromIso ? new Date(fromIso + 'T12:00:00') : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().slice(0, 10);
  }

  function daysBetween(startIso, endIso) {
    const a = new Date(startIso + 'T12:00:00');
    const b = new Date(endIso + 'T12:00:00');
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
    return Math.round((b - a) / 86400000);
  }

  function datesBetween(startStr, endStr) {
    const dates = [];
    const start = new Date(startStr + 'T12:00:00');
    const end = new Date(endStr + 'T12:00:00');
    if (isNaN(start.getTime())) return dates;
    if (isNaN(end.getTime()) || end <= start) {
      dates.push(startStr);
      return dates;
    }
    const cursor = new Date(start);
    while (cursor < end) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    if (dates.length === 0) dates.push(startStr);
    return dates;
  }

  function formatMMDDLabel(mmdd) {
    if (!mmdd || mmdd.length < 5) return mmdd || '';
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const parts = mmdd.split('-');
    const m = Math.max(1, Math.min(12, Number(parts[0]) || 1));
    const d = String(parts[1] || '01').padStart(2, '0');
    return `${d} ${meses[m - 1]}`;
  }

  function isDateInMMDDWindow(isoDate, inicioMMDD, finMMDD) {
    if (!isoDate || !inicioMMDD || !finMMDD) return false;
    const mmdd = isoDate.slice(5, 10);
    if (inicioMMDD <= finMMDD) {
      return mmdd >= inicioMMDD && mmdd <= finMMDD;
    }
    return mmdd >= inicioMMDD || mmdd <= finMMDD;
  }

  function normalizeMetodosFechas(onboarding) {
    if (!onboarding) return ['cuaderno'];
    if (Array.isArray(onboarding.metodosFechas) && onboarding.metodosFechas.length > 0) {
      return onboarding.metodosFechas.filter((m) => ['cuaderno', 'google', 'booking'].includes(m));
    }
    if (typeof onboarding.metodoFechas === 'string' && onboarding.metodoFechas.trim()) {
      return [onboarding.metodoFechas.trim()];
    }
    return ['cuaderno'];
  }

  function normalizeSeccionGaleriaKey(key) {
    if (key === 'cabanas' || key === 'alojamiento') return 'alojamiento';
    if (key === 'tinajas_piscina' || key === 'eventos_entorno' || key === 'experiencia') return 'experiencia';
    if (key === 'general' || key === 'instalaciones') return 'instalaciones';
    return 'instalaciones';
  }

  function getSeccionGaleriaLabel(key) {
    const norm = normalizeSeccionGaleriaKey(key);
    const found = SECCIONES_GALERIA.find((s) => s.key === norm);
    return found ? found.label : 'Instalaciones';
  }

  function getCancellationPolicyInfo(key) {
    return POLITICAS_CANCELACION.find((p) => p.key === key) || POLITICAS_CANCELACION[0];
  }

  function montoPagado(reserva) {
    return Number(reserva && (reserva.montoRealRecibido != null ? reserva.montoRealRecibido : reserva.totalTransferir)) || 0;
  }

  // Lo pagado sin la comisión de la pasarela (2%). Si cancela el viajero, la comisión no se devuelve;
  // si cancela el prestador, se devuelve todo lo pagado (montoPagado).
  function montoSinComision(reserva) {
    return Math.max(0, montoPagado(reserva) - (Number(reserva && reserva.recargoPasarela) || 0));
  }

  // Calcula el reembolso aplicable a una reserva según su política y la anticipación
  // con que se solicita la cancelación (T&C Viajeros §9 / Prestadores §11).
  // El porcentaje se aplica sobre lo pagado, sin la comisión de la pasarela (ver montoSinComision).
  function computeRefundDetail(reserva, nowDate) {
    const now = nowDate ? new Date(nowDate) : new Date();
    const policyKey = (reserva && reserva.politicaCancelacion) || 'flexible';
    const policy = getCancellationPolicyInfo(policyKey);
    // Hora de inicio del servicio (check-in por defecto 14:00; si hay bloque horario, su hora)
    let startHour = 14;
    const m = String(reserva && reserva.bloqueHorario || '').match(/(\d{2}):(\d{2})/);
    if (m) startHour = Number(m[1]);
    const start = new Date(((reserva && reserva.fechaInicio) || '') + 'T00:00:00');
    if (!isNaN(start.getTime())) start.setHours(startHour, 0, 0, 0);
    const horas = isNaN(start.getTime()) ? 0 : (start - now) / 3600000;

    const base = montoSinComision(reserva);

    let pct = 0;
    let tramoLabel = 'Menos del plazo mínimo';
    if (policyKey === 'flexible') {
      if (horas >= 24) { pct = 100; tramoLabel = '1 día o más de anticipación'; }
      else { pct = 0; tramoLabel = 'Menos de 24 horas'; }
    } else if (policyKey === 'moderada') {
      if (horas >= 120) { pct = 100; tramoLabel = '5 días o más de anticipación'; }
      else if (horas >= 24) { pct = 50; tramoLabel = 'Entre 1 y menos de 5 días'; }
      else { pct = 0; tramoLabel = 'Menos de 24 horas'; }
    } else { // estricta
      if (horas >= 336) { pct = 100; tramoLabel = '14 días o más de anticipación'; }
      else if (horas >= 168) { pct = 50; tramoLabel = 'Entre 7 y menos de 14 días'; }
      else { pct = 0; tramoLabel = 'Menos de 7 días'; }
    }
    const noShow = horas < 0;
    if (noShow) { pct = 0; tramoLabel = 'Servicio ya iniciado / no presentación (sin devolución)'; }

    return {
      policyKey,
      policyNombre: policy.nombre,
      horasAnticipacion: Math.round(horas),
      pct,
      base,
      montoDevolucion: Math.round(base * pct / 100),
      tramoLabel,
      noShow
    };
  }

  function getMediaSlaInfo(mediaItem) {
    const createdMs = mediaItem && mediaItem.createdAt ? new Date(mediaItem.createdAt).getTime() : Date.now();
    const venceMs =
      mediaItem && mediaItem.moderacionVenceEn
        ? new Date(mediaItem.moderacionVenceEn).getTime()
        : createdMs + SLA_MEDIA_HOURS * 3600 * 1000;
    const diffMs = venceMs - Date.now();
    const hoursRemaining = Math.ceil(diffMs / 3600000);
    const expired = diffMs <= 0;
    const label = expired
      ? 'Plazo 24 h vencido'
      : `Quedan ${Math.max(1, hoursRemaining)} h (máx. 24 h)`;
    return {
      venceEnIso: new Date(venceMs).toISOString(),
      hoursRemaining,
      expired,
      label
    };
  }

  function makeAvailabilityKey(dateStr, bloqueHorario, unitId = null) {
    if (!dateStr) return '';
    const cleanSlot = (bloqueHorario || '').trim();
    const baseKey = !cleanSlot || cleanSlot === 'Día completo' || cleanSlot === 'all'
      ? dateStr
      : `${dateStr}__${cleanSlot}`;
    const cleanUnit = (unitId || '').trim();
    if (!cleanUnit || cleanUnit === 'all') {
      return baseKey;
    }
    return `u:${cleanUnit}|${baseKey}`;
  }

  function isSlotEntryBlocked(entry) {
    return Boolean(
      entry && (entry.estado === 'ocupado' || entry.estado === 'manual' || entry.estado === 'pendiente')
    );
  }

  function isDateOrSlotBlocked(dispMap, dateStr, bloqueHorario, unitId = null) {
    if (!dispMap || !dateStr) return false;
    const wholeDay = dispMap[dateStr];
    if (wholeDay && wholeDay.estado === 'manual') return true;
    if (unitId && unitId !== 'all') {
      const unitWhole = dispMap[makeAvailabilityKey(dateStr, null, unitId)];
      const unitSlotKey = makeAvailabilityKey(dateStr, bloqueHorario, unitId);
      if (unitSlotKey !== makeAvailabilityKey(dateStr, null, unitId)) {
        if (unitWhole && unitWhole.estado === 'manual') return true;
        if (isSlotEntryBlocked(dispMap[unitSlotKey])) return true;
      } else if (isSlotEntryBlocked(unitWhole)) {
        return true;
      }
      return false;
    }
    const key = makeAvailabilityKey(dateStr, bloqueHorario);
    if (key !== dateStr) {
      return isSlotEntryBlocked(dispMap[key]);
    }
    return isSlotEntryBlocked(wholeDay);
  }

  // --- Cupos: lo que queda de una unidad en una fecha y horario ---
  const ESTADOS_LIBERAN = ['Cancelada', 'Rechazada'];
  const horarioDe = (s) => (s && s !== 'Día completo' && s !== 'all' ? s : null);

  function cuposDe(unit, slot) {
    const propio = horarioDe(slot) && unit.cuposHorario ? Number(unit.cuposHorario[slot]) : 0;
    if (propio > 0) return propio;
    const stock = Math.max(1, Number(unit.stock) || 1);
    return unit.porPersona ? stock * Math.max(1, Number(unit.capacidad) || 1) : stock;
  }

  function cuposDisponibles(state, ficha, unit, fecha, slot = null, excluirId = null) {
    const disp = state.disponibilidad[ficha.id] || {};
    const hora = horarioDe(slot);
    const cerrado = [fecha, makeAvailabilityKey(fecha, hora, null), makeAvailabilityKey(fecha, null, unit.id), makeAvailabilityKey(fecha, hora, unit.id)]
      .some((k) => disp[k] && disp[k].estado === 'manual');
    if (cerrado) return 0;
    const total = cuposDe(unit, hora);
    if (total === 1 && isDateOrSlotBlocked(disp, fecha, hora, unit.id)) return 0;
    let usados = 0;
    state.reservas.forEach((r) => {
      if (r.fichaId !== ficha.id || r.id === excluirId || ESTADOS_LIBERAN.includes(r.estado)) return;
      (r.items || []).forEach((it) => {
        if (it.unidadId !== unit.id) return;
        if (it.tipo === 'alojamiento') {
          if (!datesBetween(r.fechaInicio, r.fechaFin).includes(fecha)) return;
        } else {
          if (r.fechaInicio !== fecha) return;
          const otra = horarioDe(it.bloqueHorario);
          if (hora && otra && hora !== otra) return;
        }
        usados += Math.max(1, Number(unit.porPersona ? it.personas : it.cantidad) || 1);
      });
    });
    // Reservas anotadas por el emprendedor (teléfono / WhatsApp).
    (state.anotaciones || []).forEach((a) => {
      if (a.fichaId !== ficha.id || a.unidadId !== unit.id || a.fecha !== fecha) return;
      const otra = horarioDe(a.bloqueHorario);
      if (hora && otra && hora !== otra) return;
      usados += a.cantidad;
    });
    return Math.max(0, total - usados);
  }

  /* --- Validaciones compartidas --- */
  function exigirCorreo(correo) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(correo || '').trim())) {
      throw new Error('Ingresa un correo electrónico válido.');
    }
  }

  function exigirClave(clave) {
    if (clave.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
    if (!/[A-Z]/.test(clave)) throw new Error('La contraseña debe incluir al menos una letra mayúscula.');
    if (!/[0-9]/.test(clave)) throw new Error('La contraseña debe incluir al menos un número.');
  }

  // Clave temporal para cuentas que crea BioTour; se muestra una sola vez al administrador.
  function generarClaveTemporal() {
    const n = global.crypto.getRandomValues(new Uint32Array(2));
    return `Bio-${n[0].toString(36).slice(-5).padStart(5, '0')}-${1000 + (n[1] % 9000)}`;
  }

  function aceptaReservas(emp) {
    const F = global.BioTourFormalizacion;
    return F ? F.getOperatingMode(emp).canUseBookings : Boolean(emp && emp.esEmpresa);
  }

  // Al cancelar una reserva, su solicitud de reprogramación deja de tener efecto.
  function anularReprogramacion(res) {
    if (res.reprogramacion && res.reprogramacion.estado === 'solicitada') res.reprogramacion.estado = 'anulada';
  }

  // El calendario del emprendedor solo se modifica de hoy en adelante.
  function exigirFechaVigente(fechaIso) {
    if (!fechaIso) throw new Error('Selecciona una fecha.');
    if (fechaIso < isoDateOffset(0)) throw new Error('Esa fecha ya pasó. Elige hoy o una fecha futura.');
  }

  /* --- Cartola del emprendedor: ingresos y egresos por reserva --- */
  function construirCartola(state, empId) {
    const movs = [];
    (state.reservas || []).forEach((r) => {
      if (r.emprendedorId !== empId) return;
      const servicios = [...(r.items || []), ...(r.serviciosAdicionales || [])].map((x) => x.nombre).filter(Boolean);
      const base = {
        reservaId: r.id,
        codigo: r.codigo,
        cliente: r.clienteNombre || '',
        servicio: servicios.join(' + ') || r.tarifaTipo || '',
        modalidad: r.modalidad
      };
      const cancelada = r.estado === 'Cancelada';
      // Cancelada antes de validar el pago: la devolución supone que el abono sí se recibió.
      // La comisión de la pasarela la paga el viajero sobre el precio: no es ingreso ni egreso de la PYME.
      const ingreso = Number(r.montoRealRecibido) ? montoSinComision(r) : (cancelada && r.refund && Number(r.refund.monto)) || 0;
      if (!['Reservado', 'Completada', 'Cancelada'].includes(r.estado) || ingreso <= 0) return;
      movs.push({ ...base, id: `${r.id}-pago`, fecha: r.confirmadaEn || r.createdAt, tipo: 'reserva', concepto: 'Pago de reserva', ingreso, egreso: 0, estado: 'realizado' });
      if (cancelada && r.refund && Number(r.refund.monto) > 0) {
        const pagado = r.refund.estado === 'procesado';
        movs.push({
          ...base,
          id: `${r.id}-devolucion`,
          fecha: pagado ? r.refund.procesadoEn : r.refund.solicitadaEn,
          tipo: 'devolucion',
          concepto: `Devolución ${r.refund.pct}%${r.refund.canceladaPor === 'prestador' && Number(r.refund.monto) > ingreso ? ' (incluye comisión)' : ''}`,
          ingreso: 0,
          egreso: Number(r.refund.monto),
          estado: pagado ? 'realizado' : 'pendiente'
        });
      }
    });
    const orden = { reserva: 0, devolucion: 1 };
    movs.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || orden[a.tipo] - orden[b.tipo]);
    // Las devoluciones pendientes se muestran, pero aún no descuentan del saldo.
    let saldo = 0;
    movs.forEach((m) => {
      if (m.estado === 'realizado') saldo += m.ingreso - m.egreso;
      m.saldo = saldo;
    });
    return movs;
  }

  // Lanza un error si algún ítem del carrito pide más de lo que queda.
  function exigirCupos(state, ficha, items, fechaInicio, fechaFin, excluirId = null) {
    items.forEach((it) => {
      const unit = (ficha.unidades || []).find((u) => u.id === it.unidadId);
      if (!unit) return;
      const pide = Math.max(1, Number(unit.porPersona ? it.personas : it.cantidad) || 1);
      const dias = it.tipo === 'alojamiento' ? datesBetween(fechaInicio, fechaFin) : [fechaInicio];
      dias.forEach((d) => {
        const quedan = cuposDisponibles(state, ficha, unit, d, it.bloqueHorario, excluirId);
        if (pide > quedan) {
          const hora = horarioDe(it.bloqueHorario);
          throw new Error(`"${it.nombre}" no tiene cupo para el ${d}${hora ? ` (${hora})` : ''}: quedan ${quedan}.`);
        }
      });
    });
  }

  function getNormalizedReglasPrecio(ficha) {
    if (Array.isArray(ficha && ficha.reglasPrecio)) {
      return ficha.reglasPrecio;
    }
    return [];
  }

  function matchesPersonasCondition(cond, pax) {
    if (!cond) return false;
    if (cond.exacto != null && cond.exacto !== '') {
      return pax === Number(cond.exacto);
    }
    const minOk = cond.min == null || cond.min === '' || pax >= Number(cond.min);
    const maxOk = cond.max == null || cond.max === '' || pax <= Number(cond.max);
    return minOk && maxOk && (cond.min != null || cond.max != null);
  }

  function formatRuleAdjustmentLabel(rule) {
    if (rule.ajusteTipo === 'porcentaje') {
      const sign = Number(rule.valor) > 0 ? '+' : '';
      return `${sign}${Number(rule.valor)}%`;
    }
    return `$${Math.round(Number(rule.valor) || 0).toLocaleString('es-CL')}`;
  }

  /**
   * Motor determinista de tarifas (compatibilidad por modalidad simple).
   */
  function calculatePricing(ficha, modalidad, fechaInicio, fechaFin, personas, bloqueHorario = null) {
    const mode =
      modalidad === 'evento_dia' && Array.isArray(ficha.modalidades) && ficha.modalidades.includes('evento_dia')
        ? 'evento_dia'
        : Array.isArray(ficha.modalidades) && ficha.modalidades.includes('alojamiento')
        ? 'alojamiento'
        : (ficha.modalidades && ficha.modalidades[0]) || 'alojamiento';

    const pax = Math.max(1, Number(personas) || 2);
    const cleanSlot = (bloqueHorario || '').trim() || null;
    const allActiveRules = getNormalizedReglasPrecio(ficha).filter((r) => r && r.activa !== false);
    const modeRules = allActiveRules.filter((r) => !r.aplicaA || r.aplicaA === 'todas' || r.aplicaA === mode);

    const temporadaRules = modeRules.filter((r) => r.tipo === 'temporada');
    const personasRules = modeRules.filter((r) => r.tipo === 'personas');
    const estadiaRules = modeRules.filter((r) => r.tipo === 'estadia_larga');
    const bloqueRules = modeRules.filter((r) => r.tipo === 'bloque_horario');

    const reglasAplicadas = [];
    const desgloseLineas = [];

    if (mode === 'evento_dia') {
      const baseUnit = Number(ficha.tarifaDiaPersona) || Number(ficha.tarifaBaja) || 20000;
      let unitPrice = baseUnit;
      let matchedSeason = null;

      for (const r of temporadaRules) {
        const c = r.condicion || {};
        if (isDateInMMDDWindow(fechaInicio, c.inicioMMDD, c.finMMDD)) {
          matchedSeason = r;
          break;
        }
      }

      if (matchedSeason) {
        const isHybrid = Array.isArray(ficha.modalidades) && ficha.modalidades.includes('alojamiento');
        if (matchedSeason.ajusteTipo === 'porcentaje') {
          unitPrice = Math.round(baseUnit * (1 + Number(matchedSeason.valor) / 100));
        } else if (!isHybrid || matchedSeason.aplicaA === 'evento_dia') {
          unitPrice = Number(matchedSeason.valor) || baseUnit;
        } else if (Number(ficha.tarifaDiaPersonaAlta) > 0) {
          unitPrice = Number(ficha.tarifaDiaPersonaAlta);
        } else {
          unitPrice = Math.round(baseUnit * 1.15);
        }
        reglasAplicadas.push({
          id: matchedSeason.id,
          nombre: matchedSeason.nombre,
          tipo: 'temporada',
          ajusteLabel: formatRuleAdjustmentLabel(matchedSeason),
          montoDelta: (unitPrice - baseUnit) * pax
        });
      }

      let currentTotal = unitPrice * pax;
      const slotSuffix = cleanSlot && cleanSlot !== 'Día completo' ? ` · ${cleanSlot}` : '';
      const baseLabel = matchedSeason
        ? `Tarifa ${matchedSeason.nombre}${slotSuffix} (${pax} pers. × $${unitPrice.toLocaleString('es-CL')})`
        : `Experiencia${slotSuffix} (${pax} pers. × $${unitPrice.toLocaleString('es-CL')})`;

      desgloseLineas.push({ etiqueta: baseLabel, monto: currentTotal });

      if (cleanSlot) {
        const matchedSlotRule = bloqueRules.find((r) => {
          const target = ((r.condicion && r.condicion.bloque) || '').trim().toLowerCase();
          return target && target === cleanSlot.toLowerCase();
        });
        if (matchedSlotRule) {
          let delta =
            matchedSlotRule.ajusteTipo === 'porcentaje'
              ? Math.round(currentTotal * (Number(matchedSlotRule.valor) / 100))
              : Number(matchedSlotRule.valor) * pax - currentTotal;
          if (delta !== 0) {
            currentTotal = Math.max(0, currentTotal + delta);
            reglasAplicadas.push({
              id: matchedSlotRule.id,
              nombre: matchedSlotRule.nombre,
              tipo: 'bloque_horario',
              ajusteLabel: formatRuleAdjustmentLabel(matchedSlotRule),
              montoDelta: delta
            });
            desgloseLineas.push({
              etiqueta: `Regla "${matchedSlotRule.nombre}" (${formatRuleAdjustmentLabel(matchedSlotRule)})`,
              monto: delta
            });
          }
        }
      }

      for (const r of personasRules) {
        if (!matchesPersonasCondition(r.condicion, pax)) continue;
        if (r.ajusteTipo === 'precio_fijo' && r.condicion && r.condicion.exacto === 2 && r.aplicaA !== 'evento_dia') {
          continue;
        }
        const delta =
          r.ajusteTipo === 'porcentaje'
            ? Math.round(currentTotal * (Number(r.valor) / 100))
            : Number(r.valor) * pax - currentTotal;
        if (delta !== 0) {
          currentTotal = Math.max(0, currentTotal + delta);
          reglasAplicadas.push({
            id: r.id,
            nombre: r.nombre,
            tipo: 'personas',
            ajusteLabel: formatRuleAdjustmentLabel(r),
            montoDelta: delta
          });
          desgloseLineas.push({
            etiqueta: `Regla "${r.nombre}" (${formatRuleAdjustmentLabel(r)})`,
            monto: delta
          });
        }
      }

      const tarifaTipo =
        reglasAplicadas.length > 0
          ? `Experiencia · ${reglasAplicadas.map((x) => x.nombre).join(' + ')}`
          : 'Experiencia (Tarifa Base)';

      return {
        modalidad: 'evento_dia',
        noches: 0,
        personas: pax,
        bloqueHorario: cleanSlot,
        esTemporadaAlta: Boolean(matchedSeason),
        temporadaNombre: matchedSeason ? matchedSeason.nombre : 'Regular',
        aplicaParejas: false,
        unitPrice,
        precioBruto: currentTotal,
        tarifaTipo,
        reglasAplicadas,
        desgloseLineas,
        resumenTexto: desgloseLineas.map((l) => `${l.etiqueta}: $${Math.abs(l.monto).toLocaleString('es-CL')}`).join(' | ')
      };
    }

    const dias = datesBetween(fechaInicio, fechaFin);
    const totalNoches = Math.max(1, dias.length);
    const baseNight = Number(ficha.tarifaBaja) || 0;

    let nochesBase = 0;
    const seasonBuckets = new Map();
    let totalTemporada = 0;

    for (const d of dias) {
      let matchedRule = null;
      for (const r of temporadaRules) {
        const c = r.condicion || {};
        if (isDateInMMDDWindow(d, c.inicioMMDD, c.finMMDD)) {
          matchedRule = r;
          break;
        }
      }
      if (matchedRule) {
        const nightRate =
          matchedRule.ajusteTipo === 'porcentaje'
            ? Math.round(baseNight * (1 + Number(matchedRule.valor) / 100))
            : Number(matchedRule.valor) || baseNight;
        totalTemporada += nightRate;
        const prev = seasonBuckets.get(matchedRule.id) || { rule: matchedRule, nights: 0, nightRate, subtotal: 0 };
        prev.nights += 1;
        prev.subtotal += nightRate;
        seasonBuckets.set(matchedRule.id, prev);
      } else {
        nochesBase += 1;
        totalTemporada += baseNight;
      }
    }

    let currentTotal = totalTemporada;
    let aplicaParejas = false;

    let fixedPersonsOverride = null;
    for (const r of personasRules) {
      if (!matchesPersonasCondition(r.condicion, pax)) continue;
      if (r.ajusteTipo === 'precio_fijo') {
        const candidate = (Number(r.valor) || 0) * totalNoches;
        if (candidate > 0 && candidate < currentTotal) {
          fixedPersonsOverride = { rule: r, candidate };
          break;
        }
      }
    }

    if (fixedPersonsOverride) {
      const r = fixedPersonsOverride.rule;
      const ahorro = currentTotal - fixedPersonsOverride.candidate;
      currentTotal = fixedPersonsOverride.candidate;
      if (r.condicion && Number(r.condicion.exacto) === 2) aplicaParejas = true;
      reglasAplicadas.push({
        id: r.id,
        nombre: r.nombre,
        tipo: 'personas',
        ajusteLabel: `$${Number(r.valor).toLocaleString('es-CL')}/noche`,
        montoDelta: -ahorro
      });
      desgloseLineas.push({
        etiqueta: `${r.nombre}: ${totalNoches} noche(s) × $${Number(r.valor).toLocaleString('es-CL')}`,
        monto: currentTotal
      });
    } else {
      for (const bucket of seasonBuckets.values()) {
        const r = bucket.rule;
        desgloseLineas.push({
          etiqueta: `${r.nombre}: ${bucket.nights} noche(s) × $${bucket.nightRate.toLocaleString('es-CL')}`,
          monto: bucket.subtotal
        });
        reglasAplicadas.push({
          id: r.id,
          nombre: r.nombre,
          tipo: 'temporada',
          ajusteLabel: formatRuleAdjustmentLabel(r),
          montoDelta: bucket.subtotal - bucket.nights * baseNight
        });
      }
      if (nochesBase > 0) {
        desgloseLineas.push({
          etiqueta: `Tarifa Base: ${nochesBase} noche(s) × $${baseNight.toLocaleString('es-CL')}`,
          monto: nochesBase * baseNight
        });
      }
    }

    for (const r of personasRules) {
      if (r.ajusteTipo !== 'porcentaje' || !matchesPersonasCondition(r.condicion, pax)) continue;
      const delta = Math.round(currentTotal * (Number(r.valor) / 100));
      if (delta !== 0) {
        currentTotal = Math.max(0, currentTotal + delta);
        reglasAplicadas.push({
          id: r.id,
          nombre: r.nombre,
          tipo: 'personas',
          ajusteLabel: formatRuleAdjustmentLabel(r),
          montoDelta: delta
        });
        desgloseLineas.push({
          etiqueta: `Regla "${r.nombre}" (${formatRuleAdjustmentLabel(r)})`,
          monto: delta
        });
      }
    }

    for (const r of estadiaRules) {
      const minN = Math.max(1, Number(r.condicion && r.condicion.minNoches) || 3);
      if (totalNoches < minN) continue;
      const delta =
        r.ajusteTipo === 'porcentaje'
          ? Math.round(currentTotal * (Number(r.valor) / 100))
          : Number(r.valor) * totalNoches - currentTotal;
      if (delta !== 0) {
        currentTotal = Math.max(0, currentTotal + delta);
        reglasAplicadas.push({
          id: r.id,
          nombre: r.nombre,
          tipo: 'estadia_larga',
          ajusteLabel: formatRuleAdjustmentLabel(r),
          montoDelta: delta
        });
        desgloseLineas.push({
          etiqueta: `Regla "${r.nombre}" (${formatRuleAdjustmentLabel(r)})`,
          monto: delta
        });
      }
    }

    const tarifaTipo =
      reglasAplicadas.length > 0 ? reglasAplicadas.map((x) => x.nombre).join(' + ') : 'Tarifa Base';

    return {
      modalidad: 'alojamiento',
      noches: totalNoches,
      personas: pax,
      bloqueHorario: cleanSlot,
      aplicaParejas,
      precioBruto: currentTotal,
      tarifaTipo,
      reglasAplicadas,
      desgloseLineas,
      resumenTexto: desgloseLineas.map((l) => `${l.etiqueta}: $${Math.abs(l.monto).toLocaleString('es-CL')}`).join(' | ')
    };
  }

  /**
   * Motor Multi-Unidad Booking-style (`unidades[]` + `reserva_items[]`).
   * Calcula subtotal de cada unidad (Alojamiento por noche o Experiencia por persona/bloque)
   * aplicando las reglas vigentes de temporada y estadía larga.
   */
  function calculateCartPricing(ficha, cartItems, fechaInicio, fechaFin, selectedAddonIds = []) {
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    const addons = Array.isArray(ficha.serviciosAdicionales) ? ficha.serviciosAdicionales : [];
    const items = Array.isArray(cartItems) ? cartItems.filter((it) => Number(it.cantidad) > 0) : [];
    const activeRules = getNormalizedReglasPrecio(ficha).filter((r) => r && r.activa !== false);
    const hasAlojItems = items.some((it) => it.tipo === 'alojamiento');
    const dias = fechaInicio && fechaFin && fechaFin > fechaInicio ? datesBetween(fechaInicio, fechaFin) : [fechaInicio || isoDateOffset(3)];
    const noches = hasAlojItems ? Math.max(1, dias.length) : 0;

    let alojamientoSubtotal = 0;
    let experienciaSubtotal = 0;
    let adicionalesSubtotal = 0;
    let totalPersonas = 0;
    const desgloseLineas = [];
    const itemsResueltos = [];
    const serviciosAdicionalesResueltos = [];
    let personasEstadia = 0;
    let personasExp = 0;

    items.forEach((it) => {
      const unitDef = units.find((u) => u.id === it.unidadId);
      const nombre = unitDef ? unitDef.nombre : it.nombre || 'Unidad';
      const tipo = unitDef ? unitDef.tipo : it.tipo || 'alojamiento';
      const baseRate = unitDef ? Number(unitDef.precioBase) || 0 : Number(it.precioUnitario) || 0;
      const qty = Math.max(1, Number(it.cantidad) || 1);
      const slot = tipo === 'experiencia' ? (it.bloqueHorario || (unitDef && unitDef.bloquesHorarios && unitDef.bloquesHorarios[0]) || 'Día completo') : null;
      const maxCap = unitDef ? Math.max(1, Number(unitDef.capacidad) || 2) : 2;
      const paxPerUnit = unitDef && unitDef.porPersona ? Math.min(maxCap, Math.max(1, Number(it.personas) || 2)) : maxCap;
      if (tipo === 'alojamiento') {
        personasEstadia += qty * maxCap;
      } else {
        personasExp += qty * paxPerUnit;
      }
      totalPersonas = Math.max(personasEstadia, personasExp, 1);

      let lineTotal = 0;
      if (tipo === 'alojamiento') {
        const n = Math.max(1, noches || 1);
        const seasonRules = activeRules.filter((r) => r.tipo === 'temporada' && (!r.aplicaA || r.aplicaA === 'todas' || r.aplicaA === 'alojamiento'));
        let unitNightSum = 0;
        dias.forEach((d) => {
          let rate = baseRate;
          const matchedSeason = seasonRules.find((r) => isDateInMMDDWindow(d, r.condicion && r.condicion.inicioMMDD, r.condicion && r.condicion.finMMDD));
          if (matchedSeason) {
            if (matchedSeason.ajusteTipo === 'porcentaje') {
              rate = Math.round(baseRate * (1 + Number(matchedSeason.valor) / 100));
            } else if (ficha.tarifaBaja > 0) {
              const factor = Number(matchedSeason.valor) / ficha.tarifaBaja;
              rate = Math.round(baseRate * Math.max(1, factor));
            }
          }
          unitNightSum += rate;
        });
        lineTotal = unitNightSum * qty;

        // Estadía larga
        const longRules = activeRules.filter((r) => r.tipo === 'estadia_larga');
        longRules.forEach((r) => {
          const minN = Math.max(2, Number(r.condicion && r.condicion.minNoches) || 3);
          if (n >= minN && r.ajusteTipo === 'porcentaje') {
            lineTotal = Math.max(0, lineTotal + Math.round(lineTotal * (Number(r.valor) / 100)));
          }
        });

        alojamientoSubtotal += lineTotal;
        const label = `${qty}× ${nombre} (${n} ${n === 1 ? 'noche' : 'noches'})`;
        desgloseLineas.push({ etiqueta: label, monto: lineTotal, tipo: 'alojamiento' });
        itemsResueltos.push({
          unidadId: it.unidadId,
          nombre,
          tipo,
          cantidad: qty,
          noches: n,
          personas: (unitDef ? unitDef.capacidad : 2) * qty,
          bloqueHorario: null,
          precioUnitario: baseRate,
          subtotal: lineTotal
        });
      } else {
        const pax = unitDef && unitDef.porPersona ? Math.min(maxCap, Math.max(1, Number(it.personas) || 2)) : 1;
        let rate = baseRate;
        const slotRule = activeRules.find(
          (r) =>
            r.tipo === 'bloque_horario' &&
            slot &&
            ((r.condicion && r.condicion.bloque) || '').toLowerCase() === slot.toLowerCase()
        );
        if (slotRule && slotRule.ajusteTipo === 'porcentaje') {
          rate = Math.round(rate * (1 + Number(slotRule.valor) / 100));
        }
        lineTotal = unitDef && unitDef.porPersona ? rate * pax * qty : rate * qty;
        experienciaSubtotal += lineTotal;
        const paxTxt = unitDef && unitDef.porPersona ? `${pax} pers.` : `${qty} cupo(s)`;
        const label = `${nombre}${slot ? ' · ' + slot : ''} (${paxTxt})`;
        desgloseLineas.push({ etiqueta: label, monto: lineTotal, tipo: 'experiencia' });
        itemsResueltos.push({
          unidadId: it.unidadId,
          nombre,
          tipo,
          cantidad: qty,
          noches: 0,
          personas: unitDef && unitDef.porPersona ? pax * qty : qty * (unitDef ? unitDef.capacidad : 2),
          bloqueHorario: slot,
          precioUnitario: rate,
          subtotal: lineTotal
        });
      }
    });

    // Servicios adicionales compatibles con las modalidades seleccionadas (S9)
    const selectedUnitIds = new Set(itemsResueltos.map((it) => it.unidadId));
    const addonIds = Array.isArray(selectedAddonIds) ? selectedAddonIds : [];
    addonIds.forEach((aid) => {
      const addon = addons.find((a) => a.id === aid && a.activo !== false);
      if (!addon) return;
      const compat = Array.isArray(addon.modalidadesCompatibles) ? addon.modalidadesCompatibles : [];
      const isCompatible = compat.length === 0 || compat.some((uid) => selectedUnitIds.has(uid));
      if (!isCompatible || itemsResueltos.length === 0) return;
      const basePrice = Math.max(0, Number(addon.precio) || 0);
      const mult = addon.porPersona ? Math.max(1, totalPersonas) : 1;
      const subtotal = basePrice * mult;
      adicionalesSubtotal += subtotal;
      const label = addon.porPersona
        ? `+ ${addon.nombre} (${mult} pers.)`
        : `+ ${addon.nombre}`;
      desgloseLineas.push({ etiqueta: label, monto: subtotal, tipo: 'adicional' });
      serviciosAdicionalesResueltos.push({
        id: addon.id,
        nombre: addon.nombre,
        precioUnitario: basePrice,
        porPersona: Boolean(addon.porPersona),
        cantidad: mult,
        subtotal
      });
    });

    const precioBruto = alojamientoSubtotal + experienciaSubtotal + adicionalesSubtotal;
    return {
      items: itemsResueltos,
      serviciosAdicionales: serviciosAdicionalesResueltos,
      noches,
      personas: Math.max(1, totalPersonas),
      alojamientoSubtotal,
      experienciaSubtotal,
      adicionalesSubtotal,
      precioBruto,
      desgloseLineas,
      tarifaTipo: itemsResueltos.length > 0 ? itemsResueltos.map((x) => x.nombre).join(' + ') : 'Sin unidades'
    };
  }

  function computeSubscriptionStatus(sub) {
    if (!sub) return 'Activa';
    if (sub.estado === 'Finalizada' || sub.estado === 'Suspendida por pago' || sub.estado === 'Pendiente de pago' || sub.estado === 'Rechazada') return sub.estado;
    const today = isoDateOffset(0);
    if (!sub.fechaVencimiento) return sub.estado || 'Activa';
    const diff = daysBetween(today, sub.fechaVencimiento);
    if (diff < 0) {
      const graciaDias = (REFUND_SLAS && REFUND_SLAS.graciaSuscripcionDias) || 5;
      // Dentro del período de gracia tras el vencimiento (T&C §5.5)
      if (-diff <= graciaDias) return 'En gracia';
      return 'Vencida';
    }
    if (diff <= 7) return 'Por vencer';
    return 'Activa';
  }

  // Detalle del ciclo de vida de la suscripción respecto al pago (T&C §5.5/§5.6).
  function getSubscriptionLifecycle(sub) {
    const graciaDias = (REFUND_SLAS && REFUND_SLAS.graciaSuscripcionDias) || 5;
    const status = computeSubscriptionStatus(sub);
    const today = isoDateOffset(0);
    let diasVencido = 0;
    if (sub && sub.fechaVencimiento) {
      const diff = daysBetween(today, sub.fechaVencimiento);
      diasVencido = diff < 0 ? -diff : 0;
    }
    return {
      status,
      graciaDias,
      diasVencido,
      graciaRestante: status === 'En gracia' ? Math.max(0, graciaDias - diasVencido) : 0,
      // Requiere suspensión cuando se venció la gracia y aún no está suspendida/pendiente
      requiereSuspension: status === 'Vencida'
    };
  }

  function unpublishFichasForEmp(state, empId, markRestore) {
    (state.fichas || []).forEach((f) => {
      if (f.emprendedorId === empId) {
        if (markRestore && f.publicada !== false) f.publicadaAntesSuspPago = true;
        f.publicada = false;
      }
    });
  }

  // Procesa el fin de período de las suscripciones cuya gracia venció (T&C §5.6 / §26):
  // - Con renovación automática activa: suspende por falta de pago (reactivable al pagar).
  // - Con renovación desactivada (baja voluntaria): finaliza la suscripción al término del período.
  // Desactiva las publicaciones sin afectar reservas confirmadas. Idempotente.
  function applyNonPaymentSuspensions(state) {
    let changed = false;
    (state.suscripciones || []).forEach((sub) => {
      const lc = getSubscriptionLifecycle(sub);
      if (!lc.requiereSuspension) return;
      if (sub.estado === 'Suspendida por pago' || sub.estado === 'Finalizada') return;

      if (sub.autoRenovacion === false) {
        // Baja voluntaria / sin renovación → el período terminó, la suscripción finaliza.
        sub.estado = 'Finalizada';
        sub.fechaFinalizacion = new Date().toISOString();
        unpublishFichasForEmp(state, sub.emprendedorId, false);
        pushNotification(
          state,
          'suscripcion_finalizada',
          'emprendedor',
          'Suscripción finalizada',
          `Tu suscripción terminó al cierre del período contratado (renovación automática desactivada). Tu publicación quedó inactiva; puedes volver a suscribirte cuando quieras. Las reservas confirmadas siguen vigentes.`
        );
        pushAudit(state, 'Sistema BioTour', 'Suscripción finalizada (sin renovación)', `Suscripción ${sub.id} finalizada al término del período.`);
      } else {
        // Renovación activa pero sin pago → suspensión por falta de pago (reactivable).
        sub.estado = 'Suspendida por pago';
        sub.fechaSuspensionPago = new Date().toISOString();
        unpublishFichasForEmp(state, sub.emprendedorId, true);
        pushNotification(
          state,
          'suspension_pago',
          'emprendedor',
          'Suscripción suspendida por falta de pago',
          `Venció tu período y pasó el plazo de gracia de ${lc.graciaDias} días. Tu publicación quedó desactivada; regulariza el pago para reactivarla. Las reservas confirmadas siguen vigentes.`
        );
        pushAudit(state, 'Sistema BioTour', 'Suspensión por falta de pago', `Suscripción ${sub.id} suspendida tras ${lc.diasVencido} días de impago; publicaciones desactivadas.`);
      }
      changed = true;
    });
    return changed;
  }

  // Reembolso de suscripción (T&C §6 / §26): solo períodos futuros pagados y NO iniciados.
  // El período en curso y los anteriores no se reembolsan. Modelo: periodosPrepagados (default 1 = en curso).
  function computeSubscriptionRefund(state, sub) {
    const plan = (state.planes || []).find((p) => p.id === (sub && sub.planId));
    const precio = Number(plan && plan.precioMensual) || 0;
    const prepagados = Math.max(1, Number(sub && sub.periodosPrepagados) || 1);
    const periodosFuturos = Math.max(0, prepagados - 1); // el período en curso no se reembolsa
    return {
      periodosFuturos,
      montoPorPeriodo: precio,
      monto: periodosFuturos * precio,
      diasHabiles: (REFUND_SLAS && REFUND_SLAS.devolucionSuscripcionDiasHabiles) || 5
    };
  }

  function getEntrepreneurCapabilities(state, empId) {
    const subs = state.suscripciones || [];
    const plans = state.planes || [];
    const sub = subs.find((s) => s.emprendedorId === empId) || subs[0];
    const plan = plans.find((p) => p.id === (sub && sub.planId)) || plans[0];
    const estadoSub = computeSubscriptionStatus(sub);
    return {
      sub,
      plan,
      estadoSub,
      maxFichas: Number(plan && plan.maxFichas) || 1,
      maxUnidades: Number(plan && plan.maxUnidades) || 3,
      maxFotos: Number(plan && plan.maxFotos) || 8,
      maxVideos: Number(plan && plan.maxVideos) || 0,
      permiteIcal: Boolean(plan && plan.permiteIcal),
      permiteGoogleCalendar: Boolean(plan && (plan.permiteGoogleCalendar != null ? plan.permiteGoogleCalendar : plan.permiteIcal)),
      permiteCupones: Boolean(plan && plan.permiteCupones),
      permiteAnaliticaCtr: Boolean(plan && plan.permiteAnaliticaCtr),
      incluyeContenidoMensual: Boolean(plan && plan.incluyeContenidoMensual)
    };
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  // El código identifica el pago en la base de datos: no puede repetirse.
  function generateReservaCode(state) {
    let codigo;
    do codigo = `BT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    while (state && state.reservas.some((r) => r.codigo === codigo));
    return codigo;
  }

  function generateDirectCode() {
    return `DIR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function generateUniqueCouponId(codigo) {
    const clean = String(codigo || 'CUP').replace(/[^A-Z0-9]/gi, '').slice(0, 6).toUpperCase();
    return `ID-${clean}-${Math.floor(100 + Math.random() * 900)}`;
  }

  /* ---------- IndexedDB para archivos reales ---------- */
  function openMediaDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!global.indexedDB) {
        resolve(null);
        return;
      }
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(BLOB_STORE)) {
            db.createObjectStore(BLOB_STORE, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_err) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function saveBlobToIDB(key, blob, meta) {
    const record = {
      key,
      blob,
      name: (meta && meta.name) || blob.name || 'archivo',
      type: blob.type || (meta && meta.type) || 'application/octet-stream',
      size: blob.size || 0,
      savedAt: new Date().toISOString()
    };
    memoryBlobs.set(key, record);
    if (objectUrlCache.has(key)) {
      URL.revokeObjectURL(objectUrlCache.get(key));
      objectUrlCache.delete(key);
    }
    const db = await openMediaDB();
    if (!db) return record;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE, 'readwrite');
      tx.objectStore(BLOB_STORE).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error('No se pudo guardar el archivo en IndexedDB'));
    });
  }

  async function deleteBlobFromIDB(key) {
    if (!key) return;
    const cleanKey = key.startsWith('idb:') ? key.slice(4) : key;
    memoryBlobs.delete(cleanKey);
    if (objectUrlCache.has(cleanKey)) {
      URL.revokeObjectURL(objectUrlCache.get(cleanKey));
      objectUrlCache.delete(cleanKey);
    }
    const db = await openMediaDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(BLOB_STORE, 'readwrite');
      tx.objectStore(BLOB_STORE).delete(cleanKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function getBlobRecord(key) {
    if (!key) return null;
    if (memoryBlobs.has(key)) return memoryBlobs.get(key);
    const db = await openMediaDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(BLOB_STORE, 'readonly');
      const req = tx.objectStore(BLOB_STORE).get(key);
      req.onsuccess = () => {
        if (req.result) {
          memoryBlobs.set(key, req.result);
          resolve(req.result);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  }

  async function clearAllBlobs() {
    for (const url of objectUrlCache.values()) {
      URL.revokeObjectURL(url);
    }
    objectUrlCache.clear();
    memoryBlobs.clear();
    const db = await openMediaDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(BLOB_STORE, 'readwrite');
      tx.objectStore(BLOB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  /* ---------- Datos semilla realistas (Provincia de Biobío · v6) ---------- */
  function buildSeedState() {
    const todayIso = isoDateOffset(0);
    const d1 = isoDateOffset(2);
    const d3 = isoDateOffset(5);
    const dProx1Ini = isoDateOffset(6);
    const dProx1Fin = isoDateOffset(8);
    const dProx2Ini = isoDateOffset(10);
    const dProx2Fin = isoDateOffset(12);
    const dPend1Ini = isoDateOffset(14);
    const dPend1Fin = isoDateOffset(16);
    const dPend2Ini = isoDateOffset(18);
    const dPend2Fin = isoDateOffset(20);
    const d6 = isoDateOffset(12);
    const d7 = isoDateOffset(14);

    const hoursAgoIso = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
    const hoursFromIso = (hours) => new Date(Date.now() + hours * 3600 * 1000).toISOString();

    return {
      version: 7,
      configBioTour: {
        titularOperacion: 'Catalina Carrasco',
        correoComercial: 'hola@biotourbiobio.cl',
        telefonoComercial: '+56 9 8200 4410',
        whatsappOficial: '+56 9 8200 4410',
        precioPortada15d: 14990,
        terminosPlaceholderNota:
          'Texto legal preliminar listo para validación y redacción definitiva por parte de Catalina Carrasco (BioTour).',
        banco: {
          institucion: 'BancoEstado',
          tipoCuenta: 'Cuenta Vista / Chequera Electrónica',
          numero: '521-7-110482-9',
          titular: 'BioTour Turismo Regional SpA',
          rut: '77.842.310-6',
          correoComprobante: 'pagos@biotourbiobio.cl'
        }
      },
      usuarios: [
        {
          id: 'usr-viajero-1',
          email: 'viajero@biotour.cl',
          password: '123',
          rol: 'viajero',
          nombre: 'Camila Herrera',
          telefono: '+56 9 8410 1122',
          emprendedorId: null
        },
        {
          id: 'usr-viajero-2',
          email: 'andrea@correo.cl',
          password: '123',
          rol: 'viajero',
          nombre: 'Andrea Valenzuela',
          telefono: '+56 9 7781 2240',
          emprendedorId: null
        },
        {
          id: 'usr-emp-huicaleifu',
          email: 'contacto@huicaleifu.cl',
          password: '123',
          rol: 'emprendedor',
          nombre: 'Patricia Morales',
          telefono: '+56 9 8412 3309',
          emprendedorId: 'emp-huicaleifu'
        },
        {
          id: 'usr-emp-antuco',
          email: 'reservas@refugioantuco.cl',
          password: '123',
          rol: 'emprendedor',
          nombre: 'Camila Fuentes',
          telefono: '+56 9 9301 5521',
          emprendedorId: 'emp-antuco'
        },
        {
          id: 'usr-emp-quilaco',
          email: 'parcelariobiobio@gmail.com',
          password: '123',
          rol: 'emprendedor',
          nombre: 'Hernán Riquelme',
          telefono: '+56 9 7124 8810',
          emprendedorId: 'emp-quilaco'
        },
        {
          id: 'usr-emp-altobiobio',
          email: 'expediciones@altobiobioaventura.cl',
          password: '123',
          rol: 'emprendedor',
          nombre: 'Matías Pehuén',
          telefono: '+56 9 6230 9144',
          emprendedorId: 'emp-altobiobio'
        },
        {
          id: 'usr-admin-catalina',
          email: 'catalina@biotourbiobio.cl',
          password: '123',
          rol: 'admin',
          nombre: 'Catalina Carrasco',
          telefono: '+56 9 8200 4410',
          emprendedorId: null
        }
      ],
      emprendedores: [
        {
          id: 'emp-huicaleifu',
          nombreComercial: 'Complejo Turístico Huicaleifu',
          titular: 'Patricia Morales',
          comuna: 'Santa Bárbara',
          telefono: '+56 9 8412 3309',
          correo: 'contacto@huicaleifu.cl',
          rutTipo: 'empresa',
          rut: '76.542.190-K',
          esEmpresa: true,
          unidadesIniciales: 1,
          unidadesActuales: 10,
          onboarding: {
            completed: true,
            servicios: ['alojamiento', 'evento_dia', 'tinajas'],
            metodosFechas: ['cuaderno', 'google'],
            metodoFechas: 'cuaderno',
            temporadaPreset: 'verano',
            aplicaParejasAuto: true
          },
          banco: {
            institucion: 'BancoEstado',
            tipoCuenta: 'CuentaRUT / Vista',
            numero: '14.520.891-4',
            titular: 'Complejo Turístico Huicaleifu SpA',
            rut: '76.542.190-K',
            correoComprobante: 'pagos@huicaleifu.cl'
          },
          googleCalendar: {
            conectado: true,
            cuentaEmail: 'reservas@huicaleifu.cl',
            calendarId: 'huicaleifu.reservas@group.calendar.google.com',
            syncBidireccional: true,
            ultimaSincronizacion: hoursAgoIso(1)
          },
          estadoPermanencia: 'activo',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-quilaco',
          nombreComercial: 'Parcela Familiar Río Biobío',
          titular: 'Hernán Riquelme y familia',
          comuna: 'Quilaco',
          telefono: '+56 9 7124 8810',
          correo: 'parcelariobiobio@gmail.com',
          rutTipo: 'personal',
          rut: '8.912.340-5',
          esEmpresa: false,
          unidadesIniciales: 1,
          unidadesActuales: 3,
          onboarding: {
            completed: false,
            servicios: ['alojamiento', 'evento_dia'],
            metodosFechas: ['cuaderno'],
            metodoFechas: 'cuaderno',
            temporadaPreset: 'verano',
            aplicaParejasAuto: true
          },
          banco: {
            institucion: 'Banco de Chile',
            tipoCuenta: 'Cuenta Vista',
            numero: '00-291-44821-02',
            titular: 'Hernán Riquelme Soto',
            rut: '8.912.340-5',
            correoComprobante: 'parcelariobiobio@gmail.com'
          },
          googleCalendar: {
            conectado: false,
            cuentaEmail: '',
            calendarId: '',
            syncBidireccional: true,
            ultimaSincronizacion: null
          },
          estadoPermanencia: 'en_riesgo',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-antuco',
          nombreComercial: 'Refugio Volcán Antuco',
          titular: 'Camila Fuentes',
          comuna: 'Antuco',
          telefono: '+56 9 9301 5521',
          correo: 'reservas@refugioantuco.cl',
          rutTipo: 'empresa',
          rut: '77.118.420-3',
          esEmpresa: true,
          unidadesIniciales: 2,
          unidadesActuales: 5,
          onboarding: {
            completed: true,
            servicios: ['alojamiento', 'tinajas'],
            metodosFechas: ['google', 'booking'],
            metodoFechas: 'google',
            temporadaPreset: 'invierno',
            aplicaParejasAuto: true
          },
          banco: {
            institucion: 'Banco Santander',
            tipoCuenta: 'Cuenta Corriente',
            numero: '68-40129-7',
            titular: 'Turismo Volcán Antuco Ltda.',
            rut: '77.118.420-3',
            correoComprobante: 'reservas@refugioantuco.cl'
          },
          googleCalendar: {
            conectado: true,
            cuentaEmail: 'reservas@refugioantuco.cl',
            calendarId: 'primary',
            syncBidireccional: true,
            ultimaSincronizacion: hoursAgoIso(2)
          },
          estadoPermanencia: 'activo',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-altobiobio',
          nombreComercial: 'Rafting & Senderos Alto Biobío',
          titular: 'Matías Pehuén',
          comuna: 'Alto Biobío',
          telefono: '+56 9 6230 9144',
          correo: 'expediciones@altobiobioaventura.cl',
          rutTipo: 'empresa',
          rut: '76.890.312-1',
          esEmpresa: true,
          unidadesIniciales: 1,
          unidadesActuales: 4,
          onboarding: {
            completed: true,
            servicios: ['evento_dia'],
            metodosFechas: ['google'],
            metodoFechas: 'google',
            temporadaPreset: 'verano',
            aplicaParejasAuto: false
          },
          banco: {
            institucion: 'BancoEstado',
            tipoCuenta: 'Chequera Electrónica',
            numero: '521-7-098211-4',
            titular: 'Matías Pehuén',
            rut: '16.890.312-1',
            correoComprobante: 'expediciones@altobiobioaventura.cl'
          },
          googleCalendar: {
            conectado: true,
            cuentaEmail: 'expediciones@altobiobioaventura.cl',
            calendarId: 'primary',
            syncBidireccional: true,
            ultimaSincronizacion: hoursAgoIso(3)
          },
          estadoPermanencia: 'nuevo',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-saltolaja',
          nombreComercial: 'Cabañas & Mirador Salto del Laja',
          titular: 'Rodrigo Sandoval',
          comuna: 'Cabrero',
          telefono: '+56 9 7412 8830',
          correo: 'reservas@miradorsaltodellaja.cl',
          rutTipo: 'empresa',
          rut: '77.412.880-5',
          esEmpresa: true,
          unidadesIniciales: 2,
          unidadesActuales: 5,
          onboarding: { completed: true, servicios: ['alojamiento', 'evento_dia'], metodosFechas: ['google'], metodoFechas: 'google', temporadaPreset: 'verano', aplicaParejasAuto: true },
          banco: { institucion: 'Banco de Chile', tipoCuenta: 'Cuenta Corriente', numero: '00-412-88301-0', titular: 'Mirador Salto del Laja SpA', rut: '77.412.880-5', correoComprobante: 'reservas@miradorsaltodellaja.cl' },
          googleCalendar: { conectado: true, cuentaEmail: 'reservas@miradorsaltodellaja.cl', calendarId: 'primary', syncBidireccional: true, ultimaSincronizacion: hoursAgoIso(2) },
          estadoPermanencia: 'excelente',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-quilaco-kayak',
          nombreComercial: 'Kayak & Río Claro Quilaco',
          titular: 'Daniela Aravena',
          comuna: 'Quilaco',
          telefono: '+56 9 8521 4409',
          correo: 'hola@rioclarokawak.cl',
          rutTipo: 'empresa',
          rut: '76.982.114-K',
          esEmpresa: true,
          unidadesIniciales: 1,
          unidadesActuales: 3,
          onboarding: { completed: true, servicios: ['evento_dia'], metodosFechas: ['manual'], metodoFechas: 'manual', temporadaPreset: 'verano', aplicaParejasAuto: false },
          banco: { institucion: 'BancoEstado', tipoCuenta: 'Cuenta RUT', numero: '18521440', titular: 'Daniela Aravena', rut: '18.521.440-9', correoComprobante: 'hola@rioclarokawak.cl' },
          googleCalendar: { conectado: false, cuentaEmail: '', calendarId: 'primary', syncBidireccional: false, ultimaSincronizacion: null },
          estadoPermanencia: 'excelente',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-yumbel',
          nombreComercial: 'Fogón & Viñas de Yumbel',
          titular: 'Patricia Morales',
          comuna: 'Yumbel',
          telefono: '+56 9 9104 3372',
          correo: 'contacto@fogonyumbel.cl',
          rutTipo: 'empresa',
          rut: '77.104.337-2',
          esEmpresa: true,
          unidadesIniciales: 1,
          unidadesActuales: 2,
          onboarding: { completed: true, servicios: ['alojamiento', 'evento_dia'], metodosFechas: ['manual'], metodoFechas: 'manual', temporadaPreset: 'verano', aplicaParejasAuto: false },
          banco: { institucion: 'Banco Santander', tipoCuenta: 'Cuenta Vista', numero: '71-043372-8', titular: 'Fogón de Yumbel Ltda.', rut: '77.104.337-2', correoComprobante: 'contacto@fogonyumbel.cl' },
          googleCalendar: { conectado: false, cuentaEmail: '', calendarId: 'primary', syncBidireccional: false, ultimaSincronizacion: null },
          estadoPermanencia: 'excelente',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-mulchen',
          nombreComercial: 'Tinajas del Bosque Mulchén',
          titular: 'Héctor Riffo',
          comuna: 'Mulchén',
          telefono: '+56 9 6843 2219',
          correo: 'tinajasmulchen@gmail.com',
          rutTipo: 'personal',
          rut: '14.843.221-9',
          esEmpresa: false,
          unidadesIniciales: 1,
          unidadesActuales: 2,
          onboarding: { completed: true, servicios: ['alojamiento', 'evento_dia'], metodosFechas: ['manual'], metodoFechas: 'manual', temporadaPreset: 'verano', aplicaParejasAuto: false },
          banco: { institucion: 'BancoEstado', tipoCuenta: 'Cuenta RUT', numero: '14843221', titular: 'Héctor Riffo', rut: '14.843.221-9', correoComprobante: 'tinajasmulchen@gmail.com' },
          googleCalendar: { conectado: false, cuentaEmail: '', calendarId: 'primary', syncBidireccional: false, ultimaSincronizacion: null },
          estadoPermanencia: 'nuevo',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-nacimiento',
          nombreComercial: 'Alfarería & Cabañas de Nacimiento',
          titular: 'Carmen Villalobos',
          comuna: 'Nacimiento',
          telefono: '+56 9 7781 5520',
          correo: 'taller@alfarerianacimiento.cl',
          rutTipo: 'empresa',
          rut: '76.781.552-3',
          esEmpresa: true,
          unidadesIniciales: 1,
          unidadesActuales: 2,
          onboarding: { completed: true, servicios: ['alojamiento', 'evento_dia'], metodosFechas: ['manual'], metodoFechas: 'manual', temporadaPreset: 'verano', aplicaParejasAuto: false },
          banco: { institucion: 'BancoEstado', tipoCuenta: 'Cuenta RUT', numero: '15781552', titular: 'Carmen Villalobos', rut: '15.781.552-3', correoComprobante: 'taller@alfarerianacimiento.cl' },
          googleCalendar: { conectado: false, cuentaEmail: '', calendarId: 'primary', syncBidireccional: false, ultimaSincronizacion: null },
          estadoPermanencia: 'excelente',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        },
        {
          id: 'emp-tucapel',
          nombreComercial: 'Senderos & Refugio Tucapel',
          titular: 'Esteban Valenzuela',
          comuna: 'Tucapel',
          telefono: '+56 9 8432 1907',
          correo: 'hola@refugiotucapel.cl',
          rutTipo: 'empresa',
          rut: '77.432.190-7',
          esEmpresa: true,
          unidadesIniciales: 2,
          unidadesActuales: 3,
          onboarding: { completed: true, servicios: ['alojamiento', 'evento_dia'], metodosFechas: ['manual'], metodoFechas: 'manual', temporadaPreset: 'verano', aplicaParejasAuto: true },
          banco: { institucion: 'Banco de Chile', tipoCuenta: 'Cuenta Vista', numero: '00-843-21907-1', titular: 'Refugio Tucapel SpA', rut: '77.432.190-7', correoComprobante: 'hola@refugiotucapel.cl' },
          googleCalendar: { conectado: false, cuentaEmail: '', calendarId: 'primary', syncBidireccional: false, ultimaSincronizacion: null },
          estadoPermanencia: 'excelente',
          fechaSuspension: null,
          motivoSuspension: '',
          reincorporacion: null
        }
      ],
      fichas: [
        {
          id: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          titulo: 'Complejo Turístico Huicaleifu',
          subtitulo: '7 cabañas equipadas, tinajas calientes, piscinas y senderos en Santa Bárbara',
          comuna: 'Santa Bárbara',
          categoria: 'Cabañas y Hospedajes',
          categoriasExtra: ['Tinajas & Relax', 'Experiencias y servicios'],
          modalidades: ['alojamiento', 'evento_dia'],
          tiposEventoDia: ['Tinajas y Spa', 'Piscinas y Quinchos', 'Paseos y Eventos'],
          porcentajeAnticipoExperiencia: 50,
          bloquesHorarios: [
            'Mañana (10:00–13:00)',
            'Tarde (14:30–17:30)',
            'Noche (19:00–21:30)'
          ],
          descripcion:
            'Precordillera de Santa Bárbara con 7 cabañas para parejas y familias, piscinas, tinajas temperadas a leña, senderos privados, espacios deportivos y gastronomía local.',
          politicaCancelacion: 'flexible',
          tarifaBaja: 75000,
          tarifaAlta: 98000,
          tarifaParejas: 62000,
          tarifaDiaPersona: 22000,
          tarifaDiaPersonaAlta: 26000,
          horarioDia: '10:00 a 21:30',
          temporadaConfig: {
            rangosAlta: [{ inicioMMDD: '12-01', finMMDD: '03-15', nombre: 'Verano' }],
            aplicaParejasAuto: true
          },
          unidades: [
            {
              id: 'uni-hui-cab2',
              nombre: 'Cabaña 2 personas',
              tipo: 'alojamiento',
              capacidad: 2,
              precioBase: 62000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: 'Ideal parejas · Cocina equipada y terraza.'
            },
            {
              id: 'uni-hui-cab4',
              nombre: 'Cabaña 4 personas',
              tipo: 'alojamiento',
              capacidad: 4,
              precioBase: 75000,
              stock: 3,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: '2 dormitorios · Estacionamiento junto a la cabaña.'
            },
            {
              id: 'uni-hui-cab5',
              nombre: 'Cabaña 5 personas',
              tipo: 'alojamiento',
              capacidad: 5,
              precioBase: 89000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: 'Cabaña familiar amplia con acceso a senderos y piscinas.'
            },
            {
              id: 'uni-hui-tinaja',
              nombre: 'Tinaja + Piscina por bloque horario',
              tipo: 'experiencia',
              capacidad: 8,
              precioBase: 22000,
              stock: 3,
              porPersona: true,
              bloquesHorarios: [
                'Mañana (10:00–13:00)',
                'Tarde (14:30–17:30)',
                'Noche (19:00–21:30)'
              ],
              descripcion: 'Tarifa por persona en bloque reservado de tinaja y piscina.'
            }
          ],
          reglasPrecio: [
            {
              id: 'reg-hui-verano',
              nombre: 'Verano Dic–15 Mar',
              tipo: 'temporada',
              activa: true,
              aplicaA: 'todas',
              condicion: { inicioMMDD: '12-01', finMMDD: '03-15' },
              ajusteTipo: 'precio_fijo',
              valor: 98000
            },
            {
              id: 'reg-hui-parejas',
              nombre: 'Escapada 2 personas',
              tipo: 'personas',
              activa: true,
              aplicaA: 'alojamiento',
              condicion: { exacto: 2 },
              ajusteTipo: 'precio_fijo',
              valor: 62000
            },
            {
              id: 'reg-hui-noche',
              nombre: 'Tinaja nocturna',
              tipo: 'bloque_horario',
              activa: true,
              aplicaA: 'evento_dia',
              condicion: { bloque: 'Noche (19:00–21:30)' },
              ajusteTipo: 'porcentaje',
              valor: 15
            }
          ],
          metricasCtr: { vistasFicha: 342, clicsUnidad: 148 },
          minNoches: 2,
          capacidadMax: 5,
          capacidadEventos: 50,
          horarioCheckIn: '15:00',
          horarioCheckOut: '12:00',
          servicios: [
            '7 cabañas equipadas',
            'Tinajas temperadas',
            'Piscinas adulto y niños',
            'Senderos y canchas deportivas',
            'Gastronomía local'
          ],
          accesibilidad: ['Acceso sin escaleras', 'Estacionamiento junto a cabaña'],
          destacado: true,
          publicada: true,
          imagenPortada: './assets/bosque.jpg',
          serviciosAdicionales: [
            {
              id: 'add-hui-tinaja',
              nombre: 'Tinaja temperada privada (2 horas)',
              descripcion: 'Uso exclusivo de tinaja a leña con vista al bosque.',
              precio: 28000,
              porPersona: false,
              activo: true,
              modalidadesCompatibles: ['uni-hui-cab2', 'uni-hui-cab4', 'uni-hui-cab5']
            },
            {
              id: 'add-hui-desayuno',
              nombre: 'Desayuno campestre en la cabaña',
              descripcion: 'Pan amasado, huevos de campo, mermelada casera y café o té.',
              precio: 9500,
              porPersona: true,
              activo: true,
              modalidadesCompatibles: ['uni-hui-cab2', 'uni-hui-cab4', 'uni-hui-cab5']
            },
            {
              id: 'add-hui-asado',
              nombre: 'Canasta parrillera + leña seca',
              descripcion: 'Carbón, leña extra y utensilios para quincho.',
              precio: 18000,
              porPersona: false,
              activo: true,
              modalidadesCompatibles: ['uni-hui-cab4', 'uni-hui-cab5', 'uni-hui-tinaja']
            }
          ],
          googleReviews: {
            conectado: true,
            placeUrl: 'https://maps.google.com/?q=Complejo+Turistico+Huicaleifu+Santa+Barbara',
            promedio: 4.8,
            totalResenas: 124,
            resenasDestacadas: [
              { autor: 'Daniela R. (Google)', calificacion: 5, texto: 'Lugar precioso y muy tranquilo, tinajas impecables y atención excelente.' },
              { autor: 'Jorge M. (Google)', calificacion: 5, texto: 'Cabañas muy bien equipadas para ir en familia, 100% recomendado.' }
            ]
          }
        },
        {
          id: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          titulo: 'Parcela Familiar Río Biobío',
          subtitulo: 'Cabañas con aire acondicionado, centro de eventos y piscinas en Quilaco',
          comuna: 'Quilaco',
          categoria: 'Experiencias y servicios',
          categoriasExtra: ['Cabañas y Hospedajes'],
          modalidades: ['alojamiento', 'evento_dia'],
          tiposEventoDia: ['Tinajas y Spa', 'Piscinas y Quinchos', 'Paseos y Eventos'],
          porcentajeAnticipoExperiencia: 50,
          bloquesHorarios: [
            'Mañana (09:30–13:30)',
            'Tarde (14:30–19:30)',
            'Día completo'
          ],
          descripcion:
            'Microempresa familiar atendida por sus dueños entre Quilaco y Santa Bárbara. Cabañas climatizadas, piscinas con área infantil, centro de eventos y traslado opcional.',
          politicaCancelacion: 'moderada',
          tarifaBaja: 65000,
          tarifaAlta: 88000,
          tarifaParejas: 55000,
          tarifaDiaPersona: 18000,
          tarifaDiaPersonaAlta: 22000,
          horarioDia: '09:30 a 19:30',
          temporadaConfig: {
            rangosAlta: [{ inicioMMDD: '12-01', finMMDD: '03-15', nombre: 'Verano' }],
            aplicaParejasAuto: true
          },
          unidades: [
            {
              id: 'uni-qui-cab4',
              nombre: 'Cabaña Familiar 4 personas (A/C)',
              tipo: 'alojamiento',
              capacidad: 4,
              precioBase: 65000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: 'Cocina equipada y aire acondicionado.'
            },
            {
              id: 'uni-qui-cab5',
              nombre: 'Cabaña Familiar 5 personas (A/C)',
              tipo: 'alojamiento',
              capacidad: 5,
              precioBase: 78000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: 'Acceso directo a piscina y estacionamiento.'
            },
            {
              id: 'uni-qui-paseo',
              nombre: 'Jornada Piscina y Áreas Verdes',
              tipo: 'experiencia',
              capacidad: 60,
              precioBase: 18000,
              stock: 4,
              porPersona: true,
              bloquesHorarios: ['Mañana (09:30–13:30)', 'Tarde (14:30–19:30)', 'Día completo'],
              descripcion: 'Ideal paseos familiares, colegios y empresas.'
            }
          ],
          reglasPrecio: [
            {
              id: 'reg-qui-verano',
              nombre: 'Verano Dic–15 Mar',
              tipo: 'temporada',
              activa: true,
              aplicaA: 'todas',
              condicion: { inicioMMDD: '12-01', finMMDD: '03-15' },
              ajusteTipo: 'precio_fijo',
              valor: 88000
            },
            {
              id: 'reg-qui-larga',
              nombre: 'Estadía 3+ noches',
              tipo: 'estadia_larga',
              activa: true,
              aplicaA: 'alojamiento',
              condicion: { minNoches: 3 },
              ajusteTipo: 'porcentaje',
              valor: -10
            }
          ],
          metricasCtr: { vistasFicha: 185, clicsUnidad: 62 },
          minNoches: 1,
          capacidadMax: 5,
          capacidadEventos: 300,
          horarioCheckIn: '14:00',
          horarioCheckOut: '12:00',
          servicios: [
            'Cabañas con aire acondicionado',
            'Centro de eventos y paseos',
            'Piscina niños y adultos',
            'Traslado opcional Santa Bárbara'
          ],
          accesibilidad: ['Acceso sin escaleras', 'Baño accesible', 'Estacionamiento junto a cabaña'],
          destacado: true,
          publicada: true,
          imagenPortada: './assets/hero.jpg',
          serviciosAdicionales: [
            {
              id: 'add-qui-traslado',
              nombre: 'Traslado ida y vuelta desde Santa Bárbara',
              descripcion: 'Coordinado directo con el anfitrión.',
              precio: 15000,
              porPersona: false,
              activo: true,
              modalidadesCompatibles: ['uni-qui-cab4', 'uni-qui-cab5', 'uni-qui-paseo']
            },
            {
              id: 'add-qui-almuerzo',
              nombre: 'Almuerzo casero regional',
              descripcion: 'Menú del día con ensalada, plato de fondo y postre.',
              precio: 12000,
              porPersona: true,
              activo: true,
              modalidadesCompatibles: ['uni-qui-paseo', 'uni-qui-cab4', 'uni-qui-cab5']
            }
          ],
          googleReviews: {
            conectado: true,
            placeUrl: 'https://maps.google.com/?q=Parcela+Familiar+Rio+Biobio+Quilaco',
            promedio: 4.1,
            totalResenas: 38,
            resenasDestacadas: [
              { autor: 'Lorena S. (Google)', calificacion: 4, texto: 'Buena piscina para niños y amplias áreas verdes.' }
            ]
          }
        },
        {
          id: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          titulo: 'Refugio Volcán Antuco',
          subtitulo: 'Cabañas de montaña, tinajas de ciprés y vista al volcán en Antuco',
          comuna: 'Antuco',
          categoria: 'Tinajas & Relax',
          categoriasExtra: ['Cabañas y Hospedajes', 'Aventura & Ríos'],
          modalidades: ['alojamiento', 'evento_dia'],
          tiposEventoDia: ['Tinajas y Spa', 'Trekking y Senderos'],
          porcentajeAnticipoExperiencia: 50,
          bloquesHorarios: ['Tarde (15:00–18:00)', 'Noche (19:30–22:00)'],
          descripcion:
            'Descanso cordillerano rodeado de bosque nativo a minutos del Parque Nacional Laguna del Laja. Ideal para escapadas en pareja o familia.',
          politicaCancelacion: 'estricta',
          tarifaBaja: 82000,
          tarifaAlta: 115000,
          tarifaParejas: 74000,
          tarifaDiaPersona: 25000,
          tarifaDiaPersonaAlta: 29000,
          horarioDia: '15:00 a 22:00',
          temporadaConfig: {
            rangosAlta: [
              { inicioMMDD: '06-01', finMMDD: '08-31', nombre: 'Nieve' },
              { inicioMMDD: '12-01', finMMDD: '03-15', nombre: 'Verano' }
            ],
            aplicaParejasAuto: true
          },
          unidades: [
            {
              id: 'uni-ant-cab2',
              nombre: 'Refugio Pareja 2 personas',
              tipo: 'alojamiento',
              capacidad: 2,
              precioBase: 74000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: 'Combustión lenta y vista cordillerana.'
            },
            {
              id: 'uni-ant-cab4',
              nombre: 'Refugio Montaña 4 personas',
              tipo: 'alojamiento',
              capacidad: 4,
              precioBase: 82000,
              stock: 2,
              porPersona: false,
              bloquesHorarios: [],
              descripcion: '2 dormitorios y estacionamiento privado.'
            },
            {
              id: 'uni-ant-tinaja',
              nombre: 'Tinaja de Ciprés Vista al Volcán',
              tipo: 'experiencia',
              capacidad: 6,
              precioBase: 25000,
              stock: 2,
              porPersona: true,
              bloquesHorarios: ['Tarde (15:00–18:00)', 'Noche (19:30–22:00)'],
              descripcion: 'Sesión privada de tinaja temperada a leña.'
            }
          ],
          reglasPrecio: [
            {
              id: 'reg-ant-nieve',
              nombre: 'Temporada Nieve Jun–Ago',
              tipo: 'temporada',
              activa: true,
              aplicaA: 'alojamiento',
              condicion: { inicioMMDD: '06-01', finMMDD: '08-31' },
              ajusteTipo: 'precio_fijo',
              valor: 115000
            },
            {
              id: 'reg-ant-verano',
              nombre: 'Verano Dic–15 Mar',
              tipo: 'temporada',
              activa: true,
              aplicaA: 'alojamiento',
              condicion: { inicioMMDD: '12-01', finMMDD: '03-15' },
              ajusteTipo: 'precio_fijo',
              valor: 105000
            }
          ],
          metricasCtr: { vistasFicha: 210, clicsUnidad: 74 },
          minNoches: 2,
          capacidadMax: 4,
          capacidadEventos: 20,
          horarioCheckIn: '15:30',
          horarioCheckOut: '11:30',
          servicios: [
            'Tinajas de ciprés',
            'Calefacción a combustión lenta',
            'Guiado a Laguna del Laja',
            'Estacionamiento privado'
          ],
          accesibilidad: ['Estacionamiento junto a cabaña'],
          destacado: true,
          publicada: true,
          imagenPortada: './assets/montana.jpg',
          serviciosAdicionales: [
            {
              id: 'add-ant-tinaja',
              nombre: 'Sesión nocturna de tinaja de ciprés',
              descripcion: 'Calentada a leña bajo las estrellas para huéspedes de cabaña.',
              precio: 32000,
              porPersona: false,
              activo: true,
              modalidadesCompatibles: ['uni-ant-cab2', 'uni-ant-cab4']
            },
            {
              id: 'add-ant-desayuno',
              nombre: 'Desayuno cordillerano',
              descripcion: 'Servido en tu refugio con productos locales de Antuco.',
              precio: 10500,
              porPersona: true,
              activo: true,
              modalidadesCompatibles: ['uni-ant-cab2', 'uni-ant-cab4']
            },
            {
              id: 'add-ant-bastones',
              nombre: 'Arriendo de bastones y raquetas de nieve',
              descripcion: 'Equipamiento para senderos en Laguna del Laja.',
              precio: 14000,
              porPersona: true,
              activo: true,
              modalidadesCompatibles: ['uni-ant-cab2', 'uni-ant-cab4', 'uni-ant-tinaja']
            }
          ],
          googleReviews: {
            conectado: true,
            placeUrl: 'https://maps.google.com/?q=Refugio+Volcan+Antuco',
            promedio: 4.7,
            totalResenas: 89,
            resenasDestacadas: [
              { autor: 'Pablo V. (Google)', calificacion: 5, texto: 'Vista insuperable al volcán Antuco y cabaña súper temperada.' }
            ]
          }
        },
        {
          id: 'ficha-altobiobio',
          emprendedorId: 'emp-altobiobio',
          titulo: 'Rafting & Senderos Alto Biobío',
          subtitulo: 'Bajada en balsa, senderismo guiado y gastronomía cordillerana en Alto Biobío',
          comuna: 'Alto Biobío',
          categoria: 'Aventura & Ríos',
          categoriasExtra: ['Experiencias y servicios'],
          modalidades: ['evento_dia'],
          tiposEventoDia: ['Aventura y Rafting', 'Trekking y Senderos', 'Paseos y Eventos'],
          porcentajeAnticipoExperiencia: 100,
          bloquesHorarios: [
            'Mañana (09:30–13:00)',
            'Tarde (14:00–17:30)'
          ],
          descripcion:
            'Ecoturismo activo en Alto Biobío con guías certificados, equipamiento completo de seguridad, caminata en bosque de araucarias y almuerzo local.',
          politicaCancelacion: 'flexible',
          tarifaBaja: 45000,
          tarifaAlta: 58000,
          tarifaParejas: 42000,
          tarifaDiaPersona: 45000,
          tarifaDiaPersonaAlta: 58000,
          horarioDia: '09:30 a 17:30',
          temporadaConfig: {
            rangosAlta: [{ inicioMMDD: '10-01', finMMDD: '04-30', nombre: 'Caudal Óptimo' }],
            aplicaParejasAuto: false
          },
          unidades: [
            {
              id: 'uni-alt-rafting',
              nombre: 'Bajada Rafting + Almuerzo Típico',
              tipo: 'experiencia',
              capacidad: 16,
              precioBase: 45000,
              stock: 3,
              porPersona: true,
              bloquesHorarios: ['Mañana (09:30–13:00)', 'Tarde (14:00–17:30)'],
              descripcion: 'Equipamiento completo, guías certificados y almuerzo.'
            },
            {
              id: 'uni-alt-sendero',
              nombre: 'Sendero Interpretativo Araucarias',
              tipo: 'experiencia',
              capacidad: 12,
              precioBase: 32000,
              stock: 2,
              porPersona: true,
              bloquesHorarios: ['Mañana (09:30–13:00)'],
              descripcion: 'Caminata guiada y degustación cordillerana.'
            }
          ],
          reglasPrecio: [
            {
              id: 'reg-alt-caudal',
              nombre: 'Caudal Óptimo Oct–Abr',
              tipo: 'temporada',
              activa: true,
              aplicaA: 'evento_dia',
              condicion: { inicioMMDD: '10-01', finMMDD: '04-30' },
              ajusteTipo: 'precio_fijo',
              valor: 58000
            }
          ],
          metricasCtr: { vistasFicha: 160, clicsUnidad: 58 },
          minNoches: 1,
          capacidadMax: 8,
          capacidadEventos: 24,
          horarioCheckIn: '09:30',
          horarioCheckOut: '17:30',
          servicios: [
            'Rafting guías certificados',
            'Senderismo en bosque nativo',
            'Almuerzo típico incluido',
            'Traslado desde Ralco'
          ],
          accesibilidad: ['Traslado incluido desde punto de encuentro'],
          destacado: true,
          publicada: true,
          imagenPortada: './assets/hero.jpg',
          serviciosAdicionales: [
            {
              id: 'add-alt-gopro',
              nombre: 'Registro fotográfico y video GoPro de la bajada',
              descripcion: 'Entrega digital el mismo día.',
              precio: 15000,
              porPersona: false,
              activo: true,
              modalidadesCompatibles: ['uni-alt-rafting']
            },
            {
              id: 'add-alt-equipo',
              nombre: 'Arriendo de calzado impermeable + cortaviento',
              descripcion: 'Equipamiento adicional para sendero y río.',
              precio: 8000,
              porPersona: true,
              activo: true,
              modalidadesCompatibles: ['uni-alt-rafting', 'uni-alt-sendero']
            }
          ],
          googleReviews: {
            conectado: false,
            placeUrl: '',
            promedio: null,
            totalResenas: 0,
            resenasDestacadas: []
          }
        },
        {
          id: 'ficha-saltolaja',
          emprendedorId: 'emp-saltolaja',
          titulo: 'Cabañas & Mirador Salto del Laja',
          subtitulo: 'Cabañas familiares con terraza directa hacia las cascadas del Salto del Laja',
          descripcion: 'Alojamiento equipado a pasos del Salto del Laja con estacionamiento privado, quincho, sendero mirador y desayuno campestre opcional.',
          comuna: 'Cabrero',
          categoria: 'Cabañas',
          categoriasExtra: ['Paseos y Eventos', 'Tinajas y Spa'],
          modalidades: ['alojamiento', 'evento_dia'],
          tipoEventoDia: 'Paseos y Eventos',
          horarioDia: '10:00 – 19:00',
          politicaCancelacion: 'flexible',
          tarifaBaja: 78000,
          tarifaAlta: 108000,
          tarifaParejas: 69000,
          tarifaDiaPersona: 18000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-sl-cab4', nombre: 'Cabaña Mirador 4 personas', tipo: 'alojamiento', capacidad: 4, stock: 3, precioBase: 78000, descripcion: 'Vista a vegetación nativa, cocina equipada y terraza privada.', activo: true, porPersona: false },
            { id: 'uni-sl-paseo', nombre: 'Paseo guiado + acceso mirador privado', tipo: 'experiencia', capacidad: 12, stock: 2, precioBase: 18000, descripcion: 'Recorrido fotográfico por el cañón del Laja con guía local.', activo: true, porPersona: true, bloquesHorarios: ['Mañana (10:30–13:00)', 'Tarde (15:30–18:00)'] }
          ],
          metricasCtr: { vistasFicha: 245, clicsUnidad: 92 },
          minNoches: 1,
          capacidadMax: 6,
          capacidadEventos: 25,
          horarioCheckIn: '15:00',
          horarioCheckOut: '12:00',
          servicios: ['Estacionamiento privado', 'Terraza mirador', 'Quincho equipado', 'Wi-Fi fibra'],
          accesibilidad: ['Estacionamiento plano junto a cabaña', 'Apto para familias y niños'],
          destacado: true,
          publicada: true,
          imagenPortada: './assets/salto-laja.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: true, placeUrl: 'https://maps.google.com/?q=Salto+del+Laja+Chile', promedio: 4.8, totalResenas: 42, resenasDestacadas: [] }
        },
        {
          id: 'ficha-quilaco-kayak',
          emprendedorId: 'emp-quilaco-kayak',
          titulo: 'Kayak & Río Claro Quilaco',
          subtitulo: 'Travesías en kayak y rafting suave por aguas turquesas de la precordillera',
          descripcion: 'Salidas guiadas en kayak doble y balsa familiar con equipamiento completo certificado, instrucción previa y snack regional al finalizar.',
          comuna: 'Quilaco',
          categoria: 'Aventura y Rafting',
          categoriasExtra: ['Aventura y Rafting', 'Trekking y Senderos'],
          modalidades: ['evento_dia'],
          tipoEventoDia: 'Aventura y Rafting',
          horarioDia: '09:30 – 18:00',
          politicaCancelacion: 'moderada',
          tarifaBaja: 29000,
          tarifaAlta: 35000,
          tarifaParejas: 29000,
          tarifaDiaPersona: 29000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-qk-kayak', nombre: 'Travesía Kayak Río Claro (2,5 h)', tipo: 'experiencia', capacidad: 10, stock: 2, precioBase: 29000, descripcion: 'Incluye kayak, chaleco, casco, traje neopreno y guía certificado.', activo: true, porPersona: true, bloquesHorarios: ['Mañana (10:00–12:30)', 'Tarde (15:00–17:30)'] }
          ],
          metricasCtr: { vistasFicha: 184, clicsUnidad: 67 },
          minNoches: 1,
          capacidadMax: 10,
          capacidadEventos: 20,
          horarioCheckIn: '09:30',
          horarioCheckOut: '18:00',
          servicios: ['Guías certificados', 'Equipamiento completo', 'Estacionamiento', 'Snack local'],
          accesibilidad: ['Apto para principiantes y familias'],
          destacado: false,
          publicada: true,
          imagenPortada: './assets/quilaco-rio.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: false, placeUrl: '', promedio: null, totalResenas: 0, resenasDestacadas: [] }
        },
        {
          id: 'ficha-yumbel',
          emprendedorId: 'emp-yumbel',
          titulo: 'Fogón & Viñas de Yumbel',
          subtitulo: 'Gastronomía campesina al aire libre, cata de cepas patrimoniales y descanso rural',
          descripcion: 'Mesa campestre con pan amasado, asado al palo, vinos del secano interior de Yumbel y opción de estadía en casa patronal restaurada.',
          comuna: 'Yumbel',
          categoria: 'Gastronomía Local',
          categoriasExtra: ['Gastronomía Local', 'Turismo Cultural y Rural'],
          modalidades: ['alojamiento', 'evento_dia'],
          tipoEventoDia: 'Gastronomía Local',
          horarioDia: '12:00 – 20:00',
          politicaCancelacion: 'flexible',
          tarifaBaja: 64000,
          tarifaAlta: 82000,
          tarifaParejas: 58000,
          tarifaDiaPersona: 24000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-yu-almuerzo', nombre: 'Almuerzo campestre + cata de vinos locales', tipo: 'experiencia', capacidad: 16, stock: 2, precioBase: 24000, descripcion: 'Menú 3 tiempos con ingredientes locales y recorrido por viñedo.', activo: true, porPersona: true, bloquesHorarios: ['Almuerzo (13:00–16:00)', 'Atardecer (17:00–20:00)'] },
            { id: 'uni-yu-hab', nombre: 'Habitación Casa Patronal (2 personas)', tipo: 'alojamiento', capacidad: 2, stock: 2, precioBase: 64000, descripcion: 'Desayuno de campo incluido y vista a los viñedos.', activo: true, porPersona: false }
          ],
          metricasCtr: { vistasFicha: 152, clicsUnidad: 49 },
          minNoches: 1,
          capacidadMax: 4,
          capacidadEventos: 30,
          horarioCheckIn: '14:00',
          horarioCheckOut: '12:00',
          servicios: ['Gastronomía típica', 'Cata de vinos', 'Estacionamiento', 'Terraza sombreada'],
          accesibilidad: ['Acceso plano para adultos mayores'],
          destacado: false,
          publicada: true,
          imagenPortada: './assets/yumbel-campo.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: false, placeUrl: '', promedio: null, totalResenas: 0, resenasDestacadas: [] }
        },
        {
          id: 'ficha-mulchen',
          emprendedorId: 'emp-mulchen',
          titulo: 'Tinajas del Bosque Mulchén',
          subtitulo: 'Cabaña rústica con tinaja de ciprés a leña en bosque nativo (Modo Vitrina)',
          descripcion: 'Espacio tranquilo para desconexión en pareja o familia en Mulchén. Emprendimiento en proceso de formalización con atención directa por WhatsApp.',
          comuna: 'Mulchén',
          categoria: 'Tinajas y Spa',
          categoriasExtra: ['Tinajas y Spa', 'Cabañas'],
          modalidades: ['alojamiento', 'evento_dia'],
          tipoEventoDia: 'Tinajas y Spa',
          horarioDia: '11:00 – 21:00',
          politicaCancelacion: 'flexible',
          tarifaBaja: 55000,
          tarifaAlta: 70000,
          tarifaParejas: 55000,
          tarifaDiaPersona: 16000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-mu-cab', nombre: 'Cabaña Bosque + Tinaja 2–4 personas', tipo: 'alojamiento', capacidad: 4, stock: 1, precioBase: 55000, descripcion: 'Consulta disponibilidad y tarifas directamente por WhatsApp.', activo: true, porPersona: false }
          ],
          metricasCtr: { vistasFicha: 98, clicsUnidad: 31 },
          minNoches: 1,
          capacidadMax: 4,
          capacidadEventos: 8,
          horarioCheckIn: '15:00',
          horarioCheckOut: '12:00',
          servicios: ['Tinaja a leña', 'Bosque nativo', 'Estacionamiento'],
          accesibilidad: ['Entorno tranquilo libre de ruido'],
          destacado: false,
          publicada: true,
          imagenPortada: './assets/bosque.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: false, placeUrl: '', promedio: null, totalResenas: 0, resenasDestacadas: [] }
        },
        {
          id: 'ficha-nacimiento',
          emprendedorId: 'emp-nacimiento',
          titulo: 'Alfarería & Cabañas de Nacimiento',
          subtitulo: 'Talleres de greda patrimonial, hospedaje rural y sabores del río Vergara',
          descripcion: 'Vive la tradición alfarera de Nacimiento con talleres guiados en torno, estadía en cabañas familiares y desayuno artesanal.',
          comuna: 'Nacimiento',
          categoria: 'Turismo Cultural y Rural',
          categoriasExtra: ['Turismo Cultural y Rural', 'Cabañas'],
          modalidades: ['alojamiento', 'evento_dia'],
          tipoEventoDia: 'Turismo Cultural y Rural',
          horarioDia: '10:00 – 18:30',
          politicaCancelacion: 'flexible',
          tarifaBaja: 62000,
          tarifaAlta: 78000,
          tarifaParejas: 56000,
          tarifaDiaPersona: 19000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-nac-cab', nombre: 'Cabaña Patrimonial 4 personas', tipo: 'alojamiento', capacidad: 4, stock: 2, precioBase: 62000, descripcion: 'Cabaña equipada con terraza y acceso al taller.', activo: true, porPersona: false },
            { id: 'uni-nac-taller', nombre: 'Taller de alfarería en greda (2 h)', tipo: 'experiencia', capacidad: 10, stock: 2, precioBase: 19000, descripcion: 'Incluye materiales, pieza cocida y once campesina.', activo: true, porPersona: true, bloquesHorarios: ['Mañana (10:30–12:30)', 'Tarde (15:30–17:30)'] }
          ],
          metricasCtr: { vistasFicha: 118, clicsUnidad: 39 },
          minNoches: 1,
          capacidadMax: 4,
          capacidadEventos: 16,
          horarioCheckIn: '15:00',
          horarioCheckOut: '12:00',
          servicios: ['Taller de greda', 'Desayuno artesanal', 'Estacionamiento', 'Wi-Fi'],
          accesibilidad: ['Acceso plano al taller'],
          destacado: false,
          publicada: true,
          imagenPortada: './assets/yumbel-campo.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: false, placeUrl: '', promedio: null, totalResenas: 0, resenasDestacadas: [] }
        },
        {
          id: 'ficha-tucapel',
          emprendedorId: 'emp-tucapel',
          titulo: 'Senderos & Refugio Tucapel',
          subtitulo: 'Trekking guiado por precordillera de Huépil y cabañas con chimenea a leña',
          descripcion: 'Punto de partida ideal para rutas cordilleranas en Tucapel y Laguna del Laja, con refugio calefaccionado y guías locales.',
          comuna: 'Tucapel',
          categoria: 'Trekking y Senderos',
          categoriasExtra: ['Trekking y Senderos', 'Cabañas'],
          modalidades: ['alojamiento', 'evento_dia'],
          tipoEventoDia: 'Trekking y Senderos',
          horarioDia: '08:30 – 18:00',
          politicaCancelacion: 'moderada',
          tarifaBaja: 72000,
          tarifaAlta: 94000,
          tarifaParejas: 65000,
          tarifaDiaPersona: 22000,
          porcentajeAnticipoExperiencia: 50,
          unidades: [
            { id: 'uni-tuc-ref', nombre: 'Refugio Cordillera 4 personas', tipo: 'alojamiento', capacidad: 4, stock: 2, precioBase: 72000, descripcion: 'Chimenea a leña, cocina completa y vista a la precordillera.', activo: true, porPersona: false },
            { id: 'uni-tuc-trek', nombre: 'Trekking guiado Precordillera (4 h)', tipo: 'experiencia', capacidad: 12, stock: 2, precioBase: 22000, descripcion: 'Ruta interpretativa de flora nativa con bastones y colación.', activo: true, porPersona: true, bloquesHorarios: ['Mañana (09:00–13:00)', 'Tarde (14:00–18:00)'] }
          ],
          metricasCtr: { vistasFicha: 134, clicsUnidad: 46 },
          minNoches: 1,
          capacidadMax: 6,
          capacidadEventos: 18,
          horarioCheckIn: '15:00',
          horarioCheckOut: '12:00',
          servicios: ['Chimenea a leña', 'Guías locales', 'Estacionamiento', 'Senderos privados'],
          accesibilidad: ['Rutas nivel familiar y medio'],
          destacado: false,
          publicada: true,
          imagenPortada: './assets/montana.jpg',
          serviciosAdicionales: [],
          googleReviews: { conectado: false, placeUrl: '', promedio: null, totalResenas: 0, resenasDestacadas: [] }
        }
      ],
      destacadosPortada: [
        {
          id: 'port-hui-1',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          titulo: 'Complejo Turístico Huicaleifu',
          subtitulo: 'Cabañas equipadas, tinajas a leña y piscinas en Santa Bárbara',
          fechaInicio: isoDateOffset(-3),
          fechaFin: isoDateOffset(12),
          dias: 15,
          montoPagado: 14990,
          activo: true
        },
        {
          id: 'port-ant-1',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          titulo: 'Refugio Volcán Antuco',
          subtitulo: 'Escapadas cordilleranas y tinajas de ciprés frente al volcán',
          fechaInicio: isoDateOffset(-1),
          fechaFin: isoDateOffset(14),
          dias: 15,
          montoPagado: 14990,
          activo: true
        },
        {
          id: 'port-sl-1',
          fichaId: 'ficha-saltolaja',
          emprendedorId: 'emp-saltolaja',
          titulo: 'Cabañas & Mirador Salto del Laja',
          subtitulo: 'Cabañas familiares con terraza directa hacia las cascadas del Salto del Laja',
          fechaInicio: isoDateOffset(-2),
          fechaFin: isoDateOffset(13),
          dias: 15,
          montoPagado: 14990,
          activo: true
        }
      ],
      media: [
        {
          id: 'med-1',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'imagen',
          seccionGaleria: 'instalaciones',
          titulo: 'Bosque nativo y acceso a Huicaleifu',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-12) + 'T10:15:00Z',
          moderacionVenceEn: isoDateOffset(-11) + 'T10:15:00Z'
        },
        {
          id: 'med-2',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'imagen',
          seccionGaleria: 'alojamiento',
          titulo: 'Vista cordillerana desde sector cabañas',
          src: './assets/montana.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 935381,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-10) + 'T16:30:00Z',
          moderacionVenceEn: isoDateOffset(-9) + 'T16:30:00Z'
        },
        {
          id: 'med-2b',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'imagen',
          seccionGaleria: 'experiencia',
          titulo: 'Entorno de tinajas temperadas y descanso',
          src: './assets/hero.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 116104,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-9) + 'T15:10:00Z',
          moderacionVenceEn: isoDateOffset(-8) + 'T15:10:00Z'
        },
        {
          id: 'med-2c',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'imagen',
          seccionGaleria: 'experiencia',
          titulo: 'Senderos privados para paseos grupales',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-8) + 'T12:00:00Z',
          moderacionVenceEn: isoDateOffset(-7) + 'T12:00:00Z'
        },
        {
          id: 'med-3',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          tipo: 'imagen',
          seccionGaleria: 'instalaciones',
          titulo: 'Entorno natural Río Biobío',
          src: './assets/hero.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 116104,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-9) + 'T11:20:00Z',
          moderacionVenceEn: isoDateOffset(-8) + 'T11:20:00Z'
        },
        {
          id: 'med-3b',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          tipo: 'imagen',
          seccionGaleria: 'experiencia',
          titulo: 'Áreas verdes para paseos y empresas',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-8) + 'T10:05:00Z',
          moderacionVenceEn: isoDateOffset(-7) + 'T10:05:00Z'
        },
        {
          id: 'med-3c',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          tipo: 'imagen',
          seccionGaleria: 'alojamiento',
          titulo: 'Panorámica cordillera desde cabañas',
          src: './assets/montana.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 935381,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-7) + 'T17:15:00Z',
          moderacionVenceEn: isoDateOffset(-6) + 'T17:15:00Z'
        },
        {
          id: 'med-4',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          tipo: 'imagen',
          seccionGaleria: 'alojamiento',
          titulo: 'Panorámica Volcán Antuco',
          src: './assets/montana.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 935381,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-8) + 'T14:00:00Z',
          moderacionVenceEn: isoDateOffset(-7) + 'T14:00:00Z'
        },
        {
          id: 'med-4b',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          tipo: 'imagen',
          seccionGaleria: 'experiencia',
          titulo: 'Bosque nativo junto a las tinajas de ciprés',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-7) + 'T15:20:00Z',
          moderacionVenceEn: isoDateOffset(-6) + 'T15:20:00Z'
        },
        {
          id: 'med-5',
          fichaId: 'ficha-altobiobio',
          emprendedorId: 'emp-altobiobio',
          tipo: 'imagen',
          seccionGaleria: 'experiencia',
          titulo: 'Río Biobío y bosque nativo',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-7) + 'T09:40:00Z',
          moderacionVenceEn: isoDateOffset(-6) + 'T09:40:00Z'
        },
        {
          id: 'med-5b',
          fichaId: 'ficha-altobiobio',
          emprendedorId: 'emp-altobiobio',
          tipo: 'imagen',
          seccionGaleria: 'instalaciones',
          titulo: 'Ruta cordillerana Alto Biobío',
          src: './assets/hero.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 116104,
          estado: 'aprobado',
          motivoRechazo: '',
          createdAt: isoDateOffset(-6) + 'T11:30:00Z',
          moderacionVenceEn: isoDateOffset(-5) + 'T11:30:00Z'
        },
        {
          id: 'med-pending-1',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          tipo: 'imagen',
          seccionGaleria: 'instalaciones',
          titulo: 'Zona de bosque para paseos familiares',
          src: './assets/bosque.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 107560,
          estado: 'pendiente',
          motivoRechazo: '',
          createdAt: hoursAgoIso(10),
          moderacionVenceEn: hoursFromIso(14)
        },
        {
          id: 'med-pending-2',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'imagen',
          seccionGaleria: 'alojamiento',
          titulo: 'Mirador cordillera desde cabaña 4',
          src: './assets/montana.jpg',
          blobKey: null,
          mimeType: 'image/jpeg',
          sizeBytes: 420000,
          estado: 'pendiente',
          motivoRechazo: '',
          createdAt: hoursAgoIso(3),
          moderacionVenceEn: hoursFromIso(21)
        }
      ],
      disponibilidad: {
        'ficha-huicaleifu': {
          [d1]: { estado: 'manual', nota: 'Reserva telefónica familia Soto' },
          [`${d3}__Mañana (10:00–13:00)`]: { estado: 'manual', nota: 'Tinaja reservada por WhatsApp' },
          [todayIso]: { estado: 'ocupado', reservaId: 'res-seed-hoy' },
          [`${todayIso}__Mañana (10:00–13:00)`]: { estado: 'ocupado', reservaId: 'res-seed-hoy-m' },
          [`${todayIso}__Tarde (14:30–17:30)`]: { estado: 'pendiente', reservaId: 'res-seed-hoy-t' },
          [dProx1Ini]: { estado: 'ocupado', reservaId: 'res-seed-2' },
          [`${dProx1Ini}__Tarde (14:30–17:30)`]: { estado: 'manual', nota: 'Tinaja reservada por WhatsApp — Familia Muñoz' },
          [isoDateOffset(7)]: { estado: 'ocupado', reservaId: 'res-seed-2' },
          [dProx2Ini]: { estado: 'ocupado', reservaId: 'res-seed-prox2' },
          [isoDateOffset(11)]: { estado: 'ocupado', reservaId: 'res-seed-prox2' },
          [dPend2Ini]: { estado: 'pendiente', reservaId: 'res-seed-p2' },
          [isoDateOffset(19)]: { estado: 'pendiente', reservaId: 'res-seed-p2' }
        },
        'ficha-quilaco': {
          [d6]: { estado: 'ocupado', reservaId: 'res-seed-3' },
          [d7]: { estado: 'manual', nota: 'Paseo de curso confirmado' }
        },
        'ficha-antuco': {
          [d3]: { estado: 'manual', nota: 'Mantención tinajas' }
        },
        'ficha-altobiobio': {
          [`${isoDateOffset(6)}__Mañana (09:30–13:00)`]: { estado: 'ocupado', reservaId: 'res-seed-alt1' }
        }
      },
      cupones: [
        {
          id: 'cup-biotour10',
          codigoUnicoId: 'ID-BT10-001',
          codigo: 'BIOTOUR10',
          alcance: 'global',
          aplicaModalidad: 'todas',
          fichaId: null,
          emprendedorId: null,
          tipo: 'porcentaje',
          valor: 10,
          topeDescuento: 20000,
          minNoches: 1,
          fechaVencimiento: isoDateOffset(90),
          maxUsos: 100,
          usosActuales: 2,
          asumidoPor: 'biotour',
          activo: true,
          descripcion: 'Campaña BioTour: 10% en estadías y experiencias adheridas'
        },
        {
          id: 'cup-parejas15',
          codigoUnicoId: 'ID-PAR15-HUI',
          codigo: 'PAREJAS15',
          alcance: 'pyme',
          aplicaModalidad: 'alojamiento',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          tipo: 'porcentaje',
          valor: 15,
          topeDescuento: 25000,
          minNoches: 2,
          fechaVencimiento: isoDateOffset(90),
          maxUsos: 40,
          usosActuales: 1,
          asumidoPor: 'pyme',
          activo: true,
          descripcion: 'Cupón propio Huicaleifu (solo Hospedaje): 15% desde 2 noches'
        },
        {
          id: 'cup-verano',
          codigoUnicoId: 'ID-VER-003',
          codigo: 'VERANOBIOBIO',
          alcance: 'global',
          aplicaModalidad: 'alojamiento',
          fichaId: null,
          emprendedorId: null,
          tipo: 'monto',
          valor: 12000,
          topeDescuento: 12000,
          minNoches: 2,
          fechaVencimiento: isoDateOffset(90),
          maxUsos: 60,
          usosActuales: 0,
          asumidoPor: 'biotour',
          activo: true,
          descripcion: 'Campaña BioTour: $12.000 en Hospedajes desde 2 noches'
        }
      ],
      reservas: [
        {
          id: 'res-seed-1',
          codigo: 'BT-2026-4108',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab2',
              nombre: 'Cabaña 2 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 2,
              subtotal: 124000
            }
          ],
          clienteNombre: 'Andrea Valenzuela',
          clienteEmail: 'andrea@correo.cl',
          clienteTelefono: '+56 9 7781 2240',
          fechaInicio: isoDateOffset(-5),
          fechaFin: isoDateOffset(-3),
          noches: 2,
          personas: 2,
          tarifaTipo: 'Cabaña 2 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 124000,
          cuponCodigo: 'PAREJAS15',
          descuentoMonto: 18600,
          cuponAsumidoPor: 'pyme',
          totalTransferir: 105400,
          montoAnticipo50: 52700,
          saldoPendiente50: 52700,
          montoRealRecibido: 105400,
          metodoPago: 'kushki',
          estado: 'Completada',
          porVencer24h: false,
          voucher1: null,
          voucher2Recibido: true,
          voucher2Nota: '',
          createdAt: hoursAgoIso(24 * 8),
          notas: 'Solicita tinaja temperada para el sábado.'
        },
        {
          id: 'res-seed-p2',
          codigo: 'BT-2026-4142',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab4',
              nombre: 'Cabaña 4 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 4,
              subtotal: 150000
            }
          ],
          clienteNombre: 'Javier Contreras',
          clienteEmail: 'jcontreras@correo.cl',
          clienteTelefono: '+56 9 8520 6611',
          fechaInicio: dPend2Ini,
          fechaFin: dPend2Fin,
          noches: 2,
          personas: 4,
          tarifaTipo: 'Cabaña 4 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 150000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 150000,
          montoAnticipo50: 75000,
          saldoPendiente50: 75000,
          montoRealRecibido: null,
          estado: 'Pendiente',
          porVencer24h: false,
          voucher1: {
            fileName: 'voucher1-javier-contreras.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/montana.jpg',
            uploadedAt: hoursAgoIso(4)
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: hoursAgoIso(4),
          notas: 'Llegan alrededor de las 16:00 hrs.'
        },
        {
          id: 'res-seed-hoy',
          codigo: 'BT-2026-4091',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab4',
              nombre: 'Cabaña 4 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 4,
              subtotal: 150000
            }
          ],
          clienteNombre: 'Familia Morales Araya',
          clienteEmail: 'fmorales@correo.cl',
          clienteTelefono: '+56 9 7612 9034',
          fechaInicio: isoDateOffset(-2),
          fechaFin: todayIso,
          noches: 2,
          personas: 4,
          tarifaTipo: 'Cabaña 4 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 150000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 150000,
          montoAnticipo50: 75000,
          saldoPendiente50: 75000,
          montoRealRecibido: 75000,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-familia-morales.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/bosque.jpg',
            uploadedAt: isoDateOffset(-5) + 'T14:00:00Z'
          },
          voucher2Recibido: true,
          voucher2Nota: 'Pagado en recepción al llegar',
          createdAt: isoDateOffset(-5) + 'T14:00:00Z',
          notas: 'Cabaña 2 · Check-out hoy 12:00.'
        },
        {
          id: 'res-seed-hoy-m',
          codigo: 'BT-2026-4120',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'evento_dia',
          bloqueHorario: 'Mañana (10:00–13:00)',
          items: [
            {
              unidadId: 'uni-hui-tinaja',
              nombre: 'Tinaja + Piscina por bloque horario',
              tipo: 'experiencia',
              cantidad: 1,
              noches: 0,
              personas: 4,
              bloqueHorario: 'Mañana (10:00–13:00)',
              subtotal: 88000
            }
          ],
          clienteNombre: 'Camila Herrera',
          clienteEmail: 'viajero@biotour.cl',
          clienteTelefono: '+56 9 8410 1122',
          fechaInicio: todayIso,
          fechaFin: todayIso,
          noches: 0,
          personas: 4,
          tarifaTipo: 'Tinaja + Piscina · Mañana (10:00–13:00)',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 88000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 88000,
          montoAnticipo50: 44000,
          saldoPendiente50: 44000,
          montoRealRecibido: 44000,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-camila-herrera.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/hero.jpg',
            uploadedAt: isoDateOffset(-2) + 'T11:20:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-2) + 'T11:20:00Z',
          notas: 'Tinaja temperada + piscina bloque mañana.'
        },
        {
          id: 'res-seed-hoy-t',
          codigo: 'BT-2026-4155',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'evento_dia',
          bloqueHorario: 'Tarde (14:30–17:30)',
          items: [
            {
              unidadId: 'uni-hui-tinaja',
              nombre: 'Tinaja + Piscina por bloque horario',
              tipo: 'experiencia',
              cantidad: 1,
              noches: 0,
              personas: 6,
              bloqueHorario: 'Tarde (14:30–17:30)',
              subtotal: 132000
            }
          ],
          clienteNombre: 'Rodrigo Sandoval',
          clienteEmail: 'rsandoval@correo.cl',
          clienteTelefono: '+56 9 7922 5400',
          fechaInicio: todayIso,
          fechaFin: todayIso,
          noches: 0,
          personas: 6,
          tarifaTipo: 'Tinaja + Piscina · Tarde (14:30–17:30)',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 132000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 132000,
          montoAnticipo50: 66000,
          saldoPendiente50: 66000,
          montoRealRecibido: null,
          estado: 'Pendiente',
          porVencer24h: false,
          voucher1: {
            fileName: 'voucher1-rodrigo-sandoval.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/montana.jpg',
            uploadedAt: hoursAgoIso(2)
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: hoursAgoIso(2),
          notas: 'Paseo familiar de tarde.'
        },
        {
          id: 'res-seed-2',
          codigo: 'BT-2026-3984',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab4',
              nombre: 'Cabaña 4 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 4,
              subtotal: 150000
            }
          ],
          clienteNombre: 'Carlos Mendoza',
          clienteEmail: 'cmendoza@correo.cl',
          clienteTelefono: '+56 9 9123 4401',
          fechaInicio: dProx1Ini,
          fechaFin: dProx1Fin,
          noches: 2,
          personas: 4,
          tarifaTipo: 'Cabaña 4 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 150000,
          cuponCodigo: 'BIOTOUR10',
          descuentoMonto: 15000,
          cuponAsumidoPor: 'biotour',
          totalTransferir: 135000,
          montoAnticipo50: 67500,
          saldoPendiente50: 67500,
          montoRealRecibido: 67500,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-carlos-mendoza.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/bosque.jpg',
            uploadedAt: isoDateOffset(-4) + 'T15:10:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-4) + 'T15:10:00Z',
          notas: 'Familia con 2 niños.'
        },
        {
          id: 'res-seed-prox2',
          codigo: 'BT-2026-4055',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab2',
              nombre: 'Cabaña 2 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 2,
              subtotal: 124000
            }
          ],
          clienteNombre: 'Paula Figueroa',
          clienteEmail: 'paula.figueroa@correo.cl',
          clienteTelefono: '+56 9 9340 2188',
          fechaInicio: dProx2Ini,
          fechaFin: dProx2Fin,
          noches: 2,
          personas: 2,
          tarifaTipo: 'Cabaña 2 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 124000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 124000,
          montoAnticipo50: 62000,
          saldoPendiente50: 62000,
          montoRealRecibido: 62000,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-paula-figueroa.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/hero.jpg',
            uploadedAt: isoDateOffset(-2) + 'T16:40:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-2) + 'T16:40:00Z',
          notas: 'Aniversario de pareja.'
        },
        {
          id: 'res-seed-hist2',
          codigo: 'BT-2026-3890',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-hui-cab4',
              nombre: 'Cabaña 4 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 4,
              subtotal: 150000
            }
          ],
          clienteNombre: 'Camila Herrera',
          clienteEmail: 'viajero@biotour.cl',
          clienteTelefono: '+56 9 8410 1122',
          fechaInicio: isoDateOffset(-9),
          fechaFin: isoDateOffset(-7),
          noches: 2,
          personas: 4,
          tarifaTipo: 'Cabaña 4 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 150000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 150000,
          montoAnticipo50: 75000,
          saldoPendiente50: 75000,
          montoRealRecibido: 75000,
          estado: 'Completada',
          voucher1: {
            fileName: 'voucher1-camila-hist.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/montana.jpg',
            uploadedAt: isoDateOffset(-12) + 'T11:20:00Z'
          },
          voucher2Recibido: true,
          voucher2Nota: 'Saldo 50% recibido al llegar',
          createdAt: isoDateOffset(-12) + 'T11:20:00Z',
          notas: 'Estadía familiar completada.'
        },
        {
          id: 'res-seed-hist3',
          codigo: 'BT-2026-3744',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'evento_dia',
          items: [
            {
              unidadId: 'uni-hui-tinaja',
              nombre: 'Tinaja + Piscina por bloque horario',
              tipo: 'experiencia',
              cantidad: 1,
              noches: 0,
              personas: 15,
              subtotal: 330000
            }
          ],
          clienteNombre: 'Equipo Forestal Biobío',
          clienteEmail: 'bienestar@forestalbiobio.cl',
          clienteTelefono: '+56 9 6890 1200',
          fechaInicio: isoDateOffset(-15),
          fechaFin: isoDateOffset(-15),
          noches: 0,
          personas: 15,
          tarifaTipo: 'Tinaja + Piscina por bloque horario',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 330000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 330000,
          montoAnticipo50: 165000,
          saldoPendiente50: 165000,
          montoRealRecibido: 165000,
          estado: 'Completada',
          voucher1: {
            fileName: 'voucher1-forestal-biobio.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/hero.jpg',
            uploadedAt: isoDateOffset(-19) + 'T09:15:00Z'
          },
          voucher2Recibido: true,
          voucher2Nota: 'Saldo 50% confirmado',
          createdAt: isoDateOffset(-19) + 'T09:15:00Z',
          notas: 'Jornada empresarial.'
        },
        {
          id: 'res-seed-4',
          codigo: 'BT-2026-3805',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          modalidad: 'alojamiento',
          items: [],
          clienteNombre: 'Rodrigo Paredes',
          clienteEmail: 'rparedes@correo.cl',
          clienteTelefono: '+56 9 6422 9901',
          fechaInicio: isoDateOffset(-5),
          fechaFin: isoDateOffset(-3),
          noches: 2,
          personas: 2,
          tarifaTipo: 'Cabaña 2 personas',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 124000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 124000,
          montoAnticipo50: 62000,
          saldoPendiente50: 62000,
          montoRealRecibido: 0,
          estado: 'Rechazada',
          voucher1: {
            fileName: 'comprobante-incompleto.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/hero.jpg',
            uploadedAt: isoDateOffset(-6) + 'T20:10:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-6) + 'T20:10:00Z',
          notas: 'Fecha liberada por comprobante no verificado.'
        },
        {
          id: 'res-seed-3',
          codigo: 'BT-2026-3912',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-qui-cab4',
              nombre: 'Cabaña Familiar 4 personas (A/C)',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 1,
              personas: 4,
              subtotal: 65000
            }
          ],
          clienteNombre: 'Marcela Rojas',
          clienteEmail: 'marcela.rojas@correo.cl',
          clienteTelefono: '+56 9 8840 1122',
          fechaInicio: d6,
          fechaFin: isoDateOffset(13),
          noches: 1,
          personas: 4,
          tarifaTipo: 'Cabaña Familiar 4 personas (A/C)',
          politicaCancelacion: 'moderada',
          aceptoTerminos: true,
          precioBruto: 65000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 65000,
          montoAnticipo50: 32500,
          saldoPendiente50: 32500,
          montoRealRecibido: 32500,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-marcela-rojas.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/montana.jpg',
            uploadedAt: isoDateOffset(-3) + 'T11:45:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-3) + 'T11:45:00Z',
          notas: 'Consulta por traslado desde Santa Bárbara.'
        },
        {
          id: 'res-seed-q2',
          codigo: 'BT-2026-3821',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          modalidad: 'evento_dia',
          items: [
            {
              unidadId: 'uni-qui-paseo',
              nombre: 'Jornada Piscina y Áreas Verdes',
              tipo: 'experiencia',
              cantidad: 1,
              noches: 0,
              personas: 18,
              subtotal: 324000
            }
          ],
          clienteNombre: 'Martín Toledo',
          clienteEmail: 'martin.toledo@correo.cl',
          clienteTelefono: '+56 9 7310 8821',
          fechaInicio: isoDateOffset(-8),
          fechaFin: isoDateOffset(-8),
          noches: 0,
          personas: 18,
          tarifaTipo: 'Jornada Piscina y Áreas Verdes',
          politicaCancelacion: 'moderada',
          aceptoTerminos: true,
          precioBruto: 324000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 324000,
          montoAnticipo50: 162000,
          saldoPendiente50: 162000,
          montoRealRecibido: 162000,
          estado: 'Completada',
          voucher1: {
            fileName: 'voucher1-martin-toledo.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/bosque.jpg',
            uploadedAt: isoDateOffset(-11) + 'T15:30:00Z'
          },
          voucher2Recibido: true,
          voucher2Nota: 'Saldo recibido en parcela',
          createdAt: isoDateOffset(-11) + 'T15:30:00Z',
          notas: 'Paseo grupal.'
        },
        {
          id: 'res-seed-ant1',
          codigo: 'BT-2026-3866',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          modalidad: 'alojamiento',
          items: [
            {
              unidadId: 'uni-ant-cab4',
              nombre: 'Refugio Montaña 4 personas',
              tipo: 'alojamiento',
              cantidad: 1,
              noches: 2,
              personas: 4,
              subtotal: 164000
            }
          ],
          clienteNombre: 'Cristián Espinoza',
          clienteEmail: 'cespinoza@correo.cl',
          clienteTelefono: '+56 9 9455 7710',
          fechaInicio: isoDateOffset(-6),
          fechaFin: isoDateOffset(-4),
          noches: 2,
          personas: 4,
          tarifaTipo: 'Refugio Montaña 4 personas',
          politicaCancelacion: 'estricta',
          aceptoTerminos: true,
          precioBruto: 164000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 164000,
          montoAnticipo50: 82000,
          saldoPendiente50: 82000,
          montoRealRecibido: 82000,
          estado: 'Completada',
          voucher1: {
            fileName: 'voucher1-cristian-espinoza.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/montana.jpg',
            uploadedAt: isoDateOffset(-9) + 'T18:05:00Z'
          },
          voucher2Recibido: true,
          voucher2Nota: 'Confirmado al check-in',
          createdAt: isoDateOffset(-9) + 'T18:05:00Z',
          notas: 'Estadía completada con tinaja.'
        },
        {
          id: 'res-seed-alt1',
          codigo: 'BT-2026-4077',
          fichaId: 'ficha-altobiobio',
          emprendedorId: 'emp-altobiobio',
          modalidad: 'evento_dia',
          bloqueHorario: 'Mañana (09:30–13:00)',
          items: [
            {
              unidadId: 'uni-alt-rafting',
              nombre: 'Bajada Rafting + Almuerzo Típico',
              tipo: 'experiencia',
              cantidad: 1,
              noches: 0,
              personas: 6,
              bloqueHorario: 'Mañana (09:30–13:00)',
              subtotal: 270000
            }
          ],
          clienteNombre: 'Club Outdoor Concepción',
          clienteEmail: 'contacto@outdoorconce.cl',
          clienteTelefono: '+56 9 6190 4430',
          fechaInicio: isoDateOffset(6),
          fechaFin: isoDateOffset(6),
          noches: 0,
          personas: 6,
          tarifaTipo: 'Bajada Rafting + Almuerzo Típico',
          politicaCancelacion: 'flexible',
          aceptoTerminos: true,
          precioBruto: 270000,
          cuponCodigo: null,
          descuentoMonto: 0,
          cuponAsumidoPor: null,
          totalTransferir: 270000,
          montoAnticipo50: 135000,
          saldoPendiente50: 135000,
          montoRealRecibido: 135000,
          estado: 'Reservado',
          voucher1: {
            fileName: 'voucher1-club-outdoor.jpg',
            mimeType: 'image/jpeg',
            blobKey: null,
            previewUrl: './assets/hero.jpg',
            uploadedAt: isoDateOffset(-2) + 'T13:20:00Z'
          },
          voucher2Recibido: false,
          voucher2Nota: '',
          createdAt: isoDateOffset(-2) + 'T13:20:00Z',
          notas: 'Salida rafting nivel familiar.'
        }
      ],
      contactosDirectos: [
        {
          id: 'dir-seed-1',
          codigo: 'DIR-2026-1042',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          emprendedorNombre: 'Complejo Turístico Huicaleifu',
          comuna: 'Santa Bárbara',
          canal: 'WhatsApp',
          destinoTipo: 'biotour_concierge',
          telefonoDestino: '+56 9 8200 4410',
          clienteNombre: 'Rosa Sepúlveda',
          motivo: 'Accesibilidad',
          estado: 'Convertido a reserva',
          createdAt: isoDateOffset(-6) + 'T14:20:00Z'
        },
        {
          id: 'dir-seed-2',
          codigo: 'DIR-2026-1089',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          emprendedorNombre: 'Complejo Turístico Huicaleifu',
          comuna: 'Santa Bárbara',
          canal: 'Teléfono',
          destinoTipo: 'biotour_concierge',
          telefonoDestino: '+56 9 8200 4410',
          clienteNombre: 'Sergio Morales',
          motivo: 'Evento grupal',
          estado: 'Respondido',
          createdAt: isoDateOffset(-3) + 'T11:05:00Z'
        },
        {
          id: 'dir-seed-3',
          codigo: 'DIR-2026-1124',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          emprendedorNombre: 'Parcela Familiar Río Biobío',
          comuna: 'Quilaco',
          canal: 'WhatsApp',
          destinoTipo: 'biotour_concierge',
          telefonoDestino: '+56 9 8200 4410',
          clienteNombre: 'Verónica Lagos',
          motivo: 'Evento grupal',
          estado: 'Convertido a reserva',
          createdAt: isoDateOffset(-4) + 'T17:45:00Z'
        },
        {
          id: 'dir-seed-5',
          codigo: 'DIR-2026-1190',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          emprendedorNombre: 'Refugio Volcán Antuco',
          comuna: 'Antuco',
          canal: 'WhatsApp',
          destinoTipo: 'biotour_concierge',
          telefonoDestino: '+56 9 8200 4410',
          clienteNombre: 'Francisca Muñoz',
          motivo: 'Disponibilidad',
          estado: 'Registrado',
          createdAt: isoDateOffset(-2) + 'T19:15:00Z'
        }
      ],
      planes: [
        {
          id: 'plan-presencia',
          codigo: 'Plan 1',
          nombre: 'Plan 1 — Presencia Digital',
          precioMensual: 24990,
          precioTexto: '$24.990 MENSUAL',
          esCotizable: false,
          periodo: 'mensual',
          periodoDias: 30,
          maxFichas: 1,
          maxUnidades: 20,
          maxFotos: 20,
          maxVideos: 2,
          permiteIcal: true,
          permiteGoogleCalendar: true,
          permiteCupones: false,
          permiteAnaliticaCtr: true,
          incluyeContenidoMensual: false,
          tagline: 'Tu emprendimiento visible, reservable y siempre disponible en BioTour.',
          beneficiosLista: [
            'Perfil completo (galería de fotos, descripción, servicios, ubicación y más)',
            'Gestiona tus reservas desde tu calendario',
            'Mayor visibilidad en la red turística de BioTour',
            'Sin costo de comisión: recibe el 100% del valor de tus reservas',
            'Sincronización con Google Calendar incluida'
          ],
          beneficios: 'Perfil completo, gestión de reservas, mayor visibilidad, 0% comisión (100% para ti) y sincronización con Google Calendar',
          activo: true
        },
        {
          id: 'plan-impulso',
          codigo: 'Plan 2',
          nombre: 'Plan 2 — Impulso BioTour',
          precioMensual: 119990,
          precioTexto: '$119.990 MENSUAL',
          esCotizable: false,
          periodo: 'mensual',
          periodoDias: 30,
          maxFichas: 1,
          maxUnidades: 99,
          maxFotos: 40,
          maxVideos: 5,
          permiteIcal: true,
          permiteGoogleCalendar: true,
          permiteCupones: true,
          permiteAnaliticaCtr: true,
          incluyeContenidoMensual: true,
          tagline: 'Presencia en la plataforma + difusión mensual para atraer más reservas y visitantes.',
          beneficiosLista: [
            'Todo lo del Plan 1 (perfil, gestión de reservas, Google Calendar y 0% comisión)',
            '1 video mensual en redes BioTour: Instagram, Facebook, YouTube y TikTok',
            'Mayor alcance, confianza y reservas'
          ],
          beneficios: 'Todo lo del Plan 1 + 1 video mensual en redes BioTour (Instagram, Facebook, YouTube y TikTok) + cupones propios y mayor alcance',
          activo: true
        },
        {
          id: 'plan-medida',
          codigo: 'Plan 3',
          nombre: 'Plan 3 — BioTour a tu Medida',
          precioMensual: 0,
          precioTexto: 'Conversemos',
          esCotizable: true,
          periodo: 'mensual',
          periodoDias: 30,
          maxFichas: 1,
          maxUnidades: 99,
          maxFotos: 60,
          maxVideos: 12,
          permiteIcal: true,
          permiteGoogleCalendar: true,
          permiteCupones: true,
          permiteAnaliticaCtr: true,
          incluyeContenidoMensual: false,
          tagline: 'Armemos tu plan ideal: solución integral, flexible y personalizada para potenciar al máximo tu emprendimiento.',
          beneficiosLista: [
            'Estrategia personalizada según tus objetivos y temporada',
            'Mayor producción audiovisual (más videos, reels y coberturas especiales)',
            'Campañas de alto impacto en la plataforma y en redes BioTour',
            'Acompañamiento continuo y asesoría estratégica'
          ],
          beneficios: 'Estrategia personalizada, mayor producción audiovisual, campañas de alto impacto y acompañamiento continuo',
          activo: true
        }
      ],
      suscripciones: [
        {
          id: 'sub-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          planId: 'plan-impulso',
          estado: 'Por vencer',
          fechaInicio: isoDateOffset(-25),
          fechaVencimiento: isoDateOffset(5),
          voucher: null,
          motivoRechazo: ''
        },
        {
          id: 'sub-quilaco',
          emprendedorId: 'emp-quilaco',
          planId: 'plan-presencia',
          estado: 'Activa',
          fechaInicio: isoDateOffset(-10),
          fechaVencimiento: isoDateOffset(20),
          voucher: null,
          motivoRechazo: ''
        },
        {
          id: 'sub-antuco',
          emprendedorId: 'emp-antuco',
          planId: 'plan-medida',
          estado: 'Activa',
          fechaInicio: isoDateOffset(-12),
          fechaVencimiento: isoDateOffset(18),
          voucher: null,
          motivoRechazo: ''
        },
        {
          id: 'sub-altobiobio',
          emprendedorId: 'emp-altobiobio',
          planId: 'plan-presencia',
          estado: 'Activa',
          fechaInicio: isoDateOffset(-15),
          fechaVencimiento: isoDateOffset(22),
          voucher: null,
          motivoRechazo: ''
        }
      ],
      solicitudesContenidoMensual: [
        {
          id: 'cnt-hui-1',
          emprendedorId: 'emp-huicaleifu',
          mes: 'Mes actual',
          formato: 'Reel vertical + set 6 fotos de tinajas',
          estado: 'En producción',
          nota: 'Grabación coordinada para el próximo viernes en Santa Bárbara.',
          updatedAt: isoDateOffset(-1) + 'T15:00:00Z'
        },
        {
          id: 'cnt-hui-2',
          emprendedorId: 'emp-huicaleifu',
          mes: 'Mes anterior',
          formato: 'Video recorrido 7 cabañas',
          estado: 'Publicado',
          nota: 'Entregado y publicado en portada BioTour.',
          updatedAt: isoDateOffset(-20) + 'T18:00:00Z'
        }
      ],
      resenas: [
        {
          id: 'rev-1',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          reservaId: 'res-seed-hist2',
          reservaCodigo: 'BT-2026-3890',
          clienteNombre: 'Camila Herrera',
          clienteEmail: 'viajero@biotour.cl',
          calificacion: 5,
          criteriosEspecificos: { atencion: 5, limpieza: 5, cumplimiento: 5, seguridad: 5, precioCalidad: 5 },
          comentario: 'Cabañas muy limpias, entorno tranquilo y excelente atención al llegar.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: {
            texto: '¡Muchas gracias Camila! Los esperamos en una próxima escapada a Santa Bárbara.',
            fecha: isoDateOffset(-5) + 'T11:00:00Z'
          },
          createdAt: isoDateOffset(-6) + 'T16:00:00Z'
        },
        {
          id: 'rev-hui-2',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          reservaId: 'res-seed-hist1',
          reservaCodigo: 'BT-2026-3842',
          clienteNombre: 'Sebastián Lagos',
          clienteEmail: 'slagos@correo.cl',
          calificacion: 5,
          criteriosEspecificos: { atencion: 5, limpieza: 5, cumplimiento: 5, seguridad: 5, precioCalidad: 4 },
          comentario: 'Tinajas impecables y desayuno campestre delicioso. Superó nuestras expectativas.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-11) + 'T14:20:00Z'
        },
        {
          id: 'rev-hui-3',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          reservaId: 'res-seed-hist3',
          reservaCodigo: 'BT-2026-3795',
          clienteNombre: 'Paula Mendoza',
          clienteEmail: 'pmendoza@correo.cl',
          calificacion: 5,
          criteriosEspecificos: { atencion: 5, limpieza: 5, cumplimiento: 5, seguridad: 5, precioCalidad: 5 },
          comentario: 'Ideal para ir con niños, piscina segura y senderos bien señalizados.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-15) + 'T18:00:00Z'
        },
        {
          id: 'rev-hui-4',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          reservaId: 'res-seed-hist4',
          reservaCodigo: 'BT-2026-3740',
          clienteNombre: 'Andrés Valdivia',
          clienteEmail: 'avaldivia@correo.cl',
          calificacion: 4,
          criteriosEspecificos: { atencion: 5, limpieza: 4, cumplimiento: 5, seguridad: 4, precioCalidad: 4 },
          comentario: 'Muy buen fin de semana, todo tal cual lo publicado.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-19) + 'T09:40:00Z'
        },
        {
          id: 'rev-hui-5',
          fichaId: 'ficha-huicaleifu',
          emprendedorId: 'emp-huicaleifu',
          reservaId: 'res-seed-hist5',
          reservaCodigo: 'BT-2026-3701',
          clienteNombre: 'Javiera Pinto',
          clienteEmail: 'jpinto@correo.cl',
          calificacion: 5,
          criteriosEspecificos: { atencion: 5, limpieza: 5, cumplimiento: 5, seguridad: 5, precioCalidad: 5 },
          comentario: 'Hermoso lugar, atención cercana y rápida.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-22) + 'T20:10:00Z'
        },
        {
          id: 'rev-2',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          reservaId: 'res-seed-ant1',
          reservaCodigo: 'BT-2026-3866',
          clienteNombre: 'Cristián Espinoza',
          clienteEmail: 'cespinoza@correo.cl',
          calificacion: 5,
          criteriosEspecificos: { atencion: 5, limpieza: 5, cumplimiento: 5, seguridad: 5, precioCalidad: 4 },
          comentario: 'Vista increíble al volcán y tinaja caliente perfecta para la tarde.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-3) + 'T11:30:00Z'
        },
        {
          id: 'rev-ant-2',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          reservaId: 'res-seed-ant2',
          reservaCodigo: 'BT-2026-3810',
          clienteNombre: 'Fernanda Ríos',
          clienteEmail: 'frios@correo.cl',
          calificacion: 4,
          criteriosEspecificos: { atencion: 4, limpieza: 5, cumplimiento: 4, seguridad: 5, precioCalidad: 4 },
          comentario: 'Cabaña muy cómoda y calefaccionada, volveríamos en invierno.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-9) + 'T17:15:00Z'
        },
        {
          id: 'rev-ant-3',
          fichaId: 'ficha-antuco',
          emprendedorId: 'emp-antuco',
          reservaId: 'res-seed-ant3',
          reservaCodigo: 'BT-2026-3782',
          clienteNombre: 'Tomás Fuentes',
          clienteEmail: 'tfuentes@correo.cl',
          calificacion: 4,
          criteriosEspecificos: { atencion: 4, limpieza: 4, cumplimiento: 4, seguridad: 4, precioCalidad: 4 },
          comentario: 'Excelente ubicación cerca de Laguna del Laja.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-14) + 'T12:00:00Z'
        },
        {
          id: 'rev-alert-1',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          reservaId: 'res-seed-q2',
          reservaCodigo: 'BT-2026-3821',
          clienteNombre: 'Martín Toledo',
          clienteEmail: 'martin.toledo@correo.cl',
          calificacion: 2,
          criteriosEspecificos: { atencion: 3, limpieza: 2, cumplimiento: 2, seguridad: 3, precioCalidad: 2 },
          comentario: 'La piscina estaba en mantención parcial y no se avisó antes de llegar.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-8) + 'T19:10:00Z'
        },
        {
          id: 'rev-alert-2',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          reservaId: 'res-seed-q3',
          reservaCodigo: 'BT-2026-3804',
          clienteNombre: 'Carolina Díaz',
          clienteEmail: 'cdiaz@correo.cl',
          calificacion: 2,
          criteriosEspecificos: { atencion: 3, limpieza: 2, cumplimiento: 2, seguridad: 3, precioCalidad: 2 },
          comentario: 'Faltó limpieza en cocina y el aire acondicionado no enfrió bien.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-6) + 'T10:05:00Z'
        },
        {
          id: 'rev-alert-3',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          reservaId: 'res-seed-q4',
          reservaCodigo: 'BT-2026-3788',
          clienteNombre: 'Gonzalo Vera',
          clienteEmail: 'gvera@correo.cl',
          calificacion: 3,
          criteriosEspecificos: { atencion: 4, limpieza: 3, cumplimiento: 3, seguridad: 3, precioCalidad: 3 },
          comentario: 'Buena disposición de los dueños, pero las cabañas necesitan mantención.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-5) + 'T15:30:00Z'
        },
        {
          id: 'rev-alert-4',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          reservaId: 'res-seed-q5',
          reservaCodigo: 'BT-2026-3771',
          clienteNombre: 'Claudia Navarro',
          clienteEmail: 'cnavarro@correo.cl',
          calificacion: 2,
          criteriosEspecificos: { atencion: 2, limpieza: 2, cumplimiento: 2, seguridad: 3, precioCalidad: 2 },
          comentario: 'Hubo retraso de una hora para entregar la cabaña.',
          verificada: true,
          estadoModeracion: 'aprobada',
          visiblePublica: true,
          revisadaAdmin: true,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-3) + 'T13:20:00Z'
        },
        {
          id: 'rev-alert-5',
          fichaId: 'ficha-quilaco',
          emprendedorId: 'emp-quilaco',
          reservaId: 'res-seed-q6',
          reservaCodigo: 'BT-2026-3755',
          clienteNombre: 'Pedro Morales',
          clienteEmail: 'pmorales@correo.cl',
          calificacion: 1,
          criteriosEspecificos: { atencion: 2, limpieza: 1, cumplimiento: 1, seguridad: 2, precioCalidad: 1 },
          comentario: 'El agua caliente falló durante la noche y no hubo solución oportuna.',
          verificada: true,
          estadoModeracion: 'pendiente',
          visiblePublica: false,
          revisadaAdmin: false,
          respuestaEmprendedor: null,
          createdAt: isoDateOffset(-1) + 'T10:05:00Z'
        }
      ],
      listaNegraUsuarios: [
        {
          id: 'bl-seed-1',
          emailHash: sha256Hex('spam.demo@correo.cl'),
          emailEnmascarado: 'sp***@correo.cl',
          nombre: 'Cuenta bloqueada preventiva',
          motivo: 'Uso reiterado de reservas falsas y comentarios ofensivos.',
          fechaBloqueo: isoDateOffset(-14) + 'T12:00:00Z',
          activo: true
        }
      ],
      solicitudesAfiliacion: [
        {
          id: 'afi-seed-1',
          via: 'autoregistro',
          nombreComercial: 'Cabañas Salto del Laja',
          titular: 'Segundo Ortiz',
          rutTipo: 'personal',
          rut: '10.482.910-4',
          comuna: 'Cabrero',
          telefono: '+56 9 7640 2219',
          correo: 'cabanas.ortiz@correo.cl',
          servicios: ['alojamiento'],
          descripcion: '3 cabañas familiares cerca del Salto del Laja con estacionamiento privado.',
          planInicialId: 'plan-presencia',
          estado: 'En revisión',
          motivoRechazo: '',
          createdAt: hoursAgoIso(6)
        },
        {
          id: 'afi-seed-2',
          via: 'autoregistro',
          nombreComercial: 'Mirador Los Pinos (Prueba)',
          titular: 'Luis Gómez',
          rutTipo: 'personal',
          rut: '14.210.553-8',
          comuna: 'Mulchén',
          telefono: '+56 9 6500 1180',
          correo: 'mirador.pinos@correo.cl',
          servicios: ['evento_dia'],
          descripcion: 'Sector de picnic sin fotos verificadas aún.',
          planInicialId: 'plan-presencia',
          estado: 'Rechazada',
          motivoRechazo: 'Falta teléfono de contacto verificado.',
          createdAt: isoDateOffset(-3) + 'T14:20:00Z'
        }
      ],
      notificaciones: [
        {
          id: 'not-1',
          tipo: 'foto_nueva_sla_24h',
          destinatarioRol: 'admin',
          titulo: '2 fotos nuevas pendientes (plazo 24 h)',
          detalle: 'Complejo Huicaleifu y Parcela Río Biobío subieron material esperando validación dentro de 24 h.',
          leida: false,
          createdAt: hoursAgoIso(3)
        },
        {
          id: 'not-2',
          tipo: 'alerta_permanencia',
          destinatarioRol: 'admin',
          titulo: 'Alerta de permanencia (< 3,0 ★): Parcela Familiar Río Biobío',
          detalle: 'Promedio real 2,0 ★ con 5 evaluaciones verificadas. Requiere revisión y suspensión inmediata según estándar BioTour.',
          leida: false,
          createdAt: isoDateOffset(-1) + 'T10:05:00Z'
        },
        {
          id: 'not-3',
          tipo: 'afiliacion_recibida',
          destinatarioRol: 'admin',
          titulo: 'Nueva solicitud de afiliación (En revisión)',
          detalle: 'Cabañas Salto del Laja (Cabrero · RUT personal) solicitó afiliarse al Plan 1 — Presencia Digital.',
          leida: false,
          createdAt: hoursAgoIso(6)
        },
        {
          id: 'not-4',
          tipo: 'reserva_nueva',
          destinatarioRol: 'emprendedor',
          titulo: 'Nueva reserva pendiente (BT-2026-4155)',
          detalle: 'Rodrigo Sandoval adjuntó comprobante de pago total (100%).',
          leida: false,
          createdAt: hoursAgoIso(2)
        }
      ],
      metricas: {
        visitasPortal: 1284,
        busquedasAsistente: 312,
        reservasCreadas: 14,
        reservasConfirmadas: 11,
        reservasAnuladas: 1,
        cuponesCanjeados: 2,
        ultimaActualizacion: new Date().toISOString()
      },
      auditoria: [
        {
          id: 'aud-1',
          fecha: isoDateOffset(-1) + 'T19:22:00Z',
          actor: 'Viajero (Andrea Valenzuela)',
          accion: 'Solicitud de reserva',
          detalle: 'Código BT-2026-4108 en Complejo Turístico Huicaleifu (comprobante de pago total adjunto).'
        },
        {
          id: 'aud-2',
          fecha: isoDateOffset(-3) + 'T12:15:00Z',
          actor: 'Emprendedor (Parcela Familiar Río Biobío)',
          accion: 'Pago aprobado',
          detalle: 'Reserva BT-2026-3912 pasó a estado Reservado.'
        },
        {
          id: 'aud-3',
          fecha: isoDateOffset(-2) + 'T19:15:00Z',
          actor: 'WhatsApp BioTour (DIR-2026-1190)',
          accion: 'Consulta canalizada vía BioTour',
          detalle: 'Francisca Muñoz consultó por Refugio Volcán Antuco (Disponibilidad).'
        }
      ]
    };
  }

  /* ---------- Ciclo de vida automático de reservas ---------- */
  function syncReservationLifecycle(state) {
    if (!state || !Array.isArray(state.reservas)) return false;
    const todayIso = isoDateOffset(0);
    const nowMs = Date.now();
    let mutated = false;

    state.reservas.forEach((r) => {
      if (r.estado === 'Reservado' && r.fechaFin && r.fechaFin < todayIso) {
        r.estado = 'Completada';
        r.completedAt = r.completedAt || new Date().toISOString();
        if (r.porVencer24h) r.porVencer24h = false;
        mutated = true;
      }

      if (r.estado === 'Pendiente') {
        const createdMs = new Date(r.createdAt).getTime();
        const isExpired24h = !isNaN(createdMs) && nowMs - createdMs > 86400000;
        if (Boolean(r.porVencer24h) !== isExpired24h) {
          r.porVencer24h = isExpired24h;
          mutated = true;
        }
      } else if (r.porVencer24h) {
        r.porVencer24h = false;
        mutated = true;
      }
    });

    return mutated;
  }

  /* ---------- Datos compartidos entre navegadores (services/reservasCompartidas.js) ---------- */
  const LISTAS_COMPARTIDAS = ['reservas', 'anotaciones', 'notificaciones'];
  const leidoDe = new WeakMap(); // estado en memoria → texto de localStorage desde el que se leyó
  const compartidas = () => (global.BioTourCompartidas && global.BioTourCompartidas.estaActivo() ? global.BioTourCompartidas : null);

  // Cambios entre dos versiones, elemento por elemento.
  function calcularCambios(antes, ahora) {
    const ops = [];
    LISTAS_COMPARTIDAS.forEach((col) => {
      const previos = new Map((antes[col] || []).map((x) => [x.id, JSON.stringify(x)]));
      const actuales = ahora[col] || [];
      (col === 'anotaciones' ? actuales : [...actuales].reverse()).forEach((x) => {
        if (previos.get(x.id) !== JSON.stringify(x)) ops.push({ col, id: x.id, valor: x });
      });
      if (col === 'anotaciones') {
        const quedan = new Set(actuales.map((x) => x.id));
        previos.forEach((_v, id) => { if (!quedan.has(id)) ops.push({ col, id, valor: null }); });
      }
    });
    const dAntes = antes.disponibilidad || {};
    const dAhora = ahora.disponibilidad || {};
    new Set([...Object.keys(dAntes), ...Object.keys(dAhora)]).forEach((ficha) => {
      const a = dAntes[ficha] || {};
      const b = dAhora[ficha] || {};
      new Set([...Object.keys(a), ...Object.keys(b)]).forEach((clave) => {
        if (JSON.stringify(a[clave]) !== JSON.stringify(b[clave])) {
          ops.push({ col: 'disponibilidad', ficha, clave, valor: b[clave] === undefined ? null : b[clave] });
        }
      });
    });
    return ops;
  }

  function aplicarCambios(datos, ops) {
    ops.forEach((op) => {
      if (op.col === 'disponibilidad') {
        if (!datos.disponibilidad[op.ficha]) datos.disponibilidad[op.ficha] = {};
        if (op.valor == null) delete datos.disponibilidad[op.ficha][op.clave];
        else datos.disponibilidad[op.ficha][op.clave] = op.valor;
        return;
      }
      if (!Array.isArray(datos[op.col])) datos[op.col] = [];
      const lista = datos[op.col];
      const i = lista.findIndex((x) => x.id === op.id);
      if (op.valor == null) { if (i >= 0) lista.splice(i, 1); }
      else if (i >= 0) lista[i] = op.valor;
      else if (op.col === 'anotaciones') lista.push(op.valor);
      else lista.unshift(op.valor);
    });
  }

  const conexionCompartida = {
    leer() {
      const st = loadState();
      return { reservas: st.reservas, anotaciones: st.anotaciones || [], notificaciones: st.notificaciones || [], disponibilidad: st.disponibilidad };
    },
    // Reemplaza los datos comunes por los del JSON y conserva lo que aún no se ha enviado.
    aplicar(datos, pendientes) {
      const st = loadState();
      const huella = () => JSON.stringify([st.reservas, st.anotaciones || [], st.notificaciones || [], st.disponibilidad]);
      const antes = huella();
      LISTAS_COMPARTIDAS.forEach((c) => { st[c] = datos[c] || []; });
      st.disponibilidad = datos.disponibilidad || {};
      (st.fichas || []).forEach((f) => { if (!st.disponibilidad[f.id]) st.disponibilidad[f.id] = {}; });
      aplicarCambios(st, pendientes);
      if (huella() === antes) return false;
      escribirEstado(st);
      return true;
    }
  };

  /* ---------- Carga y guardado de estado ---------- */
  function normalizeFullPaymentModel(state) {
    if (!state || !Array.isArray(state.reservas)) return;
    state.reservas.forEach((r) => {
      const total = Number(r.totalTransferir) || 0;
      r.montoAnticipo50 = total;
      r.saldoPendiente50 = 0;
      if (!r.confirmadaEn && r.montoRealRecibido != null && Number(r.montoRealRecibido) > 0 && Number(r.montoRealRecibido) < total) {
        r.montoRealRecibido = total;
      }
      if (r.voucher2Nota && /50%|al llegar|recepción|parcela/i.test(r.voucher2Nota)) {
        r.voucher2Nota = 'Estadía / experiencia completada';
      }
    });
  }

  function loadState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 7 && parsed.fichas && parsed.emprendedores) {
          leidoDe.set(parsed, raw);
          normalizeFullPaymentModel(parsed);
          if (syncReservationLifecycle(parsed)) {
            saveState(parsed);
          }
          return parsed;
        }
      }
    } catch (_err) {
      // fallback a datos semilla
    }
    const seed = buildSeedState();
    normalizeFullPaymentModel(seed);
    syncReservationLifecycle(seed);
    saveState(seed);
    return seed;
  }

  function saveState(state) {
    if (state && state.metricas) {
      state.metricas.ultimaActualizacion = new Date().toISOString();
    }
    const sync = compartidas();
    const base = sync && leidoDe.get(state);
    if (base) {
      const ops = calcularCambios(JSON.parse(base), state);
      const actual = global.localStorage.getItem(STATE_KEY);
      if (actual && actual !== base) {
        // Otro navegador o pestaña guardó entretanto: se aplican solo nuestros cambios sobre lo último.
        const ultimo = JSON.parse(actual);
        LISTAS_COMPARTIDAS.forEach((c) => { state[c] = ultimo[c] || []; });
        state.disponibilidad = ultimo.disponibilidad || {};
        aplicarCambios(state, ops);
      }
      escribirEstado(state);
      sync.registrar(ops);
      return state;
    }
    escribirEstado(state);
    return state;
  }

  function escribirEstado(state) {
    try {
      if (global.localStorage) {
        const raw = JSON.stringify(state);
        global.localStorage.setItem(STATE_KEY, raw);
        leidoDe.set(state, raw);
      }
    } catch (_err) {
      // Si localStorage excede cuota, se mantiene en memoria
    }
  }

  function pushAudit(state, actor, accion, detalle) {
    if (!Array.isArray(state.auditoria)) state.auditoria = [];
    state.auditoria.unshift({
      id: generateId('aud'),
      fecha: new Date().toISOString(),
      actor,
      accion,
      detalle
    });
    if (state.auditoria.length > 60) {
      state.auditoria = state.auditoria.slice(0, 60);
    }
  }

  function pushNotification(state, tipo, destinatarioRol, titulo, detalle) {
    if (!Array.isArray(state.notificaciones)) state.notificaciones = [];
    state.notificaciones.unshift({
      id: generateId('not'),
      tipo,
      destinatarioRol,
      titulo,
      detalle,
      leida: false,
      createdAt: new Date().toISOString()
    });
    if (state.notificaciones.length > 50) {
      state.notificaciones = state.notificaciones.slice(0, 50);
    }
  }

  function isEmailBlacklisted(state, email) {
    if (!email) return false;
    const h = sha256Hex(email);
    return (state.listaNegraUsuarios || []).some((b) => b.activo !== false && b.emailHash === h);
  }

  function computePermanenceStatus(state, fichaOrId) {
    const ficha = typeof fichaOrId === 'string'
      ? (state.fichas || []).find((f) => f.id === fichaOrId)
      : fichaOrId;
    if (!ficha) return null;
    const emp = (state.emprendedores || []).find((e) => e.id === ficha.emprendedorId) || {};
    const validReviews = (state.resenas || []).filter(
      (r) => r.fichaId === ficha.id && r.verificada !== false && r.estadoModeracion !== 'rechazada'
    );
    const publicReviews = validReviews.filter(
      (r) => r.visiblePublica !== false && r.estadoModeracion !== 'pendiente'
    );
    const totalVerificadas = validReviews.length;
    const promedioReal = totalVerificadas > 0
      ? validReviews.reduce((acc, r) => acc + (Number(r.calificacion) || 0), 0) / totalVerificadas
      : null;

    const totalPublicas = publicReviews.length;
    const promedioPublico = totalPublicas > 0
      ? publicReviews.reduce((acc, r) => acc + (Number(r.calificacion) || 0), 0) / totalPublicas
      : null;

    const rangePublico = getRatingRangeInfo(promedioPublico, totalPublicas);
    const rangeReal = getRatingRangeInfo(promedioReal, totalVerificadas);

    let estadoKey = 'nuevo';
    let estadoLabel = 'Nuevo en BioTour';
    let badgeClass = 'badge-info';
    let requiereSuspension = false;
    let enSeguimientoMenor5 = false;

    if (emp.estadoPermanencia === 'suspendido') {
      estadoKey = 'suspendido';
      estadoLabel = 'Suspendido por calidad';
      badgeClass = 'badge-danger';
      requiereSuspension = true;
    } else if (totalVerificadas === 0) {
      estadoKey = 'nuevo';
      estadoLabel = 'Nuevo en BioTour';
      badgeClass = 'badge-info';
    } else if (totalVerificadas >= 5 && promedioReal < 3.0) {
      estadoKey = 'suspension';
      estadoLabel = 'Suspensión*';
      badgeClass = 'badge-danger';
      requiereSuspension = true;
    } else if (promedioReal >= 4.5) {
      estadoKey = 'activo_destacado';
      estadoLabel = 'Activo destacado';
      badgeClass = 'badge-ok';
    } else if (promedioReal >= 4.0) {
      estadoKey = 'activo';
      estadoLabel = 'Activo';
      badgeClass = 'badge-info';
    } else if (promedioReal >= 3.0) {
      estadoKey = 'en_observacion';
      estadoLabel = 'En observación';
      badgeClass = 'badge-warn';
    } else {
      estadoKey = 'en_observacion';
      estadoLabel = 'En observación (< 5 eval.)';
      badgeClass = 'badge-warn';
      enSeguimientoMenor5 = true;
    }

    return {
      fichaId: ficha.id,
      emprendedorId: ficha.emprendedorId,
      fichaTitulo: ficha.titulo,
      totalVerificadas,
      promedioReal,
      promedioRealTexto: promedioReal != null ? promedioReal.toFixed(2).replace('.', ',') : '—',
      totalPublicas,
      promedioPublico,
      rangePublico,
      rangeReal,
      estadoKey,
      estadoLabel,
      badgeClass,
      requiereSuspension,
      enSeguimientoMenor5,
      suspendido: emp.estadoPermanencia === 'suspendido',
      fechaSuspension: emp.fechaSuspension || null,
      motivoSuspension: emp.motivoSuspension || '',
      reincorporacion: emp.reincorporacion || null,
      seguimientoHasta: emp.seguimientoHasta || null
    };
  }

  function computePermanenceAlerts(state) {
    const alerts = [];
    (state.fichas || []).forEach((f) => {
      const status = computePermanenceStatus(state, f);
      if (status && (status.requiereSuspension || status.suspendido || (status.reincorporacion && status.reincorporacion.estado === 'en_evaluacion'))) {
        alerts.push(status);
      }
    });
    return alerts;
  }

  /* ---------- API Pública ---------- */
  const BioTourStore = {
    STATE_KEY,
    COMUNAS_BIOBIO,
    TIPOS_EVENTO_DIA,
    SECCIONES_GALERIA,
    POLITICAS_CANCELACION,
    REFUND_SLAS,
    CALIFICACION_GENERAL_ESCALA,
    CRITERIOS_ESPECIFICOS,
    RANGOS_CALIFICACION_BIOTOUR,
    ESTADOS_PERMANENCIA,
    SLA_MEDIA_HOURS,
    TRANSFER_HOLD_MINUTES,
    MAX_IMAGE_BYTES,
    MAX_VIDEO_BYTES,
    MAX_VOUCHER_BYTES,
    sha256Hex,
    calculatePricing,
    calculateCartPricing,
    computeSubscriptionStatus,
    getEntrepreneurCapabilities,
    getRatingRangeInfo,
    computePermanenceStatus,
    syncReservationLifecycle,
    formatMMDDLabel,
    makeAvailabilityKey,
    isDateOrSlotBlocked,
    normalizeMetodosFechas,
    getNormalizedReglasPrecio,
    getSeccionGaleriaLabel,
    normalizeSeccionGaleriaKey,
    getCancellationPolicyInfo,
    getMediaSlaInfo,
    formatRuleAdjustmentLabel,

    async init() {
      await openMediaDB();
      loadState();
      if (global.BioTourCompartidas) await global.BioTourCompartidas.iniciar(conexionCompartida);
      return loadState();
    },

    async getState() {
      return loadState();
    },

    async getBioTourConfig() {
      return loadState().configBioTour;
    },

    async saveBioTourBank(bancoUpdate) {
      const state = loadState();
      state.configBioTour.banco = {
        ...state.configBioTour.banco,
        institucion: (bancoUpdate.institucion || '').trim(),
        tipoCuenta: (bancoUpdate.tipoCuenta || '').trim(),
        numero: (bancoUpdate.numero || '').trim(),
        titular: (bancoUpdate.titular || '').trim(),
        rut: (bancoUpdate.rut || '').trim(),
        correoComprobante: (bancoUpdate.correoComprobante || '').trim()
      };
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Cuenta bancaria BioTour actualizada',
        `${state.configBioTour.banco.institucion} · ${state.configBioTour.banco.numero}`
      );
      saveState(state);
      return state.configBioTour.banco;
    },

    /* ---------- Autenticación y Cuentas (S4 + S8 + S9) ---------- */
    async loginUser(email, password) {
      const state = loadState();
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail || !password) {
        throw new Error('Ingresa tu correo electrónico y contraseña.');
      }
      if (isEmailBlacklisted(state, cleanEmail)) {
        throw new Error('Esta cuenta se encuentra suspendida en Lista Negra por BioTour.');
      }
      const user = (state.usuarios || []).find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === String(password)
      );
      if (!user) {
        throw new Error('Correo o contraseña incorrectos.');
      }
      return { ...user };
    },

    // ¿Existe una cuenta con este correo? (para el flujo de recuperación de contraseña)
    async accountExists(email) {
      const state = loadState();
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail) return false;
      return (state.usuarios || []).some((u) => u.email.toLowerCase() === cleanEmail);
    },

    // Restablece la contraseña de una cuenta existente (recuperación).
    async resetPassword(email, newPassword) {
      const state = loadState();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const pass = String(newPassword || '');
      const user = (state.usuarios || []).find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) throw new Error('No encontramos una cuenta con ese correo.');
      if (pass.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
      if (!/[A-Z]/.test(pass)) throw new Error('La contraseña debe incluir al menos una letra mayúscula.');
      if (!/[0-9]/.test(pass)) throw new Error('La contraseña debe incluir al menos un número.');
      user.password = pass;
      pushAudit(state, `Usuario (${user.nombre || cleanEmail})`, 'Contraseña restablecida', cleanEmail);
      saveState(state);
      return true;
    },

    // Actualiza los datos editables del perfil (nombre y teléfono). El correo es el
    // identificador de la cuenta y no se modifica aquí. Devuelve el usuario sin la contraseña.
    async updateUserProfile(email, data) {
      const state = loadState();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const user = (state.usuarios || []).find((u) => u.email.toLowerCase() === cleanEmail);
      if (!user) throw new Error('No encontramos una cuenta con ese correo.');
      const nombre = String((data && data.nombre) || '').trim();
      const telefono = String((data && data.telefono) || '').trim();
      if (!nombre) throw new Error('El nombre no puede quedar vacío.');
      if (!telefono) throw new Error('El teléfono no puede quedar vacío.');
      user.nombre = nombre;
      user.telefono = telefono;
      pushAudit(state, `Usuario (${user.nombre})`, 'Datos de perfil actualizados', cleanEmail);
      saveState(state);
      const { password, ...safe } = user;
      return safe;
    },

    async registerTraveler(data) {
      const state = loadState();
      const email = String(data.email || '').trim().toLowerCase();
      const nombre = String(data.nombre || '').trim();
      const telefono = String(data.telefono || '').trim();
      const password = String(data.password || '').trim();
      if (!nombre || !email || !telefono) {
        throw new Error('Completa nombre, correo y teléfono.');
      }
      exigirCorreo(email);
      exigirClave(password);
      if (!data.mayorEdad) {
        throw new Error('Debes confirmar que eres mayor de 18 años para registrarte (T&C §3).');
      }
      if (!data.aceptoTerminos) {
        throw new Error('Debes leer y aceptar los Términos y Condiciones para crear tu cuenta (T&C §35).');
      }
      if (isEmailBlacklisted(state, email)) {
        throw new Error('Este correo está restringido en Lista Negra por BioTour.');
      }
      if ((state.usuarios || []).some((u) => u.email.toLowerCase() === email)) {
        throw new Error('Ya existe una cuenta registrada con ese correo.');
      }
      const user = {
        id: generateId('usr'),
        email,
        password,
        rol: 'viajero',
        nombre,
        telefono,
        emprendedorId: null,
        mayorEdad: true,
        aceptoTerminos: true,
        aceptoTerminosEn: new Date().toISOString(),
        aceptoTerminosVersion: (global.BioTourTerminos && global.BioTourTerminos.version) || '1.0'
      };
      state.usuarios.push(user);
      pushAudit(state, `Viajero (${nombre})`, 'Nuevo registro de viajero', email);
      saveState(state);
      return { ...user };
    },

    async submitSelfAffiliation(data) {
      const state = loadState();
      const nombreComercial = String(data.nombreComercial || '').trim();
      const titular = String(data.titular || '').trim();
      const rut = String(data.rut || '').trim();
      const rutTipo = data.rutTipo === 'empresa' ? 'empresa' : 'personal';
      const comuna = String(data.comuna || '').trim();
      const telefono = String(data.telefono || '').trim();
      const correo = String(data.correo || '').trim().toLowerCase();
      const password = String(data.password || '').trim();
      const servicios = Array.isArray(data.servicios) && data.servicios.length > 0 ? data.servicios : ['alojamiento'];
      const descripcion = String(data.descripcion || '').trim();
      const planInicialId = data.planInicialId || 'plan-presencia';

      if (!nombreComercial || !titular || !rut || !comuna || !telefono || !correo) {
        throw new Error('Completa todos los campos obligatorios (se acepta RUT personal).');
      }
      exigirCorreo(correo);
      exigirClave(password);
      if (isEmailBlacklisted(state, correo)) {
        throw new Error('Este correo está restringido en Lista Negra por BioTour.');
      }
      if ((state.usuarios || []).some((u) => u.email.toLowerCase() === correo)) {
        throw new Error('Ya existe una cuenta con ese correo. Usa otro para tu emprendimiento.');
      }
      if (!data.aceptoEstandaresCalidad) {
        throw new Error('Debes declarar que leíste y comprendiste los estándares de calidad y condiciones de permanencia en BioTour.');
      }

      const solicitud = {
        id: generateId('afi'),
        via: 'autoregistro',
        nombreComercial,
        titular,
        rutTipo,
        rut,
        comuna,
        telefono,
        correo,
        password,
        servicios,
        descripcion: descripcion || `Emprendimiento turístico en ${comuna}.`,
        planInicialId,
        estado: 'En revisión',
        motivoRechazo: '',
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(state.solicitudesAfiliacion)) state.solicitudesAfiliacion = [];
      state.solicitudesAfiliacion.unshift(solicitud);
      pushNotification(
        state,
        'afiliacion_recibida',
        'admin',
        `Solicitud de afiliación: ${nombreComercial}`,
        `${titular} (${comuna} · RUT ${rutTipo}) quedó En revisión.`
      );
      pushAudit(
        state,
        `Auto-registro (${nombreComercial})`,
        'Solicitud de afiliación enviada',
        `RUT ${rutTipo} (${rut}) · Plan inicial solicitado: ${planInicialId} · Estado: En revisión.`
      );
      saveState(state);
      return solicitud;
    },

    async createAssistedAffiliation(data) {
      const state = loadState();
      const nombreComercial = String(data.nombreComercial || '').trim();
      const titular = String(data.titular || '').trim();
      const rut = String(data.rut || '').trim();
      const rutTipo = data.rutTipo === 'empresa' ? 'empresa' : 'personal';
      const comuna = String(data.comuna || '').trim();
      const telefono = String(data.telefono || '').trim();
      const correo = String(data.correo || '').trim().toLowerCase() || `${generateId('emp')}@biotourbiobio.cl`;
      const servicios = Array.isArray(data.servicios) && data.servicios.length > 0 ? data.servicios : ['alojamiento'];
      const planId = data.planInicialId || 'plan-presencia';
      const tarifaBase = Math.max(10000, Number(data.tarifaBase) || 60000);

      if (!nombreComercial || !titular || !rut || !comuna || !telefono) {
        throw new Error('Completa nombre comercial, titular, RUT (personal o empresa), comuna y teléfono.');
      }
      exigirCorreo(correo);
      if ((state.usuarios || []).some((u) => u.email.toLowerCase() === correo)) {
        throw new Error('Ya existe una cuenta con ese correo.');
      }
      const claveTemporal = generarClaveTemporal();

      const empId = generateId('emp');
      const fichaId = generateId('ficha');
      const mods = [];
      if (servicios.includes('alojamiento')) mods.push('alojamiento');
      if (servicios.includes('evento_dia')) mods.push('evento_dia');
      if (mods.length === 0) mods.push('alojamiento');

      const emp = {
        id: empId,
        nombreComercial,
        titular,
        comuna,
        telefono,
        correo,
        rutTipo,
        esEmpresa: rutTipo === 'empresa',
        rut,
        onboarding: {
          completed: true,
          servicios,
          metodosFechas: ['cuaderno'],
          metodoFechas: 'cuaderno',
          temporadaPreset: 'personalizado',
          aplicaParejasAuto: false
        },
        banco: {
          institucion: String(data.bancoInstitucion || 'BancoEstado').trim(),
          tipoCuenta: String(data.bancoTipo || 'CuentaRUT / Vista').trim(),
          numero: String(data.bancoNumero || rut).trim(),
          titular,
          rut,
          correoComprobante: correo
        }
      };

      const unidades = [];
      if (mods.includes('alojamiento')) {
        unidades.push({
          id: generateId('uni'),
          nombre: 'Cabaña Familiar (4 personas)',
          tipo: 'alojamiento',
          capacidad: 4,
          precioBase: tarifaBase,
          stock: 1,
          porPersona: false,
          bloquesHorarios: [],
          descripcion: 'Unidad inicial creada de forma asistida por BioTour.'
        });
      }
      if (mods.includes('evento_dia')) {
        unidades.push({
          id: generateId('uni'),
          nombre: 'Experiencia por el día',
          tipo: 'experiencia',
          capacidad: 15,
          precioBase: Math.round(tarifaBase / 3),
          stock: 2,
          porPersona: true,
          bloquesHorarios: ['Mañana (10:00–13:00)', 'Tarde (14:30–17:30)'],
          descripcion: 'Jornada turística asistida por BioTour.'
        });
      }

      const ficha = {
        id: fichaId,
        emprendedorId: empId,
        titulo: nombreComercial,
        subtitulo: String(data.subtitulo || `Turismo rural y atención personalizada en ${comuna}`).trim(),
        comuna,
        categoria: mods.includes('alojamiento') ? 'Cabañas y Hospedajes' : 'Experiencias y servicios',
        categoriasExtra: [],
        modalidades: mods,
        tiposEventoDia: mods.includes('evento_dia') ? ['Tinajas y Spa'] : [],
        bloquesHorarios: mods.includes('evento_dia') ? ['Mañana (10:00–13:00)', 'Tarde (14:30–17:30)'] : ['Día completo'],
        descripcion: String(data.descripcion || `Emprendimiento familiar en ${comuna}, Provincia de Biobío.`).trim(),
        politicaCancelacion: 'flexible',
        tarifaBaja: tarifaBase,
        tarifaAlta: Math.round(tarifaBase * 1.2),
        tarifaParejas: Math.round(tarifaBase * 0.85),
        tarifaDiaPersona: Math.round(tarifaBase / 3),
        tarifaDiaPersonaAlta: Math.round(tarifaBase / 2.5),
        horarioDia: '10:00 a 19:00',
        temporadaConfig: { rangosAlta: [], aplicaParejasAuto: false },
        unidades,
        reglasPrecio: [],
        metricasCtr: { vistasFicha: 0, clicsUnidad: 0 },
        minNoches: 1,
        capacidadMax: 4,
        capacidadEventos: 20,
        horarioCheckIn: '15:00',
        horarioCheckOut: '12:00',
        servicios: ['Atención personalizada', 'Estacionamiento'],
        accesibilidad: ['Estacionamiento junto a cabaña'],
        destacado: false,
        publicada: true,
        imagenPortada: './assets/bosque.jpg'
      };

      const plan = (state.planes || []).find((p) => p.id === planId) || state.planes[0];
      const sub = {
        id: generateId('sub'),
        emprendedorId: empId,
        planId: plan.id,
        estado: 'Activa',
        fechaInicio: isoDateOffset(0),
        fechaVencimiento: isoDateOffset(30),
        voucher: null,
        motivoRechazo: ''
      };

      state.emprendedores.push(emp);
      state.fichas.push(ficha);
      state.suscripciones.push(sub);
      state.disponibilidad[fichaId] = {};
      if (!(state.usuarios || []).some((u) => u.email.toLowerCase() === correo)) {
        state.usuarios.push({
          id: generateId('usr'),
          email: correo,
          password: claveTemporal,
          rol: 'emprendedor',
          nombre: titular,
          telefono,
          emprendedorId: empId
        });
      }

      const solicitudRegistro = {
        id: generateId('afi'),
        via: 'asistida_adulto_mayor',
        nombreComercial,
        titular,
        rutTipo,
        rut,
        comuna,
        telefono,
        correo,
        servicios,
        descripcion: ficha.descripcion,
        planInicialId: plan.id,
        estado: 'Aprobada',
        motivoRechazo: '',
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(state.solicitudesAfiliacion)) state.solicitudesAfiliacion = [];
      state.solicitudesAfiliacion.unshift(solicitudRegistro);

      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Registro asistido (Adulto mayor)',
        `Ficha "${nombreComercial}" creada en ${comuna} (RUT ${rutTipo}: ${rut}) con plan inicial ${plan.nombre}.`
      );
      saveState(state);
      return { emp, ficha, sub, claveTemporal };
    },

    async getAffiliations() {
      return loadState().solicitudesAfiliacion || [];
    },

    async approveAffiliation(solId, viaConfirmacion = 'panel') {
      const state = loadState();
      const sol = (state.solicitudesAfiliacion || []).find((s) => s.id === solId);
      if (!sol) throw new Error('Solicitud de afiliación no encontrada.');
      if (sol.estado === 'Aprobada') return sol;

      const empId = generateId('emp');
      const fichaId = generateId('ficha');
      const mods = [];
      if ((sol.servicios || []).includes('alojamiento')) mods.push('alojamiento');
      if ((sol.servicios || []).includes('evento_dia')) mods.push('evento_dia');
      if (mods.length === 0) mods.push('alojamiento');

      const emp = {
        id: empId,
        nombreComercial: sol.nombreComercial,
        titular: sol.titular,
        comuna: sol.comuna,
        telefono: sol.telefono,
        correo: sol.correo,
        rutTipo: sol.rutTipo || 'personal',
        esEmpresa: sol.rutTipo === 'empresa',
        rut: sol.rut,
        onboarding: {
          completed: true,
          servicios: sol.servicios || ['alojamiento'],
          metodosFechas: ['cuaderno'],
          metodoFechas: 'cuaderno',
          temporadaPreset: 'personalizado',
          aplicaParejasAuto: false
        },
        banco: {
          institucion: 'BancoEstado',
          tipoCuenta: 'CuentaRUT / Vista',
          numero: sol.rut,
          titular: sol.titular,
          rut: sol.rut,
          correoComprobante: sol.correo
        }
      };

      const unidades = [
        {
          id: generateId('uni'),
          nombre: mods.includes('alojamiento') ? 'Cabaña Familiar 4 personas' : 'Experiencia guiada',
          tipo: mods.includes('alojamiento') ? 'alojamiento' : 'experiencia',
          capacidad: 4,
          precioBase: mods.includes('alojamiento') ? 65000 : 22000,
          stock: 1,
          porPersona: !mods.includes('alojamiento'),
          bloquesHorarios: mods.includes('alojamiento') ? [] : ['Mañana (10:00–13:00)', 'Tarde (14:30–17:30)'],
          descripcion: 'Unidad inicial habilitada al aprobar afiliación.'
        }
      ];

      const ficha = {
        id: fichaId,
        emprendedorId: empId,
        titulo: sol.nombreComercial,
        subtitulo: `Turismo local en ${sol.comuna}`,
        comuna: sol.comuna,
        categoria: mods.includes('alojamiento') ? 'Cabañas y Hospedajes' : 'Experiencias y servicios',
        categoriasExtra: [],
        modalidades: mods,
        tiposEventoDia: mods.includes('evento_dia') ? ['Tinajas y Spa'] : [],
        bloquesHorarios: mods.includes('evento_dia') ? ['Mañana (10:00–13:00)', 'Tarde (14:30–17:30)'] : ['Día completo'],
        descripcion: sol.descripcion || `Emprendimiento en ${sol.comuna}.`,
        politicaCancelacion: 'flexible',
        tarifaBaja: 65000,
        tarifaAlta: 80000,
        tarifaParejas: 55000,
        tarifaDiaPersona: 22000,
        tarifaDiaPersonaAlta: 26000,
        horarioDia: '10:00 a 19:00',
        temporadaConfig: { rangosAlta: [], aplicaParejasAuto: false },
        unidades,
        reglasPrecio: [],
        metricasCtr: { vistasFicha: 0, clicsUnidad: 0 },
        minNoches: 1,
        capacidadMax: 4,
        capacidadEventos: 20,
        horarioCheckIn: '15:00',
        horarioCheckOut: '12:00',
        servicios: ['Estacionamiento', 'Atención directa'],
        accesibilidad: ['Estacionamiento junto a cabaña'],
        destacado: false,
        publicada: true,
        imagenPortada: './assets/bosque.jpg'
      };

      const plan = (state.planes || []).find((p) => p.id === sol.planInicialId) || state.planes[0];
      const sub = {
        id: generateId('sub'),
        emprendedorId: empId,
        planId: plan.id,
        estado: 'Activa',
        fechaInicio: isoDateOffset(0),
        fechaVencimiento: isoDateOffset(30),
        voucher: null,
        motivoRechazo: ''
      };

      state.emprendedores.push(emp);
      state.fichas.push(ficha);
      state.suscripciones.push(sub);
      state.disponibilidad[fichaId] = {};
      // Solicitudes sin clave propia (p. ej. anteriores a este campo) reciben una temporal.
      const claveTemporal = sol.password ? null : generarClaveTemporal();
      if (!(state.usuarios || []).some((u) => u.email.toLowerCase() === sol.correo.toLowerCase())) {
        state.usuarios.push({
          id: generateId('usr'),
          email: sol.correo.toLowerCase(),
          password: sol.password || claveTemporal,
          rol: 'emprendedor',
          nombre: sol.titular,
          telefono: sol.telefono,
          emprendedorId: empId
        });
      }

      sol.estado = 'Aprobada';
      sol.motivoRechazo = '';
      sol.confirmadaVia = viaConfirmacion;
      sol.emprendedorCreadoId = empId;
      sol.fichaCreadaId = fichaId;
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        `Afiliación aprobada (${viaConfirmacion})`,
        `${sol.nombreComercial} (${sol.comuna}) quedó activa con plan ${plan.nombre}.`
      );
      saveState(state);
      return { ...sol, claveTemporal };
    },

    async undoApproveAffiliation(solId) {
      const state = loadState();
      const sol = (state.solicitudesAfiliacion || []).find((s) => s.id === solId);
      if (!sol) throw new Error('Solicitud no encontrada.');
      if (sol.estado !== 'Aprobada') throw new Error('Solo se puede revocar una solicitud aprobada.');

      const targetEmp =
        (sol.emprendedorCreadoId && state.emprendedores.find((e) => e.id === sol.emprendedorCreadoId)) ||
        state.emprendedores.find((e) => e.nombreComercial === sol.nombreComercial && e.comuna === sol.comuna);

      if (targetEmp) {
        const hasReservas = (state.reservas || []).some((r) => r.emprendedorId === targetEmp.id);
        if (hasReservas) {
          targetEmp.estado = 'Suspendido';
          state.fichas.forEach((f) => {
            if (f.emprendedorId === targetEmp.id) f.pausadaPorCalidad = true;
          });
        } else {
          state.emprendedores = state.emprendedores.filter((e) => e.id !== targetEmp.id);
          const removedFichaIds = state.fichas.filter((f) => f.emprendedorId === targetEmp.id).map((f) => f.id);
          state.fichas = state.fichas.filter((f) => f.emprendedorId !== targetEmp.id);
          removedFichaIds.forEach((fid) => { delete state.disponibilidad[fid]; });
          state.suscripciones = (state.suscripciones || []).filter((s) => s.emprendedorId !== targetEmp.id);
          state.usuarios = (state.usuarios || []).filter((u) => u.emprendedorId !== targetEmp.id);
        }
      }

      sol.estado = 'En revisión';
      sol.confirmadaVia = '';
      sol.emprendedorCreadoId = null;
      sol.fichaCreadaId = null;
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Aprobación de afiliación revocada',
        `${sol.nombreComercial} (${sol.comuna}) regresó a estado En revisión.`
      );
      saveState(state);
      return sol;
    },

    async rejectAffiliation(solId, motivo = '') {
      const state = loadState();
      const sol = (state.solicitudesAfiliacion || []).find((s) => s.id === solId);
      if (!sol) throw new Error('Solicitud no encontrada.');
      sol.estado = 'Rechazada';
      sol.motivoRechazo = (motivo || '').trim() || 'Documentación o datos de contacto incompletos.';
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Solicitud de afiliación rechazada',
        `${sol.nombreComercial} · Motivo: ${sol.motivoRechazo}`
      );
      saveState(state);
      return sol;
    },

    async undoRejectAffiliation(solId) {
      const state = loadState();
      const sol = (state.solicitudesAfiliacion || []).find((s) => s.id === solId);
      if (!sol) throw new Error('Solicitud no encontrada.');
      sol.estado = 'En revisión';
      sol.motivoRechazo = '';
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Rechazo de afiliación deshecho',
        `${sol.nombreComercial} regresó a estado En revisión.`
      );
      saveState(state);
      return sol;
    },

    /* ---------- Emprendedores y Fichas ---------- */
    async getEmprendedores() {
      return loadState().emprendedores;
    },

    async setEmprendedorFormalizacion(empId, esEmpresa, razonSocial = '') {
      const state = loadState();
      const emp = (state.emprendedores || []).find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      emp.esEmpresa = Boolean(esEmpresa);
      emp.rutTipo = emp.esEmpresa ? 'empresa' : 'personal';
      if (razonSocial && razonSocial.trim()) {
        emp.razonSocial = razonSocial.trim();
      }
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        emp.esEmpresa ? 'Formalización SII aprobada (Empresa)' : 'Cambiado a Modo Vitrina (WhatsApp)',
        `${emp.nombreComercial}${emp.razonSocial ? ` (${emp.razonSocial})` : ''} ahora opera como ${emp.esEmpresa ? 'Empresa formalizada (reservas online + IVA)' : 'Vitrina informativa (solo WhatsApp)'}.`
      );
      saveState(state);
      return emp;
    },

    async saveEntrepreneurBank(empId, bancoUpdate) {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      emp.banco = {
        ...emp.banco,
        institucion: (bancoUpdate.institucion || '').trim(),
        tipoCuenta: (bancoUpdate.tipoCuenta || '').trim(),
        numero: (bancoUpdate.numero || '').trim(),
        titular: (bancoUpdate.titular || '').trim(),
        rut: (bancoUpdate.rut || '').trim(),
        correoComprobante: (bancoUpdate.correoComprobante || '').trim()
      };
      pushAudit(
        state,
        `Emprendedor (${emp.nombreComercial})`,
        'Datos bancarios actualizados',
        `${emp.banco.institucion} · ${emp.banco.numero}`
      );
      saveState(state);
      return emp.banco;
    },

    async saveOnboarding(empId, config) {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      const ficha = state.fichas.find((f) => f.emprendedorId === empId);
      const caps = getEntrepreneurCapabilities(state, empId);

      const servicios =
        Array.isArray(config.servicios) && config.servicios.length > 0 ? config.servicios : ['alojamiento'];

      let metodosFechas = [];
      if (Array.isArray(config.metodosFechas) && config.metodosFechas.length > 0) {
        metodosFechas = config.metodosFechas.filter((m) => ['cuaderno', 'google', 'booking'].includes(m));
      }
      if (!caps.permiteIcal) {
        metodosFechas = ['cuaderno'];
      }
      if (metodosFechas.length === 0) metodosFechas = ['cuaderno'];

      emp.onboarding = {
        completed: true,
        servicios,
        metodosFechas,
        metodoFechas: metodosFechas[0],
        temporadaPreset: config.temporadaPreset || 'personalizado'
      };

      if (ficha) {
        const mods = [];
        if (servicios.includes('alojamiento')) mods.push('alojamiento');
        if (servicios.includes('evento_dia') || servicios.includes('tinajas')) {
          if (!mods.includes('evento_dia')) mods.push('evento_dia');
        }
        if (mods.length > 0) ficha.modalidades = mods;

        if (config.tarifaBaja != null && !isNaN(Number(config.tarifaBaja)) && Number(config.tarifaBaja) > 0) {
          ficha.tarifaBaja = Number(config.tarifaBaja);
        }
        if (config.tarifaDiaPersona != null && !isNaN(Number(config.tarifaDiaPersona)) && Number(config.tarifaDiaPersona) >= 0) {
          ficha.tarifaDiaPersona = Number(config.tarifaDiaPersona);
        }
        if (Array.isArray(config.reglasPrecio)) {
          ficha.reglasPrecio = config.reglasPrecio;
        }
      }

      pushAudit(
        state,
        `Emprendedor (${emp.nombreComercial})`,
        'Personalización del panel guardada',
        `Servicios: ${servicios.join(', ')} · Canales: ${metodosFechas.join(' + ')}.`
      );
      saveState(state);
      return { emp, ficha };
    },

    async getDestacadosPortada() {
      const state = loadState();
      const todayIso = isoDateOffset(0);
      return (state.destacadosPortada || []).filter((d) => d.activo && d.fechaFin >= todayIso);
    },

    async getAllDestacadosPortada() {
      return loadState().destacadosPortada || [];
    },

    async activatePortada15d(fichaId, montoPagado = null) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if (!Array.isArray(state.destacadosPortada)) state.destacadosPortada = [];
      const existing = state.destacadosPortada.find((d) => d.fichaId === fichaId && d.activo);
      const today = isoDateOffset(0);
      const monto = montoPagado != null ? Number(montoPagado) : Number(state.configBioTour.precioPortada15d || 14990);
      if (existing) {
        existing.fechaFin = isoDateOffset(15, existing.fechaFin > today ? existing.fechaFin : today);
        existing.dias = (existing.dias || 15) + 15;
      } else {
        state.destacadosPortada.unshift({
          id: generateId('port'),
          fichaId: ficha.id,
          emprendedorId: ficha.emprendedorId,
          titulo: ficha.titulo,
          subtitulo: ficha.subtitulo,
          fechaInicio: today,
          fechaFin: isoDateOffset(15, today),
          dias: 15,
          montoPagado: monto,
          activo: true
        });
      }
      ficha.destacado = true;
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Portada 15 días activada',
        `${ficha.titulo} destacada en portada principal ($${monto.toLocaleString('es-CL')}).`
      );
      saveState(state);
      return state.destacadosPortada;
    },

    async togglePortada15d(portadaId) {
      const state = loadState();
      const item = (state.destacadosPortada || []).find((d) => d.id === portadaId);
      if (!item) throw new Error('Registro de portada no encontrado.');
      item.activo = !item.activo;
      saveState(state);
      return item;
    },

    async getFichas(filters = {}) {
      const state = loadState();
      let list = [...state.fichas];

      if (!filters.includePaused) {
        list = list.filter((f) => f.publicada !== false);
      }
      if (filters.modalidad && filters.modalidad !== 'todas') {
        list = list.filter((f) => Array.isArray(f.modalidades) && f.modalidades.includes(filters.modalidad));
      }
      if (filters.comuna && filters.comuna !== 'Todas') {
        list = list.filter((f) => f.comuna === filters.comuna);
      }
      if (filters.modoOperacion && filters.modoOperacion !== 'todos') {
        const emprendimientos = state.emprendedores || [];
        const Formalizacion = (typeof window !== 'undefined' && window.BioTourFormalizacion) || null;
        const puedeReservar = (f) => {
          const emp = emprendimientos.find((e) => e.id === f.emprendedorId);
          if (Formalizacion) return Formalizacion.getOperatingMode(emp).canUseBookings;
          return Boolean(emp && (emp.esEmpresa || emp.tieneInicioActividades || emp.rutEmpresa));
        };
        list = list.filter((f) =>
          filters.modoOperacion === 'vitrina' ? !puedeReservar(f) : puedeReservar(f)
        );
      }
      if (filters.categoria && filters.categoria !== 'Todas') {
        list = list.filter(
          (f) =>
            f.categoria === filters.categoria ||
            (Array.isArray(f.categoriasExtra) && f.categoriasExtra.includes(filters.categoria))
        );
      }
      if (filters.modalidad === 'evento_dia' && filters.tipoEvento && filters.tipoEvento !== 'Todos') {
        list = list.filter(
          (f) => Array.isArray(f.tiposEventoDia) && f.tiposEventoDia.includes(filters.tipoEvento)
        );
      }
      if (filters.personas && filters.modalidad !== 'evento_dia') {
        const p = Number(filters.personas);
        if (p > 0) {
          list = list.filter((f) => {
            const maxUnitCap = (f.unidades || []).reduce((m, u) => Math.max(m, Number(u.capacidad) || 0), 0);
            return Math.max(f.capacidadMax || 0, maxUnitCap) >= p;
          });
        }
      }
      if (filters.presupuestoMax) {
        const max = Number(filters.presupuestoMax);
        if (max > 0) {
          list = list.filter((f) => {
            if (filters.modalidad === 'evento_dia') return (f.tarifaDiaPersona || f.tarifaBaja) <= max;
            return Math.min(f.tarifaBaja, f.tarifaParejas || f.tarifaBaja) <= max;
          });
        }
      }
      if (Array.isArray(filters.accesibilidad) && filters.accesibilidad.length > 0) {
        list = list.filter((f) => {
          const acc = Array.isArray(f.accesibilidad) ? f.accesibilidad : [];
          return filters.accesibilidad.every((req) =>
            acc.some((item) => item.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(item.toLowerCase()))
          );
        });
      } else if (typeof filters.accesibilidad === 'string' && filters.accesibilidad && filters.accesibilidad !== 'Ninguna') {
        list = list.filter((f) => Array.isArray(f.accesibilidad) && f.accesibilidad.includes(filters.accesibilidad));
      }
      if (filters.modalidad === 'evento_dia' && filters.fechaDia) {
        list = list.filter((f) => {
          const disp = state.disponibilidad[f.id] || {};
          if (isSlotEntryBlocked(disp[filters.fechaDia])) return false;
          const slots = Array.isArray(f.bloquesHorarios) && f.bloquesHorarios.length > 0 ? f.bloquesHorarios : ['Día completo'];
          return slots.some((slot) => !isDateOrSlotBlocked(disp, filters.fechaDia, slot));
        });
      } else if (filters.fechaInicio) {
        const dias =
          filters.fechaFin && filters.fechaFin > filters.fechaInicio
            ? datesBetween(filters.fechaInicio, filters.fechaFin)
            : [filters.fechaInicio];
        list = list.filter((f) => {
          const disp = state.disponibilidad[f.id] || {};
          return dias.every((d) => !isSlotEntryBlocked(disp[d]));
        });
      }

      list.sort((a, b) => Number(Boolean(b.destacado)) - Number(Boolean(a.destacado)));
      return list;
    },

    async getFichaById(fichaId) {
      return loadState().fichas.find((f) => f.id === fichaId) || null;
    },

    async toggleFichaFlag(fichaId, flag) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if (flag === 'publicada') {
        ficha.publicada = ficha.publicada === false ? true : false;
        pushAudit(
          state,
          'Admin BioTour (Catalina Carrasco)',
          ficha.publicada ? 'Ficha publicada' : 'Ficha pausada',
          `${ficha.titulo} (${ficha.comuna}).`
        );
      } else if (flag === 'destacado') {
        ficha.destacado = !ficha.destacado;
        pushAudit(
          state,
          'Admin BioTour (Catalina Carrasco)',
          ficha.destacado ? 'Ficha marcada como Destacada' : 'Destaque retirado',
          `${ficha.titulo} (${ficha.comuna}).`
        );
      }
      saveState(state);
      return ficha;
    },

    async saveFicha(fichaUpdate) {
      const state = loadState();
      const idx = state.fichas.findIndex((f) => f.id === fichaUpdate.id);
      if (idx === -1) throw new Error('Ficha no encontrada.');
      const prev = state.fichas[idx];
      const nextReglas = Array.isArray(fichaUpdate.reglasPrecio)
        ? fichaUpdate.reglasPrecio
        : getNormalizedReglasPrecio(prev);

      const bloquesHorarios = Array.isArray(fichaUpdate.bloquesHorarios)
        ? fichaUpdate.bloquesHorarios.filter(Boolean)
        : prev.bloquesHorarios || ['Día completo'];

      const validPolicies = ['flexible', 'moderada', 'estricta'];
      const politicaCancelacion = validPolicies.includes(fichaUpdate.politicaCancelacion)
        ? fichaUpdate.politicaCancelacion
        : prev.politicaCancelacion || 'flexible';

      const porcentajeAnticipoExperiencia =
        Number(fichaUpdate.porcentajeAnticipoExperiencia) === 100
          ? 100
          : fichaUpdate.porcentajeAnticipoExperiencia != null
          ? 50
          : Number(prev.porcentajeAnticipoExperiencia) === 100
          ? 100
          : 50;

      state.fichas[idx] = {
        ...prev,
        ...fichaUpdate,
        politicaCancelacion,
        porcentajeAnticipoExperiencia,
        tarifaBaja: Number(fichaUpdate.tarifaBaja != null ? fichaUpdate.tarifaBaja : prev.tarifaBaja),
        tarifaAlta: Number(fichaUpdate.tarifaAlta != null ? fichaUpdate.tarifaAlta : prev.tarifaAlta),
        tarifaParejas: Number(fichaUpdate.tarifaParejas != null ? fichaUpdate.tarifaParejas : prev.tarifaParejas),
        tarifaDiaPersona: Number(
          fichaUpdate.tarifaDiaPersona != null ? fichaUpdate.tarifaDiaPersona : prev.tarifaDiaPersona || 0
        ),
        minNoches: Math.max(1, Number(fichaUpdate.minNoches) || prev.minNoches || 1),
        reglasPrecio: nextReglas,
        bloquesHorarios: bloquesHorarios.length > 0 ? bloquesHorarios : ['Día completo']
      };

      pushAudit(
        state,
        `Emprendedor (${state.fichas[idx].titulo})`,
        'Ficha y política de cancelación actualizadas',
        `Política: ${politicaCancelacion} · Base $${state.fichas[idx].tarifaBaja.toLocaleString('es-CL')}.`
      );
      saveState(state);
      return state.fichas[idx];
    },

    async saveUnit(fichaId, empId, unitData) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if (!Array.isArray(ficha.unidades)) ficha.unidades = [];
      const caps = getEntrepreneurCapabilities(state, empId);

      const nombre = String(unitData.nombre || '').trim();
      const tipo = unitData.tipo === 'experiencia' ? 'experiencia' : 'alojamiento';
      const capacidad = Math.max(1, Number(unitData.capacidad) || 2);
      const precioBase = Math.max(1000, Number(unitData.precioBase) || 50000);
      const stock = Math.max(1, Number(unitData.stock) || 1);
      const porPersona = Boolean(unitData.porPersona);
      const bloquesHorarios = Array.isArray(unitData.bloquesHorarios) ? unitData.bloquesHorarios.filter(Boolean) : [];
      if (!nombre) throw new Error('Ingresa un nombre para la unidad.');

      if (unitData.id) {
        const idx = ficha.unidades.findIndex((u) => u.id === unitData.id);
        if (idx !== -1) {
          ficha.unidades[idx] = {
            ...ficha.unidades[idx],
            nombre,
            tipo,
            capacidad,
            precioBase,
            stock,
            porPersona,
            bloquesHorarios,
            descripcion: String(unitData.descripcion || '').trim()
          };
          saveState(state);
          return ficha.unidades[idx];
        }
      }

      if (ficha.unidades.length >= caps.maxUnidades) {
        throw new Error(
          `Tu plan ${caps.plan.nombre} permite hasta ${caps.maxUnidades} modalidades. Mejora a Plan 2 — Impulso BioTour o Plan 3 — BioTour a tu Medida para agregar más.`
        );
      }

      const created = {
        id: generateId('uni'),
        nombre,
        tipo,
        capacidad,
        precioBase,
        stock,
        porPersona,
        activo: unitData.activo !== false,
        bloquesHorarios,
        descripcion: String(unitData.descripcion || '').trim()
      };
      ficha.unidades.push(created);
      pushAudit(state, `Emprendedor (${ficha.titulo})`, 'Nueva modalidad creada', `${nombre} ($${precioBase.toLocaleString('es-CL')})`);
      saveState(state);
      return created;
    },

    async toggleUnitActive(fichaId, unitId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const unit = (ficha.unidades || []).find((u) => u.id === unitId);
      if (!unit) throw new Error('Modalidad no encontrada.');
      const activeCount = (ficha.unidades || []).filter((u) => u.activo !== false).length;
      if (unit.activo !== false && activeCount <= 1) {
        throw new Error('Debes mantener al menos 1 modalidad activa en tu ficha.');
      }
      unit.activo = unit.activo === false;
      pushAudit(
        state,
        `Emprendedor (${ficha.titulo})`,
        unit.activo ? 'Modalidad activada' : 'Modalidad desactivada',
        unit.nombre
      );
      saveState(state);
      return unit;
    },

    async saveAdditionalService(fichaId, addonData) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if (!Array.isArray(ficha.serviciosAdicionales)) ficha.serviciosAdicionales = [];

      const nombre = String(addonData.nombre || '').trim();
      const precio = Math.max(0, Number(addonData.precio) || 0);
      const porPersona = Boolean(addonData.porPersona);
      const descripcion = String(addonData.descripcion || '').trim();
      const activo = addonData.activo !== false;
      const modalidadesCompatibles = Array.isArray(addonData.modalidadesCompatibles)
        ? addonData.modalidadesCompatibles.filter(Boolean)
        : [];
      if (!nombre) throw new Error('Ingresa un nombre para el servicio adicional.');

      if (addonData.id) {
        const idx = ficha.serviciosAdicionales.findIndex((a) => a.id === addonData.id);
        if (idx !== -1) {
          ficha.serviciosAdicionales[idx] = {
            ...ficha.serviciosAdicionales[idx],
            nombre,
            precio,
            porPersona,
            descripcion,
            activo,
            modalidadesCompatibles
          };
          pushAudit(state, `Emprendedor (${ficha.titulo})`, 'Servicio adicional actualizado', `${nombre} ($${precio.toLocaleString('es-CL')})`);
          saveState(state);
          return ficha.serviciosAdicionales[idx];
        }
      }

      const created = {
        id: generateId('add'),
        nombre,
        descripcion,
        precio,
        porPersona,
        activo,
        modalidadesCompatibles
      };
      ficha.serviciosAdicionales.push(created);
      pushAudit(state, `Emprendedor (${ficha.titulo})`, 'Nuevo servicio adicional creado', `${nombre} ($${precio.toLocaleString('es-CL')})`);
      saveState(state);
      return created;
    },

    async toggleAdditionalServiceActive(fichaId, addonId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const addon = (ficha.serviciosAdicionales || []).find((a) => a.id === addonId);
      if (!addon) throw new Error('Servicio adicional no encontrado.');
      addon.activo = addon.activo === false;
      pushAudit(
        state,
        `Emprendedor (${ficha.titulo})`,
        addon.activo ? 'Servicio adicional activado' : 'Servicio adicional desactivado',
        addon.nombre
      );
      saveState(state);
      return addon;
    },

    async deleteAdditionalService(fichaId, addonId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      ficha.serviciosAdicionales = (ficha.serviciosAdicionales || []).filter((a) => a.id !== addonId);
      saveState(state);
      return ficha.serviciosAdicionales;
    },

    async updateGoogleCalendarConfig(empId, cfg) {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      emp.googleCalendar = {
        conectado: Boolean(cfg.conectado),
        cuentaEmail: String(cfg.cuentaEmail || '').trim(),
        calendarId: String(cfg.calendarId || 'primary').trim() || 'primary',
        syncBidireccional: cfg.syncBidireccional !== false,
        ultimaSincronizacion: cfg.conectado ? new Date().toISOString() : null
      };
      pushAudit(
        state,
        `Emprendedor (${emp.nombreComercial})`,
        emp.googleCalendar.conectado ? 'Google Calendar conectado' : 'Google Calendar desconectado',
        emp.googleCalendar.conectado
          ? `Cuenta: ${emp.googleCalendar.cuentaEmail || emp.correo} · Sincronización bidireccional activa.`
          : 'Sincronización con Google Calendar desactivada.'
      );
      saveState(state);
      return emp.googleCalendar;
    },

    async syncGoogleCalendarNow(empId) {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      if (!emp.googleCalendar || !emp.googleCalendar.conectado) {
        throw new Error('Primero vincula tu cuenta de Google Calendar.');
      }
      emp.googleCalendar.ultimaSincronizacion = new Date().toISOString();
      pushAudit(
        state,
        `Emprendedor (${emp.nombreComercial})`,
        'Sincronización con Google Calendar ejecutada',
        `Calendario ${emp.googleCalendar.calendarId} sincronizado bidireccionalmente.`
      );
      saveState(state);
      return emp.googleCalendar;
    },

    async updateGoogleReviews(fichaId, googleData) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      let safePlaceUrl = '';
      const rawPlaceUrl = String(googleData.placeUrl || '').trim();
      if (rawPlaceUrl) {
        try {
          const parsedUrl = new URL(rawPlaceUrl);
          const allowedHosts = ['maps.google.com', 'www.google.com', 'maps.app.goo.gl', 'goo.gl'];
          if (parsedUrl.protocol === 'https:' && allowedHosts.includes(parsedUrl.hostname)) {
            safePlaceUrl = parsedUrl.href;
          } else {
            throw new Error('URL de Google Maps no permitida. Usa un enlace oficial https://maps.google.com o https://maps.app.goo.gl.');
          }
        } catch (err) {
          throw new Error(err && err.message && err.message.startsWith('URL de Google Maps') ? err.message : 'URL de Google Maps inválida.');
        }
      }
      const conectado = Boolean(googleData.conectado && safePlaceUrl);
      // El promedio, el total y las reseñas destacadas de Google NO los escribe el emprendedor
      // (T&C Prestadores §15.6: prohibida la manipulación de calificaciones). Se conservan los
      // valores ya verificados mientras el enlace no cambie; si cambia, quedan pendientes de verificación.
      const prev = ficha.googleReviews || {};
      const mismoEnlace = Boolean(prev.placeUrl) && prev.placeUrl === safePlaceUrl;
      ficha.googleReviews = {
        conectado,
        placeUrl: safePlaceUrl,
        promedio: mismoEnlace ? prev.promedio ?? null : null,
        totalResenas: mismoEnlace ? Number(prev.totalResenas) || 0 : 0,
        resenasDestacadas: mismoEnlace && Array.isArray(prev.resenasDestacadas) ? prev.resenasDestacadas : [],
        pendienteVerificacion: Boolean(safePlaceUrl) && !mismoEnlace
      };
      pushAudit(
        state,
        `Emprendedor (${ficha.titulo})`,
        conectado ? 'Ficha de Google vinculada' : 'Ficha de Google desvinculada',
        conectado
          ? (ficha.googleReviews.pendienteVerificacion
            ? 'Nuevo enlace de Google Maps: calificación oculta hasta verificación de BioTour.'
            : `${ficha.googleReviews.promedio} ★ (${ficha.googleReviews.totalResenas} reseñas en Google)`)
          : 'Indicador externo desactivado.'
      );
      saveState(state);
      return ficha.googleReviews;
    },

    async deleteUnit(fichaId, unitId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if ((ficha.unidades || []).length <= 1) {
        throw new Error('Debes mantener al menos 1 unidad activa en tu ficha.');
      }
      ficha.unidades = (ficha.unidades || []).filter((u) => u.id !== unitId);
      saveState(state);
      return ficha.unidades;
    },

    async updateUnitHorarios(fichaId, unitId, bloquesHorarios, cupos = {}) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const unit = (ficha.unidades || []).find((u) => u.id === unitId);
      if (!unit) throw new Error('Unidad no encontrada.');
      const cleanSlots = Array.isArray(bloquesHorarios)
        ? bloquesHorarios.map((s) => String(s || '').trim()).filter(Boolean)
        : [];
      unit.bloquesHorarios = cleanSlots;
      unit.cuposHorario = {};
      cleanSlots.forEach((s) => { if (Number(cupos[s]) > 0) unit.cuposHorario[s] = Math.floor(Number(cupos[s])); });
      if (cleanSlots.length > 0) {
        const union = new Set(Array.isArray(ficha.bloquesHorarios) ? ficha.bloquesHorarios.filter((x) => x !== 'Día completo') : []);
        cleanSlots.forEach((s) => union.add(s));
        ficha.bloquesHorarios = Array.from(union);
      }
      pushAudit(
        state,
        `Emprendedor (${ficha.titulo})`,
        'Horarios de unidad actualizados',
        `${unit.nombre}: ${cleanSlots.length > 0 ? cleanSlots.join(', ') : 'Día completo / por noche'}`
      );
      saveState(state);
      return unit;
    },

    async addPriceRule(fichaId, ruleData) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const nombre = (ruleData.nombre || '').trim();
      if (!nombre) throw new Error('Ingresa un nombre para la regla de precio.');
      const validTypes = ['temporada', 'personas', 'bloque_horario', 'estadia_larga'];
      const tipo = validTypes.includes(ruleData.tipo) ? ruleData.tipo : 'temporada';
      const ajusteTipo = ruleData.ajusteTipo === 'porcentaje' ? 'porcentaje' : 'precio_fijo';
      const valor = Number(ruleData.valor);
      if (isNaN(valor) || (ajusteTipo === 'precio_fijo' && valor <= 0) || (ajusteTipo === 'porcentaje' && valor === 0)) {
        throw new Error('Ingresa un valor válido para la regla de precio.');
      }

      const rule = {
        id: generateId('reg'),
        nombre,
        tipo,
        activa: true,
        aplicaA: ruleData.aplicaA || (tipo === 'bloque_horario' ? 'evento_dia' : tipo === 'estadia_larga' ? 'alojamiento' : 'todas'),
        condicion: ruleData.condicion || {},
        ajusteTipo,
        valor
      };
      if (!Array.isArray(ficha.reglasPrecio)) ficha.reglasPrecio = [];
      ficha.reglasPrecio.push(rule);
      pushAudit(state, `Emprendedor (${ficha.titulo})`, 'Regla de precio creada', `"${rule.nombre}".`);
      saveState(state);
      return rule;
    },

    async togglePriceRule(fichaId, ruleId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const rule = (ficha.reglasPrecio || []).find((r) => r.id === ruleId);
      if (!rule) throw new Error('Regla de precio no encontrada.');
      rule.activa = rule.activa === false ? true : false;
      saveState(state);
      return rule;
    },

    async deletePriceRule(fichaId, ruleId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      ficha.reglasPrecio = (ficha.reglasPrecio || []).filter((r) => r.id !== ruleId);
      saveState(state);
      return ficha.reglasPrecio;
    },

    /* ---------- Multimedia con Moderación, Eliminación y SLA 24h (S2 + S6) ---------- */
    async uploadMediaFile(file, meta) {
      if (!file) throw new Error('Debes seleccionar una foto o video.');
      const allowedImageMimes = ['image/jpeg', 'image/png', 'image/webp'];
      const allowedVideoMimes = ['video/mp4', 'video/webm'];
      const isImage = allowedImageMimes.includes(file.type);
      const isVideo = allowedVideoMimes.includes(file.type);
      if (!isImage && !isVideo) {
        throw new Error('Formato no permitido (SVG y ejecutables bloqueados). Usa JPG, PNG, WebP o MP4/WebM.');
      }
      if (typeof file.slice === 'function') {
        const headerBytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        const isJpg = headerBytes[0] === 0xff && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff;
        const isPng = headerBytes[0] === 0x89 && headerBytes[1] === 0x50 && headerBytes[2] === 0x4e && headerBytes[3] === 0x47;
        const isWebp = headerBytes[0] === 0x52 && headerBytes[1] === 0x49 && headerBytes[2] === 0x46 && headerBytes[3] === 0x46 && headerBytes[8] === 0x57 && headerBytes[9] === 0x45 && headerBytes[10] === 0x42 && headerBytes[11] === 0x50;
        const isMp4 = headerBytes[4] === 0x66 && headerBytes[5] === 0x74 && headerBytes[6] === 0x79 && headerBytes[7] === 0x70;
        const isWebm = headerBytes[0] === 0x1a && headerBytes[1] === 0x45 && headerBytes[2] === 0xdf && headerBytes[3] === 0xa3;
        if ((isImage && !(isJpg || isPng || isWebp)) || (isVideo && !(isMp4 || isWebm))) {
          throw new Error('Cabecera binaria (magic bytes) no coincide con un archivo multimedia válido.');
        }
      }
      if (isImage && file.size > MAX_IMAGE_BYTES) throw new Error('La fotografía supera el límite de 5 MB.');
      if (isVideo && file.size > MAX_VIDEO_BYTES) throw new Error('El video supera el límite de 30 MB.');

      const state = loadState();
      const caps = getEntrepreneurCapabilities(state, meta.emprendedorId);
      const currentMedia = (state.media || []).filter((m) => m.fichaId === meta.fichaId);
      const currentPhotos = currentMedia.filter((m) => m.tipo !== 'video').length;
      const currentVideos = currentMedia.filter((m) => m.tipo === 'video').length;

      if (isVideo && caps.maxVideos <= 0) {
        throw new Error(`Tu plan ${caps.plan.nombre} no incluye videos. Mejora a Plan 2 — Impulso BioTour o Plan 3 — BioTour a tu Medida.`);
      }
      if (isVideo && currentVideos >= caps.maxVideos) {
        throw new Error(`Alcanzaste el máximo de ${caps.maxVideos} video(s) de tu plan ${caps.plan.nombre}.`);
      }
      if (isImage && currentPhotos >= caps.maxFotos) {
        throw new Error(`Alcanzaste el límite de ${caps.maxFotos} fotos de tu plan ${caps.plan.nombre}.`);
      }

      const blobKey = generateId('blob-media');
      await saveBlobToIDB(blobKey, file, { name: file.name, type: file.type });

      const seccionGaleria = normalizeSeccionGaleriaKey(meta.seccionGaleria);
      const createdAt = new Date().toISOString();
      const moderacionVenceEn = new Date(Date.now() + SLA_MEDIA_HOURS * 3600 * 1000).toISOString();

      const item = {
        id: generateId('med'),
        fichaId: meta.fichaId,
        emprendedorId: meta.emprendedorId,
        tipo: isVideo ? 'video' : 'imagen',
        seccionGaleria,
        titulo: (meta.titulo || file.name).trim(),
        src: `idb:${blobKey}`,
        blobKey,
        mimeType: file.type,
        sizeBytes: file.size,
        estado: 'pendiente',
        motivoRechazo: '',
        createdAt,
        moderacionVenceEn
      };
      state.media.unshift(item);

      pushNotification(
        state,
        'foto_nueva_sla_24h',
        'admin',
        `Foto nueva para validar (máx. 24 h)`,
        `${meta.emprendedorNombre || meta.emprendedorId} subió "${item.titulo}" [${getSeccionGaleriaLabel(seccionGaleria)}].`
      );
      pushAudit(
        state,
        `Emprendedor (${meta.emprendedorNombre || meta.emprendedorId})`,
        `Subió ${isVideo ? 'video' : 'fotografía'} (plazo 24 h)`,
        `"${item.titulo}" [${getSeccionGaleriaLabel(seccionGaleria)}] quedó Pendiente de moderación (vence en 24 h).`
      );
      saveState(state);
      return item;
    },

    async deleteMedia(mediaId, actor = 'Emprendedor') {
      const state = loadState();
      const item = state.media.find((m) => m.id === mediaId);
      if (!item) throw new Error('Archivo no encontrado.');
      state.media = state.media.filter((m) => m.id !== mediaId);
      if (item.blobKey) {
        await deleteBlobFromIDB(item.blobKey);
      }
      pushAudit(state, actor, 'Archivo multimedia eliminado', `"${item.titulo}" fue eliminado de la galería.`);
      saveState(state);
      return true;
    },

    async getMediaBlobUrl(key) {
      if (!key) return null;
      const cleanKey = key.startsWith('idb:') ? key.slice(4) : key;
      if (objectUrlCache.has(cleanKey)) return objectUrlCache.get(cleanKey);
      const rec = await getBlobRecord(cleanKey);
      if (!rec || !rec.blob) return null;
      const url = URL.createObjectURL(rec.blob);
      objectUrlCache.set(cleanKey, url);
      return url;
    },

    async getMediaByFicha(fichaId, includeAll = false) {
      return loadState().media.filter((m) => m.fichaId === fichaId && (includeAll || m.estado === 'aprobado'));
    },

    async getAllMedia() {
      return loadState().media;
    },

    async moderateMedia(mediaId, status, reason = '') {
      const state = loadState();
      const item = state.media.find((m) => m.id === mediaId);
      if (!item) throw new Error('Archivo multimedia no encontrado.');
      item.estado = status;
      item.motivoRechazo = status === 'rechazado' ? reason || 'No cumple estándares visuales de BioTour.' : '';
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        status === 'aprobado' ? 'Multimedia aprobado' : status === 'pendiente' ? 'Moderación revertida' : 'Multimedia rechazado',
        `"${item.titulo}" -> ${status}.`
      );
      saveState(state);
      return item;
    },

    async getCategoriasExperiencia() {
      const state = loadState();
      if (!Array.isArray(state.categoriasExperiencia) || state.categoriasExperiencia.length === 0) {
        state.categoriasExperiencia = [...TIPOS_EVENTO_DIA];
        saveState(state);
      }
      return [...state.categoriasExperiencia];
    },

    async addCategoriaExperiencia(nombre) {
      const clean = String(nombre || '').trim();
      if (!clean) throw new Error('Ingresa un nombre para la categoría.');
      const state = loadState();
      if (!Array.isArray(state.categoriasExperiencia) || state.categoriasExperiencia.length === 0) {
        state.categoriasExperiencia = [...TIPOS_EVENTO_DIA];
      }
      if (state.categoriasExperiencia.some((c) => c.toLowerCase() === clean.toLowerCase())) {
        throw new Error('Esa categoría ya existe.');
      }
      state.categoriasExperiencia.push(clean);
      pushAudit(state, 'Admin BioTour (Catalina Carrasco)', 'Categoría de experiencia agregada', clean);
      saveState(state);
      return [...state.categoriasExperiencia];
    },

    async deleteCategoriaExperiencia(nombre) {
      const state = loadState();
      if (!Array.isArray(state.categoriasExperiencia) || state.categoriasExperiencia.length === 0) {
        state.categoriasExperiencia = [...TIPOS_EVENTO_DIA];
      }
      if (state.categoriasExperiencia.length <= 1) {
        throw new Error('Debes mantener al menos 1 categoría activa.');
      }
      state.categoriasExperiencia = state.categoriasExperiencia.filter((c) => c !== nombre);
      pushAudit(state, 'Admin BioTour (Catalina Carrasco)', 'Categoría de experiencia eliminada', nombre);
      saveState(state);
      return [...state.categoriasExperiencia];
    },

    async getAuditoria() {
      return [...(loadState().auditoria || [])];
    },

    /* ---------- Disponibilidad 1-Toque (por Unidad o Ficha) ---------- */
    cuposDe,
    daysBetween,
    datesBetweenPublic: datesBetween,

    // Función de consulta de cupos para una ficha (para pintar calendario y horarios).
    async getCupos(fichaId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      return (unit, fecha, slot = null) => (ficha ? cuposDisponibles(state, ficha, unit, fecha, slot) : 0);
    },

    /**
     * Próximo rango libre de un ALOJAMIENTO (por noche) a partir de `desde`.
     * Recorre hasta `ventanaDias` buscando `noches` consecutivas con cupo (>0).
     * Devuelve { fechaInicio, fechaFin } o null si no encuentra nada en la ventana.
     */
    async proximaFechaLibre(fichaId, unitId, desde, noches = 1, ventanaDias = 60) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) return null;
      const unit = (ficha.unidades || []).find((u) => u.id === unitId);
      if (!unit) return null;
      const nNoches = Math.max(1, Number(noches) || 1);
      const base = desde && /^\d{4}-\d{2}-\d{2}$/.test(desde) ? desde : new Date().toISOString().slice(0, 10);
      const cursor = new Date(base + 'T12:00:00');
      for (let offset = 0; offset < ventanaDias; offset++) {
        const inicioDate = new Date(cursor);
        inicioDate.setDate(inicioDate.getDate() + offset);
        const inicio = inicioDate.toISOString().slice(0, 10);
        const finDate = new Date(inicioDate);
        finDate.setDate(finDate.getDate() + nNoches);
        const fin = finDate.toISOString().slice(0, 10);
        // Todas las noches del rango deben tener cupo.
        const libre = datesBetween(inicio, fin).every((d) => cuposDisponibles(state, ficha, unit, d) > 0);
        if (libre) return { fechaInicio: inicio, fechaFin: fin };
      }
      return null;
    },

    /**
     * Otra unidad del MISMO emprendimiento, libre en el rango dado y con capacidad
     * suficiente para `personas`. Para rescatar al viajero con fechas fijas.
     * Devuelve la unidad (objeto) o null.
     */
    async unidadAlternativaLibre(fichaId, excluirUnitId, fechaInicio, fechaFin, personas = 1, tipo = 'alojamiento') {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha || !fechaInicio) return null;
      const fin = fechaFin && fechaFin > fechaInicio ? fechaFin : fechaInicio;
      const pax = Math.max(1, Number(personas) || 1);
      const candidatas = (ficha.unidades || []).filter(
        (u) => u.id !== excluirUnitId && u.activo !== false && u.tipo === tipo && (Number(u.capacidad) || 1) >= pax
      );
      for (const u of candidatas) {
        const dias = tipo === 'alojamiento' ? datesBetween(fechaInicio, fin) : [fechaInicio];
        const libre = dias.every((d) => cuposDisponibles(state, ficha, u, d) > 0);
        if (libre) return { ...u };
      }
      return null;
    },

    /**
     * Motor de alternativas por CAPACIDAD cuando la unidad del tamaño justo está
     * ocupada (o no alcanza) en el rango. Devuelve opciones libres que SÍ acomodan
     * al grupo, ordenadas por precio total (suma pura, sin descuentos ni recargos):
     *   - "sola": una cabaña con capacidad >= personas, libre en el rango.
     *   - "combo": dos cabañas libres cuyas capacidades sumen >= personas.
     * Cada opción: { tipo, unidades:[{id,nombre,capacidad,precioBase}], capacidadTotal,
     *   noches, precioNoche, precioTotal }.
     * `excluirUnitId` deja fuera la unidad "ideal" ocupada de las opciones "sola"
     * (igual puede entrar en un combo si tuviera stock, pero si está ocupada no lo tendrá).
     */
    async combinacionesPara(fichaId, fechaInicio, fechaFin, personas = 1, opts = {}) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha || !fechaInicio) return [];
      const pax = Math.max(1, Number(personas) || 1);
      const fin = fechaFin && fechaFin > fechaInicio ? fechaFin : fechaInicio;
      const dias = datesBetween(fechaInicio, fin);
      const noches = Math.max(1, dias.length);
      const maxOpts = Math.max(1, Number(opts.maxOpciones) || 4);

      // Alojamientos del recinto con al menos 1 cupo en TODO el rango.
      const libres = (ficha.unidades || [])
        .filter((u) => u.activo !== false && u.tipo === 'alojamiento')
        .map((u) => ({
          id: u.id,
          nombre: u.nombre,
          capacidad: Math.max(1, Number(u.capacidad) || 1),
          precioBase: Number(u.precioBase) || 0,
          // cupos mínimos disponibles a lo largo del rango (para saber si se puede 2x la misma)
          cupoMin: dias.reduce(
            (m, d) => Math.min(m, cuposDisponibles(state, ficha, u, d)),
            Infinity
          )
        }))
        .filter((u) => u.cupoMin > 0);

      // Cotiza un conjunto de unidades con la MISMA lógica del carrito (incluye
      // temporada/estadía larga), para que el precio mostrado coincida con el cobrado.
      const cotizar = (partes) => {
        const cuenta = {};
        partes.forEach((p) => { cuenta[p.id] = (cuenta[p.id] || 0) + 1; });
        const cartSim = Object.keys(cuenta).map((id) => {
          const u = (ficha.unidades || []).find((x) => x.id === id);
          return { unidadId: id, tipo: 'alojamiento', cantidad: cuenta[id], personas: u ? u.capacidad : 1, precioUnitario: u ? u.precioBase : 0 };
        });
        const pricing = calculateCartPricing(ficha, cartSim, fechaInicio, fin, []);
        return Number(pricing.precioBruto) || 0;
      };

      const opciones = [];
      // 1) Una sola cabaña con capacidad suficiente.
      libres.forEach((u) => {
        if (u.capacidad >= pax) {
          const partes = [{ id: u.id, nombre: u.nombre, capacidad: u.capacidad, precioBase: u.precioBase }];
          opciones.push({
            tipo: 'sola',
            unidades: partes,
            capacidadTotal: u.capacidad,
            noches,
            precioTotal: cotizar(partes)
          });
        }
      });

      // 2) Combinación de dos cabañas (pares distintos, o la misma 2x si hay cupoMin>=2).
      for (let i = 0; i < libres.length; i++) {
        for (let j = i; j < libres.length; j++) {
          const a = libres[i];
          const bU = libres[j];
          if (i === j && a.cupoMin < 2) continue; // misma unidad 2 veces solo si hay 2 cupos
          const capTotal = a.capacidad + bU.capacidad;
          if (capTotal < pax) continue;
          const partes = [
            { id: a.id, nombre: a.nombre, capacidad: a.capacidad, precioBase: a.precioBase },
            { id: bU.id, nombre: bU.nombre, capacidad: bU.capacidad, precioBase: bU.precioBase }
          ];
          opciones.push({
            tipo: 'combo',
            unidades: partes,
            capacidadTotal: capTotal,
            noches,
            precioTotal: cotizar(partes)
          });
        }
      }

      // Orden: por precio total asc; a igual precio, menos unidades primero (una sola gana).
      opciones.sort((x, y) =>
        x.precioTotal !== y.precioTotal
          ? x.precioTotal - y.precioTotal
          : x.unidades.length - y.unidades.length
      );
      return opciones.slice(0, maxOpts);
    },

    /**
     * Cotiza el total REAL (con temporada/estadía larga) de una o más unidades de
     * alojamiento en un rango, con la misma lógica que el carrito. `unitIds` admite
     * repetidos (p.ej. la misma cabaña 2 veces). Devuelve el precio bruto (número).
     */
    async cotizarAlojamiento(fichaId, unitIds, fechaInicio, fechaFin) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha || !fechaInicio || !fechaFin || fechaFin <= fechaInicio) return 0;
      const cuenta = {};
      (Array.isArray(unitIds) ? unitIds : [unitIds]).forEach((id) => { cuenta[id] = (cuenta[id] || 0) + 1; });
      const cart = Object.keys(cuenta).map((id) => {
        const u = (ficha.unidades || []).find((x) => x.id === id);
        return { unidadId: id, tipo: 'alojamiento', cantidad: cuenta[id], personas: u ? u.capacidad : 1, precioUnitario: u ? u.precioBase : 0 };
      });
      return Number(calculateCartPricing(ficha, cart, fechaInicio, fechaFin, []).precioBruto) || 0;
    },

    async getDisponibilidad(fichaId) {
      return loadState().disponibilidad[fichaId] || {};
    },

    async toggleDate(fichaId, dateStr, notaManual = 'Bloqueado por emprendedor', bloqueHorario = null, unitId = null) {
      exigirFechaVigente(dateStr);
      const state = loadState();
      if (!state.disponibilidad[fichaId]) state.disponibilidad[fichaId] = {};
      const key = makeAvailabilityKey(dateStr, bloqueHorario, unitId);
      const current = state.disponibilidad[fichaId][key];
      if (current && current.estado === 'ocupado') {
        throw new Error('Esta fecha tiene una reserva confirmada. Gestionala desde Reservas.');
      }
      if (current) {
        delete state.disponibilidad[fichaId][key];
      } else {
        state.disponibilidad[fichaId][key] = {
          estado: 'manual',
          unitId: unitId && unitId !== 'all' ? unitId : null,
          nota: bloqueHorario && bloqueHorario !== 'Día completo' ? `${notaManual} (${bloqueHorario})` : notaManual
        };
      }
      saveState(state);
      return state.disponibilidad[fichaId];
    },

    async getAnotaciones(fichaId) {
      return (loadState().anotaciones || []).filter((a) => a.fichaId === fichaId);
    },

    async removeAnotacion(id) {
      const state = loadState();
      const a = (state.anotaciones || []).find((x) => x.id === id);
      if (!a) throw new Error('Anotación no encontrada.');
      state.anotaciones = state.anotaciones.filter((x) => x.id !== id);
      pushAudit(state, 'Emprendedor (Calendario)', a.tipo === 'bloqueo' ? 'Unidades liberadas' : 'Reserva tel/WhatsApp quitada', `${a.fecha} · ${a.cantidad} · "${a.nota}".`);
      saveState(state);
      return a;
    },

    // Bloqueos para el calendario externo: incluye los hospedajes que se llenaron con anotaciones.
    async getDisponibilidadIcal(fichaId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      const out = { ...(state.disponibilidad[fichaId] || {}) };
      (state.anotaciones || []).forEach((a) => {
        const unit = ficha && (ficha.unidades || []).find((u) => u.id === a.unidadId);
        if (a.fichaId !== fichaId || !unit || unit.tipo === 'experiencia') return;
        if (cuposDisponibles(state, ficha, unit, a.fecha) === 0) {
          out[makeAvailabilityKey(a.fecha, null, unit.id)] = { estado: 'manual', unitId: unit.id };
        }
      });
      return out;
    },

    async registerManualBooking(fichaId, dateStr, nota, bloqueHorario = null, unitId = null, cantidad = 1, tipo = 'reserva') {
      exigirFechaVigente(dateStr);
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      const unit = ficha && (ficha.unidades || []).find((u) => u.id === unitId);
      if (unit) {
        const pide = Math.floor(Number(cantidad));
        if (!dateStr) throw new Error('Selecciona una fecha.');
        if (!(pide >= 1)) throw new Error('Indica una cantidad de al menos 1.');
        const quedan = cuposDisponibles(state, ficha, unit, dateStr, bloqueHorario);
        if (pide > quedan) throw new Error(`No hay cupo suficiente: quedan ${quedan}.`);
        if (!Array.isArray(state.anotaciones)) state.anotaciones = [];
        const esBloqueo = tipo === 'bloqueo';
        const anotacion = {
          id: generateId('anot'),
          tipo: esBloqueo ? 'bloqueo' : 'reserva',
          fichaId,
          unidadId: unit.id,
          fecha: dateStr,
          bloqueHorario: horarioDe(bloqueHorario),
          cantidad: pide,
          nota: (nota || (esBloqueo ? '' : 'Reserva por teléfono / WhatsApp')).trim()
        };
        state.anotaciones.push(anotacion);
        pushAudit(state, 'Emprendedor (Calendario)', esBloqueo ? 'Unidades bloqueadas' : 'Reserva tel/WhatsApp anotada', `${dateStr} · ${pide} · "${anotacion.nota}".`);
        saveState(state);
        return anotacion;
      }
      if (!state.disponibilidad[fichaId]) state.disponibilidad[fichaId] = {};
      const key = makeAvailabilityKey(dateStr, bloqueHorario, unitId);
      const cleanNota = (nota || 'Reserva anotada por teléfono / WhatsApp').trim();
      state.disponibilidad[fichaId][key] = {
        estado: 'manual',
        unitId: unitId && unitId !== 'all' ? unitId : null,
        nota: bloqueHorario && bloqueHorario !== 'Día completo' ? `[${bloqueHorario}] ${cleanNota}` : cleanNota
      };
      pushAudit(state, 'Emprendedor (Calendario)', 'Bloqueo manual', `${key}: "${cleanNota}".`);
      saveState(state);
      return state.disponibilidad[fichaId];
    },

    async blockFullDay(fichaId, fechaIso, nota = 'Día cerrado completo', unitId = null) {
      exigirFechaVigente(fechaIso);
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      if (!state.disponibilidad[fichaId]) state.disponibilidad[fichaId] = {};
      const disp = state.disponibilidad[fichaId];
      const targetUnit = unitId && unitId !== 'all' ? (ficha.unidades || []).find((u) => u.id === unitId) : null;
      const slots = targetUnit
        ? (Array.isArray(targetUnit.bloquesHorarios) ? targetUnit.bloquesHorarios : [])
        : (Array.isArray(ficha.bloquesHorarios) ? ficha.bloquesHorarios : []);
      const baseKey = makeAvailabilityKey(fechaIso, null, unitId);
      const hasConfirmed =
        (disp[baseKey] && disp[baseKey].estado === 'ocupado') ||
        slots.some((sl) => {
          const k = makeAvailabilityKey(fechaIso, sl, unitId);
          return disp[k] && disp[k].estado === 'ocupado';
        });
      if (hasConfirmed) throw new Error('Existe una reserva confirmada en esta fecha.');

      disp[baseKey] = { estado: 'manual', unitId: targetUnit ? targetUnit.id : null, nota };
      slots.forEach((sl) => {
        const k = makeAvailabilityKey(fechaIso, sl, unitId);
        if (k !== baseKey) disp[k] = { estado: 'manual', unitId: targetUnit ? targetUnit.id : null, nota: `[Día completo] ${nota}` };
      });
      saveState(state);
      return disp;
    },

    async reopenFullDay(fichaId, fechaIso, unitId = null) {
      if (!fechaIso) throw new Error('Selecciona una fecha.');
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) throw new Error('Ficha no encontrada.');
      const disp = state.disponibilidad[fichaId] || {};
      const targetUnit = unitId && unitId !== 'all' ? (ficha.unidades || []).find((u) => u.id === unitId) : null;
      const slots = targetUnit
        ? (Array.isArray(targetUnit.bloquesHorarios) ? targetUnit.bloquesHorarios : [])
        : (Array.isArray(ficha.bloquesHorarios) ? ficha.bloquesHorarios : []);
      const baseKey = makeAvailabilityKey(fechaIso, null, unitId);
      let removed = 0;
      if (disp[baseKey] && disp[baseKey].estado === 'manual') {
        delete disp[baseKey];
        removed += 1;
      }
      slots.forEach((sl) => {
        const k = makeAvailabilityKey(fechaIso, sl, unitId);
        if (k !== baseKey && disp[k] && disp[k].estado === 'manual') {
          delete disp[k];
          removed += 1;
        }
      });
      if (removed === 0) throw new Error('No hay cierres manuales que liberar en esta fecha.');
      saveState(state);
      return disp;
    },

    /* ---------- Consultas canalizadas a WhatsApp BioTour (S5) ---------- */
    async getDirectContacts(filters = {}) {
      let list = [...(loadState().contactosDirectos || [])];
      if (filters.comuna && filters.comuna !== 'Todas') list = list.filter((c) => c.comuna === filters.comuna);
      if (filters.emprendedorId && filters.emprendedorId !== 'Todos') list = list.filter((c) => c.emprendedorId === filters.emprendedorId);
      if (filters.canal && filters.canal !== 'Todos') list = list.filter((c) => c.canal === filters.canal);
      return list;
    },

    async registerDirectContact(payload) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === payload.fichaId);
      const emp = state.emprendedores.find((e) => e.id === (payload.emprendedorId || (ficha && ficha.emprendedorId)));
      if (!emp) throw new Error('Emprendimiento no encontrado.');

      const telBioTour = (state.configBioTour && (state.configBioTour.whatsappOficial || state.configBioTour.telefonoComercial)) || '+56 9 8200 4410';
      const record = {
        id: generateId('dir'),
        codigo: generateDirectCode(),
        fichaId: ficha ? ficha.id : null,
        emprendedorId: emp.id,
        emprendedorNombre: emp.nombreComercial,
        comuna: emp.comuna,
        canal: payload.canal === 'Teléfono' ? 'Teléfono' : 'WhatsApp',
        destinoTipo: 'biotour_concierge',
        telefonoDestino: telBioTour,
        clienteNombre: (payload.clienteNombre || 'Viajero BioTour').trim(),
        motivo: payload.motivo || 'Disponibilidad',
        estado: 'Registrado',
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(state.contactosDirectos)) state.contactosDirectos = [];
      state.contactosDirectos.unshift(record);
      pushAudit(
        state,
        `WhatsApp BioTour (${record.codigo})`,
        `Consulta registrada (${record.canal})`,
        `${record.clienteNombre} consultó por ${emp.nombreComercial} vía equipo BioTour (${telBioTour}).`
      );
      saveState(state);
      return { record, emp, ficha, telBioTour };
    },

    async updateDirectContactStatus(contactId, nuevoEstado) {
      const state = loadState();
      const item = (state.contactosDirectos || []).find((c) => c.id === contactId);
      if (!item) throw new Error('Consulta no encontrada.');
      item.estado = nuevoEstado;
      saveState(state);
      return item;
    },

    /* ---------- Cupones (Plan 2 Impulso / Plan 3 A tu Medida, ID único y solo Hospedaje) ---------- */
    async getCoupons(filters = {}) {
      let list = [...loadState().cupones];
      if (filters.emprendedorId) list = list.filter((c) => c.emprendedorId === filters.emprendedorId);
      if (filters.alcance) list = list.filter((c) => c.alcance === filters.alcance);
      return list;
    },

    async validateCoupon(code, fichaId, subtotalAlojamiento, noches, _email, modalidad = 'alojamiento') {
      const state = loadState();
      const cleanCode = (code || '').trim().toUpperCase();
      if (!cleanCode) return { valid: false, codigo: '', message: 'Ingresa un código de cupón.' };
      const coupon = state.cupones.find((c) => c.codigo.toUpperCase() === cleanCode);
      if (!coupon) return { valid: false, codigo: cleanCode, message: `El cupón "${cleanCode}" no existe.` };
      if (!coupon.activo) return { valid: false, codigo: cleanCode, message: `El cupón "${cleanCode}" está inactivo.` };
      const today = isoDateOffset(0);
      if (coupon.fechaVencimiento && coupon.fechaVencimiento < today) {
        return { valid: false, codigo: cleanCode, message: `El cupón "${cleanCode}" venció.` };
      }
      if (coupon.maxUsos && coupon.usosActuales >= coupon.maxUsos) {
        return { valid: false, codigo: cleanCode, message: `El cupón "${cleanCode}" alcanzó su límite de usos.` };
      }
      if (coupon.alcance === 'pyme' && coupon.fichaId && coupon.fichaId !== fichaId) {
        return { valid: false, codigo: cleanCode, message: `El cupón "${cleanCode}" aplica solo a otro emprendimiento.` };
      }
      // S6: Cupones propios de PYME aplican exclusivamente a Alojamiento
      if ((coupon.aplicaModalidad === 'alojamiento' || coupon.alcance === 'pyme') && Number(subtotalAlojamiento) <= 0) {
        return {
          valid: false,
          codigo: cleanCode,
          message: `El cupón "${cleanCode}" aplica exclusivamente a unidades de Hospedaje.`
        };
      }
      const units = modalidad === 'evento_dia' && Number(subtotalAlojamiento) <= 0 ? 1 : Number(noches) || 1;
      if (units < (coupon.minNoches || 1)) {
        return {
          valid: false,
          codigo: cleanCode,
          message: `El cupón "${cleanCode}" requiere al menos ${coupon.minNoches} noche(s) de alojamiento.`
        };
      }

      const baseCalculo = Math.max(0, Number(subtotalAlojamiento) || 0);
      let descuento = 0;
      if (coupon.tipo === 'porcentaje') {
        descuento = Math.round((baseCalculo * coupon.valor) / 100);
        if (coupon.topeDescuento > 0) descuento = Math.min(descuento, coupon.topeDescuento);
      } else {
        descuento = Math.min(coupon.valor, baseCalculo);
      }

      return {
        valid: true,
        codigo: coupon.codigo,
        codigoUnicoId: coupon.codigoUnicoId || coupon.id,
        coupon,
        descuento,
        totalFinal: Math.max(0, baseCalculo - descuento),
        message: `Cupón ${coupon.codigo} (${coupon.codigoUnicoId || coupon.id}) aplicado en Hospedaje: -$${descuento.toLocaleString('es-CL')} CLP.`
      };
    },

    async createCoupon(couponData) {
      const state = loadState();
      const codigo = (couponData.codigo || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!codigo || codigo.length < 3) throw new Error('El código del cupón debe tener al menos 3 caracteres.');
      if (state.cupones.some((c) => c.codigo.toUpperCase() === codigo)) {
        throw new Error(`Ya existe un cupón con el código "${codigo}".`);
      }
      const valorCupon = Number(couponData.valor);
      if (!(valorCupon > 0)) throw new Error('El valor del descuento debe ser mayor que 0.');
      if (couponData.tipo !== 'monto' && valorCupon > 100) {
        throw new Error('El descuento en porcentaje no puede superar el 100%.');
      }
      if (couponData.fechaVencimiento && couponData.fechaVencimiento < isoDateOffset(0)) {
        throw new Error('La fecha de vencimiento del cupón ya pasó.');
      }

      const alcance = couponData.alcance || 'pyme';
      let fichaId = couponData.fichaId || null;
      let emprendedorId = couponData.emprendedorId || null;

      if (alcance === 'pyme' && emprendedorId) {
        const caps = getEntrepreneurCapabilities(state, emprendedorId);
        if (!caps.permiteCupones && !couponData.byAdmin) {
          throw new Error(`Los cupones propios están disponibles desde Plan 2 — Impulso BioTour.`);
        }
        if (!fichaId) {
          const f = state.fichas.find((x) => x.emprendedorId === emprendedorId);
          if (f) fichaId = f.id;
        }
      }

      const newCoupon = {
        id: generateId('cup'),
        codigoUnicoId: generateUniqueCouponId(codigo),
        codigo,
        alcance,
        aplicaModalidad: alcance === 'pyme' ? 'alojamiento' : couponData.aplicaModalidad || 'todas',
        fichaId: alcance === 'global' ? null : fichaId,
        emprendedorId: alcance === 'global' ? null : emprendedorId,
        tipo: couponData.tipo === 'monto' ? 'monto' : 'porcentaje',
        valor: valorCupon,
        topeDescuento: Math.max(0, Number(couponData.topeDescuento) || 0),
        minNoches: Math.max(1, Number(couponData.minNoches) || 1),
        fechaVencimiento: couponData.fechaVencimiento || isoDateOffset(90),
        maxUsos: Math.max(1, Number(couponData.maxUsos) || 50),
        usosActuales: 0,
        asumidoPor: couponData.asumidoPor || (alcance === 'global' ? 'biotour' : 'pyme'),
        activo: true,
        descripcion:
          (couponData.descripcion || '').trim() ||
          `${couponData.tipo === 'monto' ? '$' + Number(couponData.valor).toLocaleString('es-CL') : couponData.valor + '%'} en Hospedaje`
      };
      state.cupones.unshift(newCoupon);
      pushAudit(
        state,
        alcance === 'global' ? 'Admin BioTour (Catalina Carrasco)' : 'Emprendedor (Plan Impulso / A tu Medida)',
        'Nuevo cupón creado',
        `${newCoupon.codigo} (${newCoupon.codigoUnicoId}) · Solo Hospedaje.`
      );
      saveState(state);
      return newCoupon;
    },

    async toggleCouponStatus(couponId) {
      const state = loadState();
      const c = state.cupones.find((item) => item.id === couponId);
      if (!c) throw new Error('Cupón no encontrado.');
      c.activo = !c.activo;
      saveState(state);
      return c;
    },

    /* ---------- Reservas 50/50 Multi-Unidad + Voucher 1 & Voucher 2 (S3 + S4) ---------- */
    // Cartola del emprendedor (más antiguo primero, con saldo acumulado).
    async getCartola(empId) {
      return construirCartola(loadState(), empId);
    },

    async getReservas(filters = {}) {
      let list = [...loadState().reservas];
      if (filters.emprendedorId) list = list.filter((r) => r.emprendedorId === filters.emprendedorId);
      if (filters.estado) list = list.filter((r) => r.estado === filters.estado);
      if (filters.clienteEmail) {
        const em = filters.clienteEmail.trim().toLowerCase();
        // La cuenta que reservó o el correo de contacto: el viajero puede escribir otro correo al pagar.
        list = list.filter((r) => (r.cuentaEmail || '').toLowerCase() === em || (r.clienteEmail || '').toLowerCase() === em);
      }
      return list;
    },

    async createReserva(payload, voucherFile) {
      // Trae primero lo último de los otros navegadores, para no vender un cupo ya tomado.
      if (compartidas()) await compartidas().sincronizar();
      const metodoPagoPre = ['transferencia', 'kushki', 'mercadopago'].includes(payload.metodoPago)
        ? payload.metodoPago
        : 'transferencia';
      const isOnlineGateway = metodoPagoPre === 'kushki' || metodoPagoPre === 'mercadopago';
      if (!isOnlineGateway && !voucherFile) {
        throw new Error('Sin comprobante de pago la fecha no queda reservada.');
      }
      if (!payload.aceptoTerminos) {
        throw new Error('Debes aceptar los Términos y Condiciones para enviar tu solicitud.');
      }
      if (!isOnlineGateway && payload.expiraTransferenciaEn && Date.now() > Number(payload.expiraTransferenciaEn)) {
        throw new Error('El tiempo de 15 minutos para transferir expiró. Reinicia tu cotización.');
      }
      if (voucherFile) {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        if (!allowedMimes.includes(voucherFile.type)) {
          throw new Error('El comprobante debe ser una imagen (JPG, PNG, WebP) o archivo PDF.');
        }
        if (voucherFile.size > MAX_VOUCHER_BYTES) throw new Error('El comprobante supera el límite máximo de 5 MB.');
        if (typeof voucherFile.slice === 'function') {
          const h = new Uint8Array(await voucherFile.slice(0, 12).arrayBuffer());
          const isJpg = h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff;
          const isPng = h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47;
          const isWebp = h[0] === 0x52 && h[1] === 0x49 && h[2] === 0x46 && h[3] === 0x46 && h[8] === 0x57 && h[9] === 0x45 && h[10] === 0x42 && h[11] === 0x50;
          const isPdf = h[0] === 0x25 && h[1] === 0x50 && h[2] === 0x44 && h[3] === 0x46;
          if (!(isJpg || isPng || isWebp || isPdf)) {
            throw new Error('La cabecera binaria del comprobante no corresponde a una imagen o PDF válido.');
          }
        }
      }

      const state = loadState();
      if (isEmailBlacklisted(state, payload.clienteEmail)) {
        throw new Error('Esta cuenta está bloqueada en Lista Negra y no puede realizar reservas.');
      }

      const ficha = state.fichas.find((f) => f.id === payload.fichaId);
      if (!ficha) throw new Error('Emprendimiento no encontrado.');
      exigirCorreo(payload.clienteEmail);
      if (!aceptaReservas(state.emprendedores.find((e) => e.id === ficha.emprendedorId))) {
        throw new Error('Este emprendimiento funciona solo como vitrina: contáctalo por WhatsApp.');
      }
      if (!payload.fechaInicio || payload.fechaInicio < isoDateOffset(0)) {
        throw new Error('La fecha de la reserva no puede ser anterior a hoy.');
      }

      const cartItems = Array.isArray(payload.items) && payload.items.length > 0 ? payload.items : [];
      if (cartItems.length === 0) {
        throw new Error('Agrega al menos una unidad al Carrito del Emprendimiento.');
      }

      const cartPricing = calculateCartPricing(
        ficha,
        cartItems,
        payload.fechaInicio,
        payload.fechaFin,
        payload.serviciosAdicionales || []
      );
      const hasAloj = cartPricing.items.some((i) => i.tipo === 'alojamiento');
      if (hasAloj && (!payload.fechaFin || payload.fechaFin <= payload.fechaInicio)) {
        throw new Error('La fecha de salida debe ser posterior al ingreso.');
      }
      const modalidad = hasAloj ? 'alojamiento' : 'evento_dia';
      const fechaFinFinal = hasAloj ? payload.fechaFin : payload.fechaInicio;

      // Se permite reservar desde 1 noche; solo se exige una estadía válida (al menos 1 noche).
      if (hasAloj && cartPricing.noches < 1) {
        throw new Error('La estadía debe ser de al menos 1 noche.');
      }

      const dias = hasAloj ? datesBetween(payload.fechaInicio, fechaFinFinal) : [payload.fechaInicio];
      const expItem = cartPricing.items.find((i) => i.tipo === 'experiencia');
      const bloqueHorario = !hasAloj && expItem && expItem.bloqueHorario && expItem.bloqueHorario !== 'Día completo'
        ? expItem.bloqueHorario
        : null;

      exigirCupos(state, ficha, cartPricing.items, payload.fechaInicio, fechaFinFinal);

      let blobKey = null;
      if (voucherFile) {
        blobKey = generateId('blob-v1');
        await saveBlobToIDB(blobKey, voucherFile, { name: voucherFile.name, type: voucherFile.type });
      }

      let descuento = 0;
      let cuponAsumidoPor = null;
      let cuponCodigo = null;
      if (payload.cuponCodigo) {
        const val = await this.validateCoupon(
          payload.cuponCodigo,
          ficha.id,
          cartPricing.alojamientoSubtotal > 0 ? cartPricing.alojamientoSubtotal : cartPricing.precioBruto,
          cartPricing.noches,
          payload.clienteEmail,
          modalidad
        );
        if (val.valid) {
          descuento = val.descuento;
          cuponCodigo = val.coupon.codigo;
          cuponAsumidoPor = val.coupon.asumidoPor;
          const couponRef = state.cupones.find((c) => c.id === val.coupon.id);
          if (couponRef) couponRef.usosActuales += 1;
          state.metricas.cuponesCanjeados += 1;
        }
      }

      const metodoPago = ['transferencia', 'kushki', 'mercadopago'].includes(payload.metodoPago)
        ? payload.metodoPago
        : 'transferencia';
      const baseNeta = Math.max(0, cartPricing.precioBruto - descuento);
      // Mismo cálculo exacto del carrito: Neto + IVA 19% + (2% pasarela | 0% transferencia).
      const pago = global.BioTourPayments
        ? global.BioTourPayments.calculatePaymentBreakdown(baseNeta, metodoPago)
        : null;
      const ivaCalc = pago ? pago.iva : Math.round(baseNeta * 0.19);
      const recargoPasarela = pago ? pago.comisionPasarela : isOnlineGateway ? Math.round(baseNeta * 0.02) : 0;
      const totalFinal = pago ? pago.montoTotal : baseNeta + ivaCalc + recargoPasarela;
      const pctAnticipo = 100;
      const montoAnticipo50 = totalFinal;
      const saldoPendiente50 = 0;

      const reserva = {
        id: generateId('res'),
        codigo: generateReservaCode(state),
        fichaId: ficha.id,
        emprendedorId: ficha.emprendedorId,
        modalidad,
        bloqueHorario,
        items: cartPricing.items,
        serviciosAdicionales: cartPricing.serviciosAdicionales || [],
        clienteNombre: payload.clienteNombre.trim(),
        clienteEmail: payload.clienteEmail.trim().toLowerCase(),
        clienteTelefono: payload.clienteTelefono.trim(),
        cuentaEmail: String(payload.cuentaEmail || payload.clienteEmail).trim().toLowerCase(),
        fechaInicio: payload.fechaInicio,
        fechaFin: fechaFinFinal,
        noches: cartPricing.noches,
        personas: cartPricing.personas,
        tarifaTipo: cartPricing.tarifaTipo,
        politicaCancelacion: ficha.politicaCancelacion || 'flexible',
        aceptoTerminos: true,
        precioBruto: cartPricing.precioBruto,
        cuponCodigo,
        descuentoMonto: descuento,
        cuponAsumidoPor,
        metodoPago,
        pagoSimulado: isOnlineGateway && Boolean(payload.pagoSimulado),
        recargoPasarela,
        ivaMonto: pago ? pago.iva : null,
        confirmadaEn: isOnlineGateway ? new Date().toISOString() : null,
        totalTransferir: totalFinal,
        montoAnticipo50,
        saldoPendiente50,
        montoRealRecibido: isOnlineGateway ? totalFinal : null,
        estado: isOnlineGateway ? 'Reservado' : 'Pendiente',
        porVencer24h: false,
        expiraTransferenciaEn: payload.expiraTransferenciaEn || null,
        voucher1: voucherFile
          ? {
              fileName: voucherFile.name,
              mimeType: voucherFile.type,
              blobKey,
              previewUrl: null,
              uploadedAt: new Date().toISOString()
            }
          : {
              fileName: `Pago en línea simulado (${metodoPago === 'kushki' ? 'Kushki' : 'Mercado Pago'})`,
              mimeType: 'application/json',
              blobKey: null,
              previewUrl: null,
              uploadedAt: new Date().toISOString()
            },
        voucher2Recibido: false,
        voucher2Nota: '',
        createdAt: new Date().toISOString(),
        notas: (payload.notas || '').trim()
      };

      state.reservas.unshift(reserva);
      if (!state.disponibilidad[ficha.id]) state.disponibilidad[ficha.id] = {};
      cartPricing.items.forEach((it) => {
        const itSlot = it.tipo === 'experiencia' && it.bloqueHorario && it.bloqueHorario !== 'Día completo' ? it.bloqueHorario : null;
        const itDias = it.tipo === 'alojamiento' ? datesBetween(payload.fechaInicio, fechaFinFinal) : [payload.fechaInicio];
        itDias.forEach((d) => {
          const key = makeAvailabilityKey(d, itSlot, it.unidadId || null);
          state.disponibilidad[ficha.id][key] = { estado: isOnlineGateway ? 'ocupado' : 'pendiente', reservaId: reserva.id, unitId: it.unidadId || null };
        });
      });
      state.metricas.reservasCreadas += 1;

      if (isOnlineGateway) {
        state.metricas.reservasConfirmadas += 1;
        pushNotification(
          state,
          'reserva_confirmada',
          'emprendedor',
          `Nueva reserva pagada en línea (${reserva.codigo})`,
          `${reserva.clienteNombre} pagó $${totalFinal.toLocaleString('es-CL')}${reserva.pagoSimulado ? ' (pago de prueba, sin dinero real)' : ''}. La fecha ya quedó bloqueada en tu calendario.`
        );
        pushAudit(
          state,
          `Viajero (${reserva.clienteNombre})`,
          'Reserva pagada en línea',
          `${reserva.codigo} en ${ficha.titulo} · $${totalFinal.toLocaleString('es-CL')}${reserva.pagoSimulado ? ' (pago de prueba)' : ''}.`
        );
        saveState(state);
        if (compartidas()) await compartidas().sincronizar();
        return reserva;
      }

      const modalidadPagoLbl = pctAnticipo === 100 ? '100% anticipado' : '50/50';
      pushNotification(
        state,
        'reserva_50_50',
        'emprendedor',
        `Nueva solicitud ${modalidadPagoLbl} (${reserva.codigo})`,
        `${reserva.clienteNombre} adjuntó Voucher 1 ($${montoAnticipo50.toLocaleString('es-CL')}).`
      );
      pushAudit(
        state,
        `Viajero (${reserva.clienteNombre})`,
        `Solicitud ${modalidadPagoLbl} registrada con Voucher 1`,
        `${reserva.codigo} en ${ficha.titulo} · Voucher 1 (${pctAnticipo}%): $${montoAnticipo50.toLocaleString('es-CL')} / Total $${totalFinal.toLocaleString('es-CL')}.`
      );
      saveState(state);
      return reserva;
    },

    async approveVoucher1(reservaId, montoReal) {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Pendiente') throw new Error('Solo se puede aprobar el pago de una reserva pendiente.');
      const monto = Number(montoReal);
      if (isNaN(monto) || monto <= 0) {
        throw new Error('Ingresa el monto real recibido del pago.');
      }
      res.montoRealRecibido = monto;
      res.confirmadaEn = new Date().toISOString();
      res.estado = 'Reservado';
      res.porVencer24h = false;
      if (!state.disponibilidad[res.fichaId]) state.disponibilidad[res.fichaId] = {};
      if (Array.isArray(res.items) && res.items.length > 0) {
        res.items.forEach((it) => {
          const itSlot = it.tipo === 'experiencia' && it.bloqueHorario && it.bloqueHorario !== 'Día completo' ? it.bloqueHorario : null;
          const itDias = it.tipo === 'alojamiento' ? datesBetween(res.fechaInicio, res.fechaFin) : [res.fechaInicio];
          itDias.forEach((d) => {
            const key = makeAvailabilityKey(d, itSlot, it.unidadId || null);
            state.disponibilidad[res.fichaId][key] = { estado: 'ocupado', reservaId: res.id, unitId: it.unidadId || null };
          });
        });
      } else {
        const dias = res.modalidad === 'evento_dia' ? [res.fechaInicio] : datesBetween(res.fechaInicio, res.fechaFin);
        dias.forEach((d) => {
          const key = makeAvailabilityKey(d, res.bloqueHorario || null);
          state.disponibilidad[res.fichaId][key] = { estado: 'ocupado', reservaId: res.id };
        });
      }
      state.metricas.reservasConfirmadas += 1;

      pushNotification(
        state,
        'reserva_confirmada',
        'cliente',
        `Reserva confirmada (${res.codigo})`,
        `Pago total validado ($${monto.toLocaleString('es-CL')}). ¡Tu reserva está 100% confirmada!`
      );
      pushAudit(
        state,
        'Emprendedor (PYME)',
        'Pago aprobado -> Reservado',
        `Reserva ${res.codigo} confirmada (Pago total $${monto.toLocaleString('es-CL')}).`
      );
      saveState(state);
      return res;
    },

    async confirmVoucher2(reservaId, nota = 'Estadía / experiencia completada') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Reservado') throw new Error('Solo se puede completar una reserva confirmada.');
      if ((res.fechaFin || res.fechaInicio) > isoDateOffset(0)) {
        throw new Error('Podrás marcarla como completada cuando termine la estadía o experiencia.');
      }
      res.voucher2Recibido = true;
      res.voucher2Nota = String(nota || 'Estadía / experiencia completada').trim();
      res.voucher2ConfirmedAt = new Date().toISOString();
      res.estado = 'Completada';
      pushAudit(
        state,
        'Emprendedor (PYME)',
        'Estadía / experiencia completada',
        `Reserva ${res.codigo} marcada como completada (Total pagado 100%: $${Number(res.totalTransferir).toLocaleString('es-CL')}).`
      );
      saveState(state);
      return res;
    },

    async rejectReserva(reservaId, motivo = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Pendiente') throw new Error('Solo se puede rechazar una reserva pendiente.');
      res.estado = 'Rechazada';
      anularReprogramacion(res);
      res.porVencer24h = false;
      res.montoRealRecibido = 0;
      res.notas = (res.notas ? res.notas + ' | ' : '') + `Fecha liberada: ${motivo || 'Comprobante no validado'}`;

      const disp = state.disponibilidad[res.fichaId] || {};
      Object.keys(disp).forEach((d) => {
        if (disp[d] && disp[d].reservaId === res.id) delete disp[d];
      });

      if (res.cuponCodigo) {
        const cup = state.cupones.find((c) => c.codigo === res.cuponCodigo);
        if (cup && cup.usosActuales > 0) cup.usosActuales -= 1;
      }
      state.metricas.reservasAnuladas += 1;
      res.motivoRechazo = String(motivo || 'Comprobante no validado').trim();
      res.fechaRechazo = new Date().toISOString();
      pushNotification(
        state,
        'reserva_rechazada',
        'cliente',
        `Tu solicitud de reserva fue rechazada (${res.codigo})`,
        `Motivo informado por el prestador: ${res.motivoRechazo}. Si ya transferiste, contacta a BioTour para resolverlo.`
      );
      pushAudit(state, 'Emprendedor (PYME)', 'Reserva rechazada y fecha liberada', `Reserva ${res.codigo} · Motivo: ${res.motivoRechazo}.`);
      saveState(state);
      return res;
    },

    montoPagado,

    // Previsualiza el reembolso sin modificar nada (para mostrar al viajero antes de cancelar).
    computeRefund(reserva, nowDate) {
      return computeRefundDetail(reserva, nowDate);
    },

    // Cancelación solicitada por el VIAJERO: calcula devolución según política y libera la fecha.
    async cancelReservaByTraveler(reservaId, motivo = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Pendiente' && res.estado !== 'Reservado') {
        throw new Error('Esta reserva no se puede cancelar en su estado actual.');
      }
      const refundDetail = computeRefundDetail(res, new Date());
      res.estado = 'Cancelada';
      res.porVencer24h = false;
      anularReprogramacion(res);
      res.canceladaPor = 'viajero';
      res.fechaCancelacion = new Date().toISOString();
      res.motivoCancelacion = String(motivo || '').trim();
      res.refund = {
        pct: refundDetail.pct,
        base: refundDetail.base,
        monto: refundDetail.montoDevolucion,
        politica: refundDetail.policyKey,
        tramo: refundDetail.tramoLabel,
        estado: refundDetail.montoDevolucion > 0 ? 'pendiente' : 'sin_devolucion',
        canceladaPor: 'viajero',
        solicitadaEn: res.fechaCancelacion,
        procesadoEn: null,
        comprobante: null
      };

      // Liberar disponibilidad asociada a la reserva
      const disp = state.disponibilidad[res.fichaId] || {};
      Object.keys(disp).forEach((k) => { if (disp[k] && disp[k].reservaId === res.id) delete disp[k]; });

      // Liberar uso de cupón si aplicaba
      if (res.cuponCodigo) {
        const cup = state.cupones.find((c) => c.codigo === res.cuponCodigo);
        if (cup && cup.usosActuales > 0) cup.usosActuales -= 1;
      }
      state.metricas.reservasAnuladas += 1;

      pushNotification(
        state,
        'cancelacion_viajero',
        'emprendedor',
        `Reserva cancelada por el viajero (${res.codigo})`,
        refundDetail.montoDevolucion > 0
          ? `Corresponde devolver ${Math.round(refundDetail.pct)}% ($${refundDetail.montoDevolucion.toLocaleString('es-CL')}). Responde en 24h y transfiere en máx. 3 días hábiles con comprobante.`
          : `Según política ${refundDetail.policyNombre} (${refundDetail.tramoLabel}) no corresponde devolución.`
      );
      pushAudit(
        state,
        `Viajero (${res.clienteNombre})`,
        'Reserva cancelada por el viajero',
        `${res.codigo} · ${refundDetail.policyNombre} · ${refundDetail.tramoLabel} · Devolución ${refundDetail.pct}% ($${refundDetail.montoDevolucion.toLocaleString('es-CL')}).`
      );
      saveState(state);
      return { reserva: res, refund: refundDetail };
    },

    // Cancelación por el PRESTADOR de una reserva CONFIRMADA → 100% de devolución (T&C §11.7/§12).
    async cancelReservaByProvider(reservaId, motivo = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Reservado') {
        throw new Error('Solo se puede cancelar con devolución total una reserva confirmada.');
      }
      const base = montoPagado(res);
      res.estado = 'Cancelada';
      anularReprogramacion(res);
      res.canceladaPor = 'prestador';
      res.fechaCancelacion = new Date().toISOString();
      res.motivoCancelacion = String(motivo || '').trim();
      res.refund = {
        pct: 100,
        base,
        monto: base,
        politica: res.politicaCancelacion || 'flexible',
        tramo: 'Cancelación por el prestador (devolución íntegra)',
        estado: base > 0 ? 'pendiente' : 'sin_devolucion',
        canceladaPor: 'prestador',
        solicitadaEn: res.fechaCancelacion,
        procesadoEn: null,
        comprobante: null
      };

      const disp = state.disponibilidad[res.fichaId] || {};
      Object.keys(disp).forEach((k) => { if (disp[k] && disp[k].reservaId === res.id) delete disp[k]; });
      if (res.cuponCodigo) {
        const cup = state.cupones.find((c) => c.codigo === res.cuponCodigo);
        if (cup && cup.usosActuales > 0) cup.usosActuales -= 1;
      }
      state.metricas.reservasAnuladas += 1;

      pushNotification(
        state,
        'cancelacion_prestador',
        'cliente',
        `El prestador canceló tu reserva (${res.codigo})`,
        `Tienes derecho a la devolución del 100% ($${base.toLocaleString('es-CL')})${Number(res.recargoPasarela) > 0 ? ', incluida la comisión de la pasarela de pago' : ''}. El prestador debe transferir en máx. 3 días hábiles con comprobante.`
      );
      pushAudit(
        state,
        'Emprendedor (PYME)',
        'Reserva confirmada cancelada por el prestador (devolución 100%)',
        `${res.codigo} · Devolución íntegra $${base.toLocaleString('es-CL')}.`
      );
      saveState(state);
      return { reserva: res, refund: res.refund };
    },

    // El prestador registra que ejecutó el reembolso (adjunta comprobante/nota).
    async markRefundProcessed(reservaId, nota = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (!res.refund || res.refund.estado !== 'pendiente') {
        throw new Error('Esta reserva no tiene un reembolso pendiente.');
      }
      res.refund.estado = 'procesado';
      res.refund.procesadoEn = new Date().toISOString();
      res.refund.comprobante = String(nota || 'Transferencia de reembolso realizada').trim();
      pushNotification(
        state,
        'reembolso_procesado',
        'cliente',
        `Reembolso realizado (${res.codigo})`,
        `El prestador transfirió tu devolución de $${Number(res.refund.monto).toLocaleString('es-CL')}.`
      );
      pushAudit(
        state,
        'Emprendedor (PYME)',
        'Reembolso ejecutado',
        `${res.codigo} · $${Number(res.refund.monto).toLocaleString('es-CL')} · ${res.refund.comprobante}.`
      );
      saveState(state);
      return res;
    },

    // El VIAJERO solicita reprogramar (alternativa a cancelar; T&C): propone una nueva fecha
    // de inicio y el prestador la acepta o rechaza. No hay reembolso: solo se mueve la fecha.
    async requestReschedule(reservaId, nuevaFechaInicio, motivo = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (res.estado !== 'Pendiente' && res.estado !== 'Reservado') {
        throw new Error('Solo puedes reprogramar una reserva pendiente o confirmada.');
      }
      if (!nuevaFechaInicio || !/^\d{4}-\d{2}-\d{2}$/.test(nuevaFechaInicio)) {
        throw new Error('Indica una fecha válida (AAAA-MM-DD).');
      }
      const hoy = isoDateOffset(0);
      if (nuevaFechaInicio < hoy) throw new Error('La nueva fecha no puede ser anterior a hoy.');
      if (nuevaFechaInicio === res.fechaInicio) throw new Error('La nueva fecha es la misma que la actual.');
      res.reprogramacion = {
        estado: 'solicitada',
        fechaActualInicio: res.fechaInicio,
        fechaActualFin: res.fechaFin,
        fechaPropuesta: nuevaFechaInicio,
        motivo: String(motivo || '').trim(),
        solicitadaEn: new Date().toISOString(),
        resueltaEn: null,
        motivoRechazo: ''
      };
      pushNotification(
        state,
        'reprogramacion_solicitada',
        'emprendedor',
        `Solicitud de reprogramación (${res.codigo})`,
        `${res.clienteNombre} propone mover su reserva al ${nuevaFechaInicio}. Revísala y acéptala o recházala desde tus reservas.`
      );
      pushAudit(
        state,
        `Viajero (${res.clienteNombre})`,
        'Reprogramación solicitada',
        `${res.codigo} · ${res.fechaInicio} → ${nuevaFechaInicio}.`
      );
      saveState(state);
      return res;
    },

    // El PRESTADOR acepta (mueve fechas + disponibilidad) o rechaza la reprogramación.
    async resolveReschedule(reservaId, accept, motivoRechazo = '') {
      const state = loadState();
      const res = state.reservas.find((r) => r.id === reservaId);
      if (!res) throw new Error('Reserva no encontrada.');
      if (!res.reprogramacion || res.reprogramacion.estado !== 'solicitada') {
        throw new Error('Esta reserva no tiene una reprogramación pendiente.');
      }
      if (res.estado !== 'Pendiente' && res.estado !== 'Reservado') {
        throw new Error('La reserva ya no está vigente: no se puede mover.');
      }

      if (!accept) {
        res.reprogramacion.estado = 'rechazada';
        res.reprogramacion.resueltaEn = new Date().toISOString();
        res.reprogramacion.motivoRechazo = String(motivoRechazo || '').trim();
        pushNotification(
          state,
          'reprogramacion_rechazada',
          'cliente',
          `Reprogramación no aceptada (${res.codigo})`,
          `El prestador no pudo mover tu reserva al ${res.reprogramacion.fechaPropuesta}. Mantienes la fecha original (${res.fechaInicio}).${res.reprogramacion.motivoRechazo ? ' Motivo: ' + res.reprogramacion.motivoRechazo : ''}`
        );
        pushAudit(state, 'Emprendedor (PYME)', 'Reprogramación rechazada', `${res.codigo} · ${res.reprogramacion.motivoRechazo || 'Sin detalle'}.`);
        saveState(state);
        return res;
      }

      // Aceptar: recalcular fechas y disponibilidad respetando la estructura de la reserva.
      const nuevaInicio = res.reprogramacion.fechaPropuesta;
      if (nuevaInicio < isoDateOffset(0)) throw new Error('La fecha propuesta ya pasó. Pide al viajero una nueva.');
      const hasAloj = (res.items || []).some((i) => i.tipo === 'alojamiento') || res.modalidad === 'alojamiento';
      const noches = Math.max(1, Number(res.noches) || 1);
      const nuevaFin = hasAloj ? isoDateOffset(noches, nuevaInicio) : nuevaInicio;

      const ficha = (state.fichas || []).find((f) => f.id === res.fichaId) || {};
      const disp = state.disponibilidad[res.fichaId] || {};

      // Liberamos primero la ocupación actual de ESTA reserva para no chocar consigo misma,
      // guardando una copia por si hay que revertir ante un conflicto.
      const ownKeys = Object.keys(disp).filter((k) => disp[k] && disp[k].reservaId === res.id);
      const ownBackup = {};
      ownKeys.forEach((k) => { ownBackup[k] = disp[k]; delete disp[k]; });

      try {
        exigirCupos(state, ficha, res.items || [], nuevaInicio, nuevaFin, res.id);
      } catch (err) {
        // Revertir la liberación y abortar sin cambios.
        Object.keys(ownBackup).forEach((k) => { disp[k] = ownBackup[k]; });
        throw new Error(`No se puede mover la reserva. ${err.message} Pide al viajero otra fecha o recházala.`);
      }
      const nuevasEntradas = [];
      (res.items || []).forEach((it) => {
        const itSlot = it.tipo === 'experiencia' && it.bloqueHorario && it.bloqueHorario !== 'Día completo' ? it.bloqueHorario : null;
        const itDias = it.tipo === 'alojamiento' ? datesBetween(nuevaInicio, nuevaFin) : [nuevaInicio];
        itDias.forEach((d) => nuevasEntradas.push({ key: makeAvailabilityKey(d, itSlot, it.unidadId || null), unitId: it.unidadId || null }));
      });

      const estadoDisp = res.estado === 'Reservado' ? 'ocupado' : 'pendiente';
      nuevasEntradas.forEach((ne) => {
        disp[ne.key] = { estado: estadoDisp, reservaId: res.id, unitId: ne.unitId };
      });
      state.disponibilidad[res.fichaId] = disp;

      const anteriorInicio = res.fechaInicio;
      res.fechaInicio = nuevaInicio;
      res.fechaFin = nuevaFin;
      res.reprogramacion.estado = 'aceptada';
      res.reprogramacion.resueltaEn = new Date().toISOString();

      pushNotification(
        state,
        'reprogramacion_aceptada',
        'cliente',
        `Reprogramación confirmada (${res.codigo})`,
        `Tu reserva se movió al ${nuevaInicio}${hasAloj && nuevaFin !== nuevaInicio ? ' – ' + nuevaFin : ''}. ¡Te esperamos!`
      );
      pushAudit(state, 'Emprendedor (PYME)', 'Reprogramación aceptada', `${res.codigo} · ${anteriorInicio} → ${nuevaInicio}.`);
      saveState(state);
      return res;
    },

    async completeTodaysCheckouts(empId) {
      const state = loadState();
      const todayIso = isoDateOffset(0);
      const completedIds = [];
      state.reservas.forEach((r) => {
        if (r.emprendedorId === empId && r.estado === 'Reservado' && r.fechaFin === todayIso) {
          r.estado = 'Completada';
          r.completedAt = new Date().toISOString();
          completedIds.push(r.id);
        }
      });
      if (completedIds.length > 0) saveState(state);
      return { count: completedIds.length, completedIds };
    },

    /* ---------- Planes Configurables, Suscripciones y Video Mensual (S1) ---------- */
    async getPlans() {
      return loadState().planes;
    },

    async savePlan(planData) {
      const state = loadState();
      const periodo = planData.periodo === 'anual' ? 'anual' : 'mensual';
      const periodoDias = periodo === 'anual' ? 365 : 30;
      if (planData.id) {
        const idx = state.planes.findIndex((p) => p.id === planData.id);
        if (idx !== -1) {
          const prev = state.planes[idx];
          state.planes[idx] = {
            ...prev,
            nombre: (planData.nombre || prev.nombre).trim(),
            precioMensual: Math.max(0, Number(planData.precioMensual) || 0),
            periodo,
            periodoDias,
            maxFichas: Math.max(1, Number(planData.maxFichas) || prev.maxFichas || 1),
            maxUnidades: Math.max(1, Number(planData.maxUnidades) || prev.maxUnidades || 3),
            maxFotos: Math.max(1, Number(planData.maxFotos) || prev.maxFotos || 8),
            maxVideos: Math.max(0, Number(planData.maxVideos != null ? planData.maxVideos : prev.maxVideos || 0)),
            permiteIcal: planData.permiteIcal != null ? Boolean(planData.permiteIcal) : Boolean(prev.permiteIcal),
            permiteGoogleCalendar:
              planData.permiteGoogleCalendar != null
                ? Boolean(planData.permiteGoogleCalendar)
                : Boolean(prev.permiteGoogleCalendar != null ? prev.permiteGoogleCalendar : prev.permiteIcal),
            esCotizable: planData.esCotizable != null ? Boolean(planData.esCotizable) : Boolean(prev.esCotizable),
            precioTexto: planData.esCotizable
              ? (planData.precioTexto || prev.precioTexto || 'Conversemos')
              : `$${Math.max(0, Number(planData.precioMensual) || 0).toLocaleString('es-CL')} MENSUAL`,
            tagline: (planData.tagline != null ? planData.tagline : prev.tagline || '').trim(),
            permiteCupones: planData.permiteCupones != null ? Boolean(planData.permiteCupones) : Boolean(prev.permiteCupones),
            permiteAnaliticaCtr:
              planData.permiteAnaliticaCtr != null ? Boolean(planData.permiteAnaliticaCtr) : Boolean(prev.permiteAnaliticaCtr),
            incluyeContenidoMensual:
              planData.incluyeContenidoMensual != null
                ? Boolean(planData.incluyeContenidoMensual)
                : Boolean(prev.incluyeContenidoMensual),
            beneficios: (planData.beneficios != null ? planData.beneficios : prev.beneficios || '').trim()
          };
          pushAudit(
            state,
            'Admin BioTour (Catalina Carrasco)',
            `Plan ${state.planes[idx].nombre} actualizado`,
            `Costo $${state.planes[idx].precioMensual.toLocaleString('es-CL')}/mes · Unidades: ${state.planes[idx].maxUnidades} · Fotos: ${state.planes[idx].maxFotos}.`
          );
          saveState(state);
          return state.planes[idx];
        }
      }
      const created = {
        id: generateId('plan'),
        nombre: planData.nombre.trim(),
        precioMensual: Math.max(0, Number(planData.precioMensual) || 0),
        periodo,
        periodoDias,
        maxFichas: Math.max(1, Number(planData.maxFichas) || 1),
        maxUnidades: Math.max(1, Number(planData.maxUnidades) || 10),
        maxFotos: Math.max(1, Number(planData.maxFotos) || 15),
        maxVideos: Math.max(0, Number(planData.maxVideos) || 1),
        permiteIcal: Boolean(planData.permiteIcal),
        permiteCupones: Boolean(planData.permiteCupones),
        permiteAnaliticaCtr: Boolean(planData.permiteAnaliticaCtr),
        incluyeContenidoMensual: Boolean(planData.incluyeContenidoMensual),
        beneficios: (planData.beneficios || '').trim() || 'Beneficios del plan BioTour',
        activo: true
      };
      state.planes.push(created);
      saveState(state);
      return created;
    },

    async getSubscriptions() {
      const state = loadState();
      // Procesa suspensiones automáticas por impago (gracia vencida) antes de leer.
      if (applyNonPaymentSuspensions(state)) saveState(state);
      return state.suscripciones.map((s) => ({
        ...s,
        estadoCalculado: computeSubscriptionStatus(s),
        lifecycle: getSubscriptionLifecycle(s)
      }));
    },

    getSubscriptionLifecycle(sub) {
      return getSubscriptionLifecycle(sub);
    },

    async submitSubscriptionVoucher(subId, planId, file) {
      if (!file) throw new Error('Debes adjuntar el comprobante de transferencia.');
      const allowed = file.type.startsWith('image/') || file.type === 'application/pdf';
      if (!allowed) throw new Error('El comprobante debe ser imagen o PDF.');
      if (file.size > MAX_VOUCHER_BYTES) throw new Error('El comprobante supera el límite de 5 MB.');

      const blobKey = generateId('blob-sub');
      await saveBlobToIDB(blobKey, file, { name: file.name, type: file.type });

      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      if (planId) sub.planId = planId;
      sub.estado = 'Pendiente de pago';
      sub.motivoRechazo = '';
      sub.voucher = {
        fileName: file.name,
        mimeType: file.type,
        blobKey,
        uploadedAt: new Date().toISOString()
      };
      pushAudit(state, 'Emprendedor (Suscripción)', 'Comprobante enviado', `Archivo "${file.name}" pendiente.`);
      saveState(state);
      return sub;
    },

    async approveSubscription(subId) {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      const plan = state.planes.find((p) => p.id === sub.planId);
      const isAnual = plan && (plan.periodo === 'anual' || plan.periodoDias === 365);
      const diasExtension = isAnual ? 365 : 30;
      const today = isoDateOffset(0);
      const baseDate = sub.fechaVencimiento && sub.fechaVencimiento > today ? sub.fechaVencimiento : today;
      const veniaSuspendidaPorPago = sub.estado === 'Suspendida por pago';
      const veniaFinalizada = sub.estado === 'Finalizada';
      sub.estado = 'Activa';
      sub.fechaInicio = today;
      sub.fechaVencimiento = isoDateOffset(diasExtension, baseDate);
      sub.motivoRechazo = '';
      // Pagar reactiva la renovación automática y limpia la baja voluntaria previa.
      sub.autoRenovacion = true;
      delete sub.terminacionVoluntaria;
      delete sub.fechaFinalizacion;
      // Reactiva las publicaciones que la suspensión/finalización desactivó
      // (salvo que el prestador esté suspendido por calidad).
      if (veniaSuspendidaPorPago || veniaFinalizada) {
        delete sub.fechaSuspensionPago;
        const emp = (state.emprendedores || []).find((e) => e.id === sub.emprendedorId);
        const bloqueadoPorCalidad = emp && emp.estadoPermanencia === 'suspendido';
        (state.fichas || []).forEach((f) => {
          if (f.emprendedorId === sub.emprendedorId && (f.publicadaAntesSuspPago || veniaFinalizada)) {
            if (!bloqueadoPorCalidad) f.publicada = true;
            delete f.publicadaAntesSuspPago;
          }
        });
      }
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Suscripción aprobada',
        `Plan ${plan ? plan.nombre : sub.planId} extendido +${diasExtension} días.`
      );
      saveState(state);
      return sub;
    },

    async rejectSubscription(subId, motivo) {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      sub.estado = 'Rechazada';
      sub.motivoRechazo = (motivo || '').trim() || 'Comprobante ilegible o monto no coincide.';
      saveState(state);
      return sub;
    },

    // Reembolso aplicable al dar de baja (solo períodos futuros no iniciados; T&C §6/§26).
    computeSubscriptionRefund(subId) {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId) || state.suscripciones.find((s) => s.emprendedorId === subId);
      if (!sub) return { periodosFuturos: 0, montoPorPeriodo: 0, monto: 0, diasHabiles: (REFUND_SLAS && REFUND_SLAS.devolucionSuscripcionDiasHabiles) || 5 };
      return computeSubscriptionRefund(state, sub);
    },

    // Activa/desactiva la renovación automática (T&C §5.4).
    async setAutoRenewal(subId, enabled) {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      sub.autoRenovacion = Boolean(enabled);
      if (enabled) { delete sub.terminacionVoluntaria; }
      pushAudit(
        state,
        'Emprendedor (Suscripción)',
        enabled ? 'Renovación automática activada' : 'Renovación automática desactivada',
        `Suscripción ${sub.id}.`
      );
      saveState(state);
      return sub;
    },

    // Baja voluntaria (T&C §26): mantiene los beneficios hasta el fin del período,
    // desactiva la renovación y reembolsa solo los períodos futuros pagados y no iniciados.
    async cancelSubscriptionRenewal(subId, motivo = '') {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      if (sub.estado === 'Finalizada') throw new Error('La suscripción ya está finalizada.');
      sub.autoRenovacion = false;
      sub.terminacionVoluntaria = {
        fecha: new Date().toISOString(),
        motivo: String(motivo || '').trim()
      };
      const refund = computeSubscriptionRefund(state, sub);
      sub.reembolsoBaja = {
        periodosFuturos: refund.periodosFuturos,
        monto: refund.monto,
        estado: refund.monto > 0 ? 'pendiente' : 'sin_devolucion'
      };
      pushNotification(
        state,
        'baja_suscripcion',
        'admin',
        `Baja voluntaria de suscripción`,
        `Un prestador desactivó su renovación. Mantiene beneficios hasta ${sub.fechaVencimiento}.${refund.monto > 0 ? ` Reembolso de ${refund.periodosFuturos} período(s) futuro(s): $${refund.monto.toLocaleString('es-CL')} en máx. ${refund.diasHabiles} días hábiles.` : ' Sin períodos futuros por reembolsar.'}`
      );
      pushAudit(
        state,
        'Emprendedor (Suscripción)',
        'Baja voluntaria (renovación desactivada)',
        `Suscripción ${sub.id} · Beneficios hasta ${sub.fechaVencimiento} · Reembolso futuros: $${refund.monto.toLocaleString('es-CL')}.`
      );
      saveState(state);
      return { sub, refund };
    },

    // Admin/BioTour registra que ejecutó el reembolso de la baja de suscripción (T&C §6/§26).
    async markSubscriptionRefundProcessed(subId, nota = '') {
      const state = loadState();
      const sub = state.suscripciones.find((s) => s.id === subId);
      if (!sub) throw new Error('Suscripción no encontrada.');
      if (!sub.reembolsoBaja || sub.reembolsoBaja.estado !== 'pendiente') {
        throw new Error('Esta suscripción no tiene un reembolso de baja pendiente.');
      }
      sub.reembolsoBaja.estado = 'procesado';
      sub.reembolsoBaja.procesadoEn = new Date().toISOString();
      sub.reembolsoBaja.comprobante = String(nota || 'Transferencia de reembolso realizada').trim();
      pushNotification(
        state,
        'reembolso_suscripcion',
        'emprendedor',
        'Reembolso de suscripción realizado',
        `BioTour transfirió la devolución de los períodos futuros no iniciados ($${Number(sub.reembolsoBaja.monto).toLocaleString('es-CL')}).`
      );
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Reembolso de suscripción ejecutado',
        `Suscripción ${sub.id} · $${Number(sub.reembolsoBaja.monto).toLocaleString('es-CL')} · ${sub.reembolsoBaja.comprobante}.`
      );
      saveState(state);
      return sub;
    },

    async getContentDeliverables(empId = null) {
      const list = loadState().solicitudesContenidoMensual || [];
      return empId ? list.filter((x) => x.emprendedorId === empId) : list;
    },

    async addContentDeliverable(empId, payload) {
      const state = loadState();
      if (!Array.isArray(state.solicitudesContenidoMensual)) state.solicitudesContenidoMensual = [];
      const item = {
        id: generateId('cnt'),
        emprendedorId: empId,
        mes: String(payload.mes || 'Próximo mes').trim(),
        formato: String(payload.formato || 'Reel y fotografía promocional').trim(),
        estado: payload.estado || 'Programado',
        nota: String(payload.nota || '').trim(),
        updatedAt: new Date().toISOString()
      };
      state.solicitudesContenidoMensual.unshift(item);
      pushAudit(state, 'Plan Impulso / A tu Medida', 'Entregable de contenido registrado', `${item.formato} (${item.mes}).`);
      saveState(state);
      return item;
    },

    async updateContentDeliverableStatus(id, estado) {
      const state = loadState();
      const item = (state.solicitudesContenidoMensual || []).find((x) => x.id === id);
      if (!item) throw new Error('Entregable no encontrado.');
      item.estado = estado;
      item.updatedAt = new Date().toISOString();
      saveState(state);
      return item;
    },

    /* ---------- Analítica CTR % (S7) ---------- */
    async trackFichaView(fichaId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) return;
      if (!ficha.metricasCtr) ficha.metricasCtr = { vistasFicha: 0, clicsUnidad: 0 };
      ficha.metricasCtr.vistasFicha += 1;
      saveState(state);
    },

    async trackUnitClick(fichaId) {
      const state = loadState();
      const ficha = state.fichas.find((f) => f.id === fichaId);
      if (!ficha) return;
      if (!ficha.metricasCtr) ficha.metricasCtr = { vistasFicha: 0, clicsUnidad: 0 };
      ficha.metricasCtr.clicsUnidad += 1;
      saveState(state);
    },

    async getConversionMetrics(empId = null) {
      const state = loadState();
      const fichas = empId ? state.fichas.filter((f) => f.emprendedorId === empId) : state.fichas;
      return fichas.map((f) => {
        const vistas = (f.metricasCtr && Number(f.metricasCtr.vistasFicha)) || 0;
        const clics = (f.metricasCtr && Number(f.metricasCtr.clicsUnidad)) || 0;
        const reservasConf = state.reservas.filter(
          (r) => r.fichaId === f.id && (r.estado === 'Reservado' || r.estado === 'Completada')
        ).length;
        const ctrClicReserva = clics > 0 ? Number(((reservasConf / clics) * 100).toFixed(1)) : 0;
        const ctrVistaClic = vistas > 0 ? Number(((clics / vistas) * 100).toFixed(1)) : 0;
        return {
          fichaId: f.id,
          emprendedorId: f.emprendedorId,
          titulo: f.titulo,
          vistasFicha: vistas,
          clicsUnidad: clics,
          reservasConfirmadas: reservasConf,
          ctrClicReserva,
          ctrVistaClic
        };
      });
    },

    /* ---------- Reseñas Verificadas, Moderación Obligatoria, Permanencia < 3.0 y Lista Negra (S3, S4, S7) ---------- */
    async getReviews(filters = {}) {
      const state = loadState();
      let list = [...(state.resenas || [])];
      if (filters.fichaId) list = list.filter((r) => r.fichaId === filters.fichaId);
      if (filters.onlyPublic) {
        list = list.filter((r) => r.visiblePublica !== false && r.estadoModeracion !== 'pendiente' && r.estadoModeracion !== 'rechazada');
      }
      if (filters.onlyPending) {
        list = list.filter((r) => r.estadoModeracion === 'pendiente' || (!r.revisadaAdmin && r.visiblePublica === false));
      }
      return list;
    },

    async getPermanenceAlerts() {
      return computePermanenceAlerts(loadState());
    },

    async getSustainedOneStarAlerts() {
      return computePermanenceAlerts(loadState());
    },

    async getPermanenceSummary(fichaId) {
      return computePermanenceStatus(loadState(), fichaId);
    },

    async getAllPermanenceStatuses() {
      const state = loadState();
      return (state.fichas || []).map((f) => computePermanenceStatus(state, f)).filter(Boolean);
    },

    async getBlacklist() {
      return loadState().listaNegraUsuarios || [];
    },

    async createReview(payload) {
      const state = loadState();
      const email = String(payload.clienteEmail || '').trim().toLowerCase();
      if (isEmailBlacklisted(state, email)) {
        throw new Error('Tu cuenta está bloqueada en Lista Negra y no puede enviar calificaciones.');
      }
      const ficha = state.fichas.find((f) => f.id === payload.fichaId);
      if (!ficha) throw new Error('Emprendimiento no encontrado.');
      const calificacion = Math.max(1, Math.min(5, Math.round(Number(payload.calificacion) || 0)));
      if (!calificacion || calificacion < 1 || calificacion > 5) {
        throw new Error('Selecciona una calificación general de 1 a 5 estrellas.');
      }
      const comentario = String(payload.comentario || '').trim();

      // Solo viajeros con reserva efectivamente FINALIZADA (Completada), dentro de la
      // ventana de 30 días corridos tras la finalización del servicio (T&C §23.1 / §15.4).
      const ventanaDias = (REFUND_SLAS && REFUND_SLAS.ventanaEvaluacionDias) || 30;
      const verifiedRes = state.reservas.find(
        (r) =>
          r.fichaId === ficha.id &&
          r.estado === 'Completada' &&
          ((payload.reservaCodigo && r.codigo === payload.reservaCodigo) ||
            (email && (r.clienteEmail || '').toLowerCase() === email))
      );
      if (!verifiedRes) {
        throw new Error('Solo puedes evaluar una reserva ya finalizada (Completada) en BioTour.');
      }
      const finIso = verifiedRes.fechaFin || verifiedRes.fechaInicio;
      const diasDesdeFin = daysBetween(finIso, isoDateOffset(0));
      if (diasDesdeFin > ventanaDias) {
        throw new Error(`El plazo de ${ventanaDias} días corridos para evaluar esta reserva ya venció.`);
      }
      const alreadyRated = (state.resenas || []).some((r) => r.reservaId === verifiedRes.id);
      if (alreadyRated) {
        throw new Error('Esta reserva ya cuenta con una evaluación registrada (máximo 1 evaluación por reserva).');
      }

      // Criterios específicos opcionales (no modifican la calificación general)
      const rawCrit = payload.criteriosEspecificos || {};
      const criteriosEspecificos = {};
      CRITERIOS_ESPECIFICOS.forEach((c) => {
        const val = Number(rawCrit[c.key]);
        if (val >= 1 && val <= 5) {
          criteriosEspecificos[c.key] = Math.round(val);
        }
      });

      // S4: TODAS las evaluaciones pasan obligatoriamente por el filtro de moderación de BioTour antes de publicarse
      const rev = {
        id: generateId('rev'),
        fichaId: ficha.id,
        emprendedorId: ficha.emprendedorId,
        reservaId: verifiedRes.id,
        reservaCodigo: verifiedRes.codigo,
        clienteNombre: String(payload.clienteNombre || verifiedRes.clienteNombre).trim(),
        clienteEmail: email || verifiedRes.clienteEmail,
        calificacion,
        criteriosEspecificos,
        comentario,
        verificada: true,
        estadoModeracion: 'pendiente',
        visiblePublica: false,
        revisadaAdmin: false,
        respuestaEmprendedor: null,
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(state.resenas)) state.resenas = [];
      state.resenas.unshift(rev);

      pushNotification(
        state,
        'resena_pendiente_moderacion',
        'admin',
        `Nueva evaluación pendiente de moderación (${calificacion}★) — ${ficha.titulo}`,
        `${rev.clienteNombre} (${rev.reservaCodigo}) calificó con ${calificacion}★. Pendiente de aprobación por BioTour antes de publicarse.`
      );

      // S3: Evaluar permanencia por calidad (< 3,0 con >= 5 evaluaciones verificadas)
      const perm = computePermanenceStatus(state, ficha);
      if (perm && perm.requiereSuspension && !perm.suspendido) {
        pushNotification(
          state,
          'alerta_permanencia',
          'admin',
          `Alerta de permanencia (< 3,0 ★): ${ficha.titulo}`,
          `Promedio real ${perm.promedioRealTexto} ★ con ${perm.totalVerificadas} evaluaciones verificadas. Corresponde suspensión inmediata según estándares BioTour.`
        );
      }

      pushAudit(
        state,
        `Viajero (${rev.clienteNombre})`,
        `Evaluación verificada enviada a moderación (${calificacion}★)`,
        `${ficha.titulo} · Reserva ${rev.reservaCodigo} · Estado: Pendiente de revisión BioTour.`
      );
      saveState(state);
      return rev;
    },

    async approveReview(reviewId) {
      const state = loadState();
      const rev = (state.resenas || []).find((r) => r.id === reviewId);
      if (!rev) throw new Error('Reseña no encontrada.');
      rev.estadoModeracion = 'aprobada';
      rev.visiblePublica = true;
      rev.revisadaAdmin = true;
      const ficha = state.fichas.find((f) => f.id === rev.fichaId);
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Evaluación aprobada y publicada',
        `${ficha ? ficha.titulo : rev.fichaId} · ${rev.clienteNombre} (${rev.calificacion}★).`
      );
      saveState(state);
      return rev;
    },

    async rejectReview(reviewId, motivo = 'Incumple normas de convivencia o contenido no permitido') {
      const state = loadState();
      const rev = (state.resenas || []).find((r) => r.id === reviewId);
      if (!rev) throw new Error('Reseña no encontrada.');
      rev.estadoModeracion = 'rechazada';
      rev.visiblePublica = false;
      rev.revisadaAdmin = true;
      rev.motivoRechazo = String(motivo || '').trim();
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Evaluación rechazada en moderación',
        `${rev.clienteNombre} (${rev.reservaCodigo}) · Motivo: ${rev.motivoRechazo}.`
      );
      saveState(state);
      return rev;
    },

    async replyToReview(reviewId, respuestaTexto) {
      const state = loadState();
      const rev = (state.resenas || []).find((r) => r.id === reviewId);
      if (!rev) throw new Error('Reseña no encontrada.');
      const texto = String(respuestaTexto || '').trim();
      if (!texto) throw new Error('Escribe una respuesta respetuosa para publicar.');
      rev.respuestaEmprendedor = {
        texto,
        fecha: new Date().toISOString()
      };
      const ficha = state.fichas.find((f) => f.id === rev.fichaId);
      pushAudit(
        state,
        `Emprendedor (${ficha ? ficha.titulo : rev.fichaId})`,
        'Respuesta pública a evaluación',
        `Respondió a ${rev.clienteNombre} (${rev.reservaCodigo}).`
      );
      saveState(state);
      return rev;
    },

    async suspendEntrepreneurForQuality(empId, motivo = 'Promedio real inferior a 3,0 estrellas con al menos 5 evaluaciones verificadas') {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      emp.estadoPermanencia = 'suspendido';
      emp.fechaSuspension = new Date().toISOString();
      emp.motivoSuspension = String(motivo || '').trim();
      // Desactivar publicaciones en catálogo público manteniendo reservas confirmadas
      (state.fichas || []).forEach((f) => {
        if (f.emprendedorId === empId) f.publicada = false;
      });
      pushNotification(
        state,
        'suspension_calidad',
        'emprendedor',
        `Suspensión por estándares de calidad — ${emp.nombreComercial}`,
        `Tu publicación fue desactivada por promedio inferior a 3,0 ★ con 5+ evaluaciones verificadas. Las reservas ya confirmadas siguen vigentes. Podrás solicitar reincorporación tras 30 días corridos acreditando mejoras.`
      );
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Prestador suspendido por estándar de permanencia (< 3,0 ★)',
        `${emp.nombreComercial} · Publicación desactivada; reservas confirmadas vigentes.`
      );
      saveState(state);
      return emp;
    },

    async requestReinstatement(empId, detalleMejoras) {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      const detalle = String(detalleMejoras || '').trim();
      if (!detalle) throw new Error('Describe las mejoras implementadas para solicitar reincorporación.');
      emp.reincorporacion = {
        estado: 'en_evaluacion',
        fechaSolicitud: new Date().toISOString(),
        detalleMejoras: detalle,
        resolucionNota: ''
      };
      pushNotification(
        state,
        'solicitud_reincorporacion',
        'admin',
        `Solicitud de reincorporación: ${emp.nombreComercial}`,
        `El prestador acreditó mejoras para evaluación BioTour (plazo máximo de respuesta: 10 días hábiles).`
      );
      pushAudit(
        state,
        `Emprendedor (${emp.nombreComercial})`,
        'Solicitud de reincorporación enviada',
        detalle.slice(0, 120)
      );
      saveState(state);
      return emp.reincorporacion;
    },

    async resolveReinstatement(empId, aprobar, comentario = '') {
      const state = loadState();
      const emp = state.emprendedores.find((e) => e.id === empId);
      if (!emp) throw new Error('Emprendedor no encontrado.');
      if (!emp.reincorporacion) {
        emp.reincorporacion = { estado: 'en_evaluacion', fechaSolicitud: new Date().toISOString(), detalleMejoras: '' };
      }
      if (aprobar) {
        emp.estadoPermanencia = 'seguimiento_90d';
        emp.seguimientoHasta = isoDateOffset(90);
        emp.reincorporacion.estado = 'aprobada';
        emp.reincorporacion.resolucionNota = String(comentario || 'Aprobada con período de seguimiento de 90 días corridos.').trim();
        (state.fichas || []).forEach((f) => {
          if (f.emprendedorId === empId) f.publicada = true;
        });
        pushNotification(
          state,
          'reincorporacion_aprobada',
          'emprendedor',
          `Reincorporación aprobada — ${emp.nombreComercial}`,
          `Tu publicación vuelve a estar activa bajo seguimiento de 90 días corridos (hasta ${emp.seguimientoHasta}).`
        );
      } else {
        emp.reincorporacion.estado = 'rechazada';
        emp.reincorporacion.resolucionNota = String(comentario || 'Aún no acredita mejoras suficientes.').trim();
        pushNotification(
          state,
          'reincorporacion_rechazada',
          'emprendedor',
          `Reincorporación no aprobada — ${emp.nombreComercial}`,
          emp.reincorporacion.resolucionNota
        );
      }
      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        aprobar ? 'Reincorporación aprobada (seguimiento 90 días)' : 'Reincorporación rechazada',
        `${emp.nombreComercial} · ${emp.reincorporacion.resolucionNota}`
      );
      saveState(state);
      return emp;
    },

    async toggleReviewVisibility(reviewId) {
      const state = loadState();
      const rev = (state.resenas || []).find((r) => r.id === reviewId);
      if (!rev) throw new Error('Reseña no encontrada.');
      rev.visiblePublica = !rev.visiblePublica;
      rev.estadoModeracion = rev.visiblePublica ? 'aprobada' : 'oculta';
      rev.revisadaAdmin = true;
      saveState(state);
      return rev;
    },

    async deleteAndBlacklistReviewer(reviewId, motivo = 'Calificación abusiva / comportamiento fraudulento') {
      const state = loadState();
      const rev = (state.resenas || []).find((r) => r.id === reviewId);
      if (!rev) throw new Error('Reseña no encontrada.');
      const email = String(rev.clienteEmail || rev.clienteNombre || 'usuario').trim().toLowerCase();
      const hash = sha256Hex(email);
      const removedReviews = (state.resenas || []).filter(
        (r) => r.id === reviewId || (r.clienteEmail && r.clienteEmail.toLowerCase() === email)
      );
      state.resenas = (state.resenas || []).filter(
        (r) => r.id !== reviewId && !(r.clienteEmail && r.clienteEmail.toLowerCase() === email)
      );

      if (!Array.isArray(state.listaNegraUsuarios)) state.listaNegraUsuarios = [];
      let entry = state.listaNegraUsuarios.find((b) => b.emailHash === hash && b.activo !== false);
      if (!entry) {
        entry = {
          id: generateId('bl'),
          emailHash: hash,
          emailEnmascarado: maskEmail(email),
          nombre: rev.clienteNombre,
          motivo: String(motivo || 'Uso abusivo').trim(),
          fechaBloqueo: new Date().toISOString(),
          activo: true,
          snapshotReviews: removedReviews.map(({ clienteEmail: _omitEmail, ...safeRev }) => ({
            ...safeRev,
            clienteEmailEnmascarado: maskEmail(_omitEmail || '')
          }))
        };
        state.listaNegraUsuarios.unshift(entry);
      }

      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Calificador eliminado y agregado a Lista Negra',
        `${rev.clienteNombre} (${entry.emailEnmascarado}) · Hash SHA-256: ${hash.slice(0, 16)}...`
      );
      saveState(state);
      return entry;
    },

    async undoBlacklistUser(blacklistId) {
      const state = loadState();
      const idx = (state.listaNegraUsuarios || []).findIndex((b) => b.id === blacklistId);
      if (idx === -1) throw new Error('Registro en Lista Negra no encontrado.');
      const entry = state.listaNegraUsuarios[idx];
      state.listaNegraUsuarios.splice(idx, 1);

      // Restaurar reseñas si fueron archivadas en el snapshot (en estado oculto para moderación segura)
      if (Array.isArray(entry.snapshotReviews) && entry.snapshotReviews.length > 0) {
        entry.snapshotReviews.forEach((sr) => {
          if (!state.resenas.some((r) => r.id === sr.id)) {
            state.resenas.push({ ...sr, visiblePublica: false, revisadaAdmin: true });
          }
        });
      }

      pushAudit(
        state,
        'Admin BioTour (Catalina Carrasco)',
        'Bloqueo en Lista Negra deshecho',
        `Se revirtió la restricción para ${entry.nombre || entry.emailEnmascarado}.`
      );
      saveState(state);
      return true;
    },

    /* ---------- Notificaciones y Visitas ---------- */
    async getNotifications() {
      return loadState().notificaciones || [];
    },

    async markNotificationRead(notifId) {
      const state = loadState();
      const n = (state.notificaciones || []).find((x) => x.id === notifId);
      if (n) n.leida = true;
      saveState(state);
      return n;
    },

    async recordVisit(kind = 'portal') {
      const state = loadState();
      if (kind === 'asistente') state.metricas.busquedasAsistente += 1;
      else state.metricas.visitasPortal += 1;
      saveState(state);
    },

    async resetDemoData() {
      await clearAllBlobs();
      if (global.localStorage) {
        global.localStorage.removeItem(STATE_KEY);
      }
      const fresh = buildSeedState();
      syncReservationLifecycle(fresh);
      saveState(fresh);
      if (compartidas()) await compartidas().reiniciar(conexionCompartida.leer());
      return fresh;
    }
  };

  global.BioTourStore = BioTourStore;
})(typeof window !== 'undefined' ? window : globalThis);
