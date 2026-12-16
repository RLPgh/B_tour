/* Prueba la sincronización con Google Calendar: el Worker real contra el Google simulado.
   Ejecutar: node --test tests/googleCalendar.test.js */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { crearGoogleSimulado, CUENTA } = require('../scripts/google-simulado.js');

const BASE = 'http://localhost:8787';
const kv = new Map();
let worker, env, google, urlGoogle, G;

before(async () => {
  const codigo = fs.readFileSync(path.join(__dirname, '..', 'src', 'worker.js'), 'utf8');
  worker = (await import(`data:text/javascript;base64,${Buffer.from(codigo).toString('base64')}`)).default;
  google = crearGoogleSimulado();
  await new Promise((r) => google.listen(0, '127.0.0.1', r));
  urlGoogle = `http://127.0.0.1:${google.address().port}`;
  env = {
    GOOGLE_SIMULADO_URL: urlGoogle, GOOGLE_CLIENT_ID: 'p', GOOGLE_CLIENT_SECRET: 'p', OAUTH_STATE_SECRET: 'p',
    GCAL_KV: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v), delete: async (k) => kv.delete(k) }
  };
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'web-biotour-final', 'services', 'googleCalendarClient.js'), 'utf8'), { window });
  G = window.BioTourGoogleCalendar;
});
after(() => google.close());

const get = (ruta) => worker.fetch(new Request(BASE + ruta), env);
const post = (ruta, data) => worker.fetch(new Request(BASE + ruta, { method: 'POST', body: JSON.stringify(data) }), env);
const reserva = (x = {}) => ({ id: 'res-wxyz-1', codigo: 'BT-1', modalidad: 'alojamiento', estado: 'Reservado', clienteNombre: 'Ana', fechaInicio: '2027-02-10', fechaFin: '2027-02-12', totalTransferir: 1000, ...x });
const push = (r) => post('/api/gcal/push', { empId: 'e1', event: G.reservaToEvent(r), dedupeId: r.id });
const eventos = async () => {
  const token = JSON.parse(kv.get('gcal:token:e1')).access_token;
  return (await (await fetch(`${urlGoogle}/calendar/v3/calendars/primary/events`, { headers: { Authorization: `Bearer ${token}` } })).json()).items;
};

test('conecta la cuenta con el permiso del usuario', async () => {
  const permiso = (await get('/api/gcal/connect?emp=e1')).headers.get('location');
  assert.ok(permiso.startsWith(urlGoogle));
  const vuelta = (await fetch(`${permiso}&decision=permitir`, { redirect: 'manual' })).headers.get('location');
  const fin = await worker.fetch(new Request(vuelta), env);
  assert.match(fin.headers.get('location'), /gcal=connected/);
  const st = await (await get('/api/gcal/status?emp=e1')).json();
  assert.equal(st.connected, true);
  assert.equal(st.email, CUENTA);
});

test('una reserva crea un evento y repetirla no lo duplica', async () => {
  assert.equal((await push(reserva())).status, 200);
  assert.equal((await push(reserva())).status, 200);
  const evs = await eventos();
  assert.equal(evs.length, 1);
  assert.deepEqual([evs[0].start.date, evs[0].end.date], ['2027-02-10', '2027-02-12']);
});

test('al reprogramar se mueve el mismo evento', async () => {
  await push(reserva({ fechaInicio: '2027-03-01', fechaFin: '2027-03-03' }));
  const evs = await eventos();
  assert.equal(evs.length, 1);
  assert.equal(evs[0].start.date, '2027-03-01');
});

test('dos reservas con códigos parecidos no comparten evento', async () => {
  await push(reserva({ id: 'res-wxyz-2' }));
  await push(reserva({ id: 'res-wxyy-2' }));
  assert.equal((await eventos()).length, 3);
});

test('una experiencia usa su horario', async () => {
  await push(reserva({ id: 'res-exp', modalidad: 'evento_dia', bloqueHorario: 'Mañana (10:00–13:00)', fechaFin: '2027-02-10' }));
  assert.ok((await eventos()).some((e) => e.start.dateTime === '2027-02-10T10:00:00'));
});

test('al cancelar se borra el evento y repetirlo no falla', async () => {
  const antes = (await eventos()).length;
  assert.equal((await post('/api/gcal/delete', { empId: 'e1', dedupeId: 'res-exp' })).status, 200);
  assert.equal((await eventos()).length, antes - 1);
  assert.equal((await post('/api/gcal/delete', { empId: 'e1', dedupeId: 'res-exp' })).status, 200);
});

test('el feed iCal lleva fechas y horas válidas, sin datos del cliente', async () => {
  const events = G.buildIcalEvents([reserva(), reserva({ id: 'b', modalidad: 'evento_dia', bloqueHorario: 'Mañana (10:00–13:00)', fechaFin: '2027-02-10' })], {});
  await post('/api/gcal/ical', { empId: 'e1', events });
  const ics = await (await get('/ical/e1.ics')).text();
  assert.match(ics, /DTSTART;VALUE=DATE:20270210\r\nDTEND;VALUE=DATE:20270212/);
  assert.match(ics, /DTSTART:20270210T100000\r\nDTEND:20270210T130000/);
  assert.doesNotMatch(ics, /Ana/);
});

test('la dirección simulada se ignora si no es de este equipo', async () => {
  const r = await worker.fetch(new Request(`${BASE}/api/gcal/connect?emp=e1`), { ...env, GOOGLE_SIMULADO_URL: 'https://otro.example:443' });
  assert.ok(r.headers.get('location').startsWith('https://accounts.google.com/'));
});
