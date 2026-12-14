/* Verificación de arranque.
   Se carga antes que el resto de los scripts. Si la app no termina de iniciar
   (un archivo no llegó por señal débil, o la conexión quedó colgada), muestra
   un aviso con la opción de reintentar en vez de dejar botones que no responden.
   app.js marca window.__biotourReady = true al terminar su inicio. */
(function (global) {
  'use strict';

  var AFTER_DOM_MS = 6000;     // margen tras DOMContentLoaded para que app.js termine su inicio
  var HARD_LIMIT_MS = 60000;   // si ni siquiera llega DOMContentLoaded (script colgado)
  var failedScripts = [];
  var shown = false;

  function isReady() { return global.__biotourReady === true; }

  function show(reason) {
    if (shown || isReady()) return;
    var box = document.getElementById('boot-error');
    if (!box) return;
    shown = true;
    var detail = document.getElementById('boot-error-detail');
    if (detail) {
      detail.textContent = reason === 'lento'
        ? 'La conexión está muy lenta y el sitio no terminó de cargar.'
        : 'Parte del sitio no se pudo descargar, probablemente por una conexión inestable.';
    }
    box.hidden = false;
    var btn = document.getElementById('boot-error-retry');
    if (btn) {
      btn.addEventListener('click', function () { global.location.reload(); });
      try { btn.focus({ preventScroll: true }); } catch (_) { /* navegadores antiguos */ }
    }
  }

  // Ocultar el aviso si la app termina de iniciar más tarde
  global.__biotourHideBootError = function () {
    var box = document.getElementById('boot-error');
    if (box) box.hidden = true;
  };

  // Detecta scripts propios que no se pudieron descargar
  global.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT' && t.src && t.src.indexOf(global.location.origin) === 0) {
      failedScripts.push(t.src);
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    global.setTimeout(function () {
      if (!isReady()) show(failedScripts.length ? 'fallo' : 'lento');
    }, failedScripts.length ? 1500 : AFTER_DOM_MS);
  });

  global.setTimeout(function () { if (!isReady()) show('lento'); }, HARD_LIMIT_MS);
})(window);
