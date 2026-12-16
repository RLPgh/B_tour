'use strict';
/* Entorno local de pruebas: BioTour + Google simulado.
   Uso, desde la raíz del repositorio:  node scripts/dev-prueba.js
     BioTour              → http://localhost:8787
     Calendario simulado  → http://localhost:8799
   No usa cuentas, claves ni dinero reales. */

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { crearGoogleSimulado } = require('./google-simulado.js');

const RAIZ = path.join(__dirname, '..');
const PUERTO_GOOGLE = 8799;
const wrangler = path.join(RAIZ, 'node_modules', 'wrangler', 'bin', 'wrangler.js');

if (!fs.existsSync(wrangler)) {
  console.error('Falta wrangler. Instálalo con: npm install --save-dev wrangler');
  process.exit(1);
}

// El Google simulado parte vacío: se borran también las conexiones de la sesión anterior.
fs.rmSync(path.join(RAIZ, '.wrangler', 'prueba'), { recursive: true, force: true });

const google = crearGoogleSimulado();
google.on('error', (err) => { console.error(`No se pudo abrir el puerto ${PUERTO_GOOGLE}: ${err.message}`); process.exit(1); });
google.listen(PUERTO_GOOGLE, '127.0.0.1', () => {
  console.log(`Calendario simulado: http://localhost:${PUERTO_GOOGLE}`);
  const hijo = spawn(process.execPath, [
    wrangler, 'dev', '--config', 'wrangler.prueba.jsonc', '--port', '8787',
    '--persist-to', path.join('.wrangler', 'prueba')
  ], { cwd: RAIZ, stdio: 'inherit' });
  hijo.on('exit', (code) => process.exit(code || 0));
  ['SIGINT', 'SIGTERM'].forEach((s) => process.on(s, () => hijo.kill()));
});
