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
    const { rango, inicio, fin, ocupada, onElegir, vista } = opts;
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
    const habilitada = (f) => {
      if (f < hoy) return false;
      if (eligiendoSalida && f > inicio) return !tope || f <= tope;
      return !ocupada(f);
    };

    function calendario() {
      const mes = vista.mes || (inicio || hoy).slice(0, 7);
      const ref = desdeIso(`${mes}-01`);
      const vacias = (ref.getDay() + 6) % 7;
      const total = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
      let celdas = DIAS.map((d) => `<span class="rsv-cal-sem">${d}</span>`).join('') + '<span></span>'.repeat(vacias);
      for (let n = 1; n <= total; n++) {
        const f = `${mes}-${String(n).padStart(2, '0')}`;
        const libre = habilitada(f);
        const clases = ['rsv-dia'];
        if (f === inicio) clases.push('extremo', rango && fin ? 'primero' : '');
        else if (rango && f === fin) clases.push('extremo', 'ultimo');
        else if (rango && inicio && fin && f > inicio && f < fin) clases.push('entre');
        if (!libre && f >= hoy) clases.push('ocupado');
        if (f === hoy) clases.push('hoy');
        celdas += `<button type="button" class="${clases.join(' ')}" data-fecha="${f}" ${libre ? '' : 'disabled'}
          aria-pressed="${f === inicio || f === fin}" aria-label="${larga(f)}${!libre && f >= hoy ? ', no disponible' : ''}"><span>${n}</span></button>`;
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

    host.querySelectorAll('[data-fecha]').forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.getAttribute('data-fecha');
      if (!rango) return onElegir(f, '');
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
