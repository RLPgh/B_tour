/* BioTour — Calendario y fechas de reserva del viajero */
(function (global) {
  'use strict';

  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const DIAS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

  // Fechas en hora local (toISOString usa UTC y en Chile adelanta el día de noche).
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const desdeIso = (s) => new Date(`${s}T00:00:00`);
  const sumar = (s, n) => { const d = desdeIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const larga = (s) => desdeIso(s).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const corta = (s, o) => desdeIso(s).toLocaleDateString('es-CL', o).replace('.', '');

  /**
   * Dibuja el selector dentro de `host`.
   * rango: llegada y salida. vista: { mes: 'AAAA-MM', completo: bool } (se conserva entre renders).
   */
  function montar(host, opts) {
    if (!host) return;
    const { rango, inicio, fin, ocupada, onElegir, onEstado, vista } = opts;
    const hoy = iso(new Date());
    const eligiendoSalida = rango && inicio && !fin;

    // Primera noche ocupada después de la llegada: hasta ahí se puede salir.
    let tope = null;
    if (eligiendoSalida) {
      for (let i = 1; i <= 365; i++) {
        const f = sumar(inicio, i);
        if (ocupada(f)) { tope = f; break; }
      }
    }
    // Primer día libre DESPUÉS del tope (para sugerir dónde empezar una estadía más larga).
    let proximaLibre = null;
    if (tope) {
      for (let i = 1; i <= 365; i++) {
        const f = sumar(tope, i);
        if (!estaOcupadoAux(f)) { proximaLibre = f; break; }
      }
    }
    // Aux para calcular proximaLibre antes de definir estaOcupado (misma regla).
    function estaOcupadoAux(f) { return f >= hoy && ocupada(f); }
    // Un día está REALMENTE ocupado (sin cupo) → se pinta rojo y no se puede elegir como llegada/noche.
    const estaOcupado = (f) => f >= hoy && ocupada(f);
    // Día "solo salida": el primer día ocupado tras la llegada SÍ sirve como checkout
    // (no duermes esa noche), aunque esté ocupado como noche. Solo mientras eliges salida.
    const esSoloSalida = (f) => eligiendoSalida && !!tope && f === tope && f > inicio;
    // ¿Se puede clicar como llegada/salida válida? Pasado: no. Ocupado real: no, SALVO que sea "solo salida".
    const habilitada = (f) => {
      if (f < hoy) return false;
      if (esSoloSalida(f)) return true;        // checkout en día ocupado: permitido
      if (estaOcupado(f)) return false;
      if (eligiendoSalida && f > inicio) return !tope || f < tope; // intermedios: hasta antes del tope
      return true;
    };
    // Día posterior al tope mientras elijo salida: NO está ocupado, solo no sirve de salida para esta llegada.
    // Queda clicable para reiniciar como nueva llegada, pero sin pintarse rojo.
    const reinicia = (f) => eligiendoSalida && f > inicio && tope && f > tope && !estaOcupado(f);

    function calendario() {
      const mes = vista.mes || (inicio || hoy).slice(0, 7);
      const ref = desdeIso(`${mes}-01`);
      const vacias = (ref.getDay() + 6) % 7;
      const total = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
      let celdas = DIAS.map((d) => `<span class="rsv-cal-sem">${d}</span>`).join('') + '<span></span>'.repeat(vacias);
      for (let n = 1; n <= total; n++) {
        const f = `${mes}-${String(n).padStart(2, '0')}`;
        const ocupadoReal = estaOcupado(f);
        const soloSalida = esSoloSalida(f);
        const puedeReiniciar = reinicia(f);
        const clicable = habilitada(f) || puedeReiniciar;
        const clases = ['rsv-dia'];
        if (f === inicio) clases.push('extremo', rango && fin ? 'primero' : '');
        else if (rango && f === fin) clases.push('extremo', 'ultimo');
        else if (rango && inicio && fin && f > inicio && f < fin) clases.push('entre');
        // Ocupado como noche → rojo. Pero si es "solo salida", se marca aparte (clicable como checkout).
        if (ocupadoReal && !soloSalida) clases.push('ocupado');
        if (soloSalida) clases.push('solo-salida');
        if (f === hoy) clases.push('hoy');
        const etiqueta = soloSalida ? ', solo como día de salida' : (ocupadoReal ? ', no disponible' : '');
        celdas += `<button type="button" class="${clases.join(' ')}" data-fecha="${f}" ${clicable ? '' : 'disabled'}${puedeReiniciar ? ' data-reinicia="1"' : ''}${soloSalida ? ' data-solo-salida="1"' : ''}
          aria-pressed="${f === inicio || f === fin}" aria-label="${larga(f)}${etiqueta}"><span>${n}</span></button>`;
      }
      return `<div class="rsv-cal">
        <div class="rsv-cal-cab">
          <button type="button" data-mes="-1" ${mes <= hoy.slice(0, 7) ? 'disabled' : ''} aria-label="Mes anterior">‹</button>
          <strong aria-live="polite">${MESES[ref.getMonth()]} ${ref.getFullYear()}</strong>
          <button type="button" data-mes="1" aria-label="Mes siguiente">›</button>
        </div>
        <div class="rsv-cal-grid">${celdas}</div>
      </div>`;
    }

    function tira() {
      let html = '';
      for (let i = 0; i < 30; i++) {
        const f = sumar(hoy, i);
        const libre = !ocupada(f);
        html += `<button type="button" class="rsv-fecha ${f === inicio ? 'activa' : ''}" data-fecha="${f}" ${libre ? '' : 'disabled'}
          aria-pressed="${f === inicio}" aria-label="${larga(f)}${libre ? '' : ', no disponible'}">
          <small>${corta(f, { weekday: 'short' })}</small><b>${desdeIso(f).getDate()}</b><small>${corta(f, { month: 'short' })}</small></button>`;
      }
      return `<div class="rsv-tira">${html}</div>`;
    }

    const guia = rango
      ? (!inicio ? 'Marca el día de llegada.' : !fin ? 'Ahora marca el día de salida.' : `Del ${larga(inicio)} al ${larga(fin)}.`)
      : (!inicio ? 'Elige el día.' : larga(inicio).replace(/^./, (c) => c.toUpperCase()));
    host.innerHTML = `<p class="rsv-guia" aria-live="polite">${guia}</p>
      ${rango || vista.completo ? calendario() : tira()}
      ${rango ? '' : `<button type="button" class="rsv-enlace" data-ver>${vista.completo ? 'Ver próximas fechas' : 'Ver calendario completo'}</button>`}`;

    // Reporta el estado del tope para que app.js muestre el aviso explicativo al lado.
    if (typeof onEstado === 'function') {
      onEstado({
        eligiendoSalida: !!eligiendoSalida,
        inicio: inicio || null,
        // Hay "muro" solo si estoy eligiendo salida y el primer día ocupado es inmediato o cercano.
        tope: tope || null,
        proximaLibre: proximaLibre || null
      });
    }

    host.querySelectorAll('[data-fecha]').forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.getAttribute('data-fecha');
      if (!rango) return onElegir(f, '');
      // Día más allá del tope: no sirve de salida para esta llegada → empieza una nueva llegada.
      if (btn.getAttribute('data-reinicia') === '1') return onElegir(f, '');
      if (eligiendoSalida && f > inicio) return onElegir(inicio, f);
      onElegir(f, '');
    }));
    host.querySelectorAll('[data-mes]').forEach((btn) => btn.addEventListener('click', () => {
      const d = desdeIso(`${vista.mes || (inicio || hoy).slice(0, 7)}-01`);
      d.setMonth(d.getMonth() + Number(btn.getAttribute('data-mes')));
      vista.mes = iso(d).slice(0, 7);
      montar(host, opts);
    }));
    const ver = host.querySelector('[data-ver]');
    if (ver) ver.addEventListener('click', () => { vista.completo = !vista.completo; montar(host, opts); });
  }

  global.BioTourCalendario = { montar };
})(window);
