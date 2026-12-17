/* Pruebas unitarias de la lógica de negocio de BioTour.
   Ejecutar desde la raíz del repositorio: node --test tests/biotourStore.test.js
   Cada prueba usa un estado de demostración nuevo, en memoria. */
const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DIR = path.join(__dirname, '..', 'web-biotour-final', 'services');
let S, F, P, mem;

beforeEach(() => {
  mem = new Map();
  const window = {
    crypto: globalThis.crypto,
    localStorage: {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k)
    }
  };
  const ctx = vm.createContext({ window, console, setTimeout, clearTimeout, URL, Blob, TextEncoder, crypto: globalThis.crypto });
  for (const f of ['formalizacionAdapter.js', 'paymentGatewayAdapter.js', 'biotourStore.js']) {
    vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
  }
  S = window.BioTourStore;
  F = window.BioTourFormalizacion;
  P = window.BioTourPayments;
});

const iso = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const guardar = (st) => mem.set(S.STATE_KEY, JSON.stringify(st));
const editar = async (fn) => { const st = await S.getState(); fn(st); guardar(st); };
const ficha = () => S.getFichaById('ficha-huicaleifu');
const cabana = async () => (await ficha()).unidades.find((u) => u.id === 'uni-hui-cab2');
const experiencia = async () => (await ficha()).unidades.find((u) => u.tipo === 'experiencia' && u.porPersona && (u.bloquesHorarios || []).length);
const pedido = (extra = {}) => ({
  fichaId: 'ficha-huicaleifu',
  items: [{ unidadId: 'uni-hui-cab2', tipo: 'alojamiento', cantidad: 1 }],
  serviciosAdicionales: [],
  clienteNombre: 'Prueba', clienteEmail: 'viajero@biotour.cl', clienteTelefono: '+56911111111',
  fechaInicio: iso(60), fechaFin: iso(62), metodoPago: 'kushki', aceptoTerminos: true, ...extra
});

describe('Cuentas', () => {
  const nuevo = (x) => ({ nombre: 'Ana', email: 'ana@prueba.cl', telefono: '+569', password: 'Segura123', mayorEdad: true, aceptoTerminos: true, ...x });
  test('inicia sesión cada rol', async () => {
    assert.equal((await S.loginUser('viajero@biotour.cl', '123')).rol, 'viajero');
    assert.equal((await S.loginUser('contacto@huicaleifu.cl', '123')).rol, 'emprendedor');
    assert.equal((await S.loginUser('catalina@biotourbiobio.cl', '123')).rol, 'admin');
  });
  test('rechaza contraseña incorrecta', () => assert.rejects(S.loginUser('viajero@biotour.cl', 'x'), /incorrectos/));
  test('registra un viajero válido', async () => {
    await S.registerTraveler(nuevo());
    assert.equal((await S.loginUser('ana@prueba.cl', 'Segura123')).rol, 'viajero');
  });
  test('exige mayoría de edad, términos y contraseña segura', async () => {
    await assert.rejects(S.registerTraveler(nuevo({ mayorEdad: false })), /18/);
    await assert.rejects(S.registerTraveler(nuevo({ aceptoTerminos: false })), /Términos/);
    await assert.rejects(S.registerTraveler(nuevo({ password: 'corta' })), /8 caracteres/);
    await assert.rejects(S.registerTraveler(nuevo({ password: 'sinmayuscula1' })), /mayúscula/);
  });
  test('rechaza correos duplicados', () => assert.rejects(S.registerTraveler(nuevo({ email: 'viajero@biotour.cl' })), /Ya existe/));
  test('rechaza correos con formato inválido', () => assert.rejects(S.registerTraveler(nuevo({ email: 'no-es-correo' }))));
});

describe('Formalización', () => {
  test('solo las empresas formalizadas reciben reservas', () => {
    assert.equal(F.getOperatingMode({ esEmpresa: true }).canUseBookings, true);
    assert.equal(F.getOperatingMode({ esEmpresa: false }).canUseBookings, false);
    assert.equal(F.getOperatingMode(null).canUseBookings, false);
  });
});

describe('Precios y cupones', () => {
  test('2 cabañas cuestan el doble que 1', async () => {
    const f = await ficha();
    const p = (cantidad) => S.calculateCartPricing(f, [{ unidadId: 'uni-hui-cab2', tipo: 'alojamiento', cantidad }], iso(60), iso(62));
    assert.equal(p(1).noches, 2);
    assert.equal(p(2).precioBruto, p(1).precioBruto * 2);
  });
  test('la experiencia por persona multiplica por personas', async () => {
    const f = await ficha(); const u = await experiencia();
    const p = (personas) => S.calculateCartPricing(f, [{ unidadId: u.id, tipo: 'experiencia', cantidad: 1, personas, bloqueHorario: u.bloquesHorarios[0] }], iso(60), '').precioBruto;
    assert.equal(p(2), p(1) * 2);
  });
  test('BIOTOUR10 descuenta 10% con tope de $20.000', async () => {
    assert.equal((await S.validateCoupon('biotour10', 'ficha-huicaleifu', 100000, 2)).descuento, 10000);
    assert.equal((await S.validateCoupon('BIOTOUR10', 'ficha-huicaleifu', 900000, 2)).descuento, 20000);
  });
  test('rechaza cupón inexistente, de otra PYME y bajo el mínimo de noches', async () => {
    assert.equal((await S.validateCoupon('NOEXISTE', 'ficha-huicaleifu', 100000, 2)).valid, false);
    assert.equal((await S.validateCoupon('PAREJAS15', 'otra-ficha', 100000, 2)).valid, false);
    assert.equal((await S.validateCoupon('PAREJAS15', 'ficha-huicaleifu', 100000, 1)).valid, false);
  });
  test('rechaza cupón vencido o agotado', async () => {
    await editar((st) => { st.cupones.find((c) => c.codigo === 'BIOTOUR10').fechaVencimiento = iso(-1); const p = st.cupones.find((c) => c.codigo === 'PAREJAS15'); p.usosActuales = p.maxUsos; });
    assert.match((await S.validateCoupon('BIOTOUR10', 'ficha-huicaleifu', 1000, 2)).message, /venció/);
    assert.match((await S.validateCoupon('PAREJAS15', 'ficha-huicaleifu', 1000, 2)).message, /límite/);
  });
  test('no crea cupones con más de 100% de descuento', () =>
    assert.rejects(S.createCoupon({ codigo: 'LOCURA', alcance: 'global', tipo: 'porcentaje', valor: 150 })));
});

describe('Reservas', () => {
  test('la reserva en línea queda confirmada por el mismo total que muestra el carrito', async () => {
    const r = await S.createReserva(pedido(), null);
    assert.equal(r.estado, 'Reservado');
    assert.equal(r.totalTransferir, P.calculatePaymentBreakdown(r.precioBruto, 'kushki').montoTotal);
    assert.equal(r.montoRealRecibido, r.totalTransferir);
  });
  test('el pago de prueba queda confirmado y lo ven el emprendedor y la cuenta del viajero', async () => {
    const r = await S.createReserva(pedido({ pagoSimulado: true, cuentaEmail: 'viajero@biotour.cl', clienteEmail: 'otro@correo.cl', metodoPago: 'mercadopago' }), null);
    assert.equal(r.estado, 'Reservado');
    assert.equal(r.pagoSimulado, true);
    const tiene = async (f) => (await S.getReservas(f)).some((x) => x.id === r.id);
    assert.deepEqual([await tiene({ emprendedorId: 'emp-huicaleifu' }), await tiene({ clienteEmail: 'viajero@biotour.cl' }), await tiene({ clienteEmail: 'otro@correo.cl' })], [true, true, true]);
  });
  test('la reserva cumple las reglas de la tabla pagos de Supabase', async () => {
    const r = await S.createReserva(pedido({ pagoSimulado: true }), null);
    const sql = fs.readFileSync(path.join(__dirname, '..', 'sql', '01-supabase-evidencia-hibrida-y-rls.sql'), 'utf8');
    const metodos = sql.match(/metodo IN \(([^)]+)\)/)[1];
    assert.ok(metodos.includes(`'${r.metodoPago}'`));
    assert.ok(r.codigo.length <= 40);
    const neto = r.precioBruto - r.descuentoMonto;
    assert.ok(neto > 0 && Number.isInteger(r.totalTransferir));
    assert.equal(neto + r.ivaMonto + r.recargoPasarela, r.totalTransferir);
  });
  test('la estadía no se puede completar antes de que termine', async () => {
    const r = await S.createReserva(pedido(), null);
    await assert.rejects(S.confirmVoucher2(r.id), /cuando termine/);
    await editar((st) => { Object.assign(st.reservas.find((x) => x.id === r.id), { fechaInicio: iso(-2), fechaFin: iso(0) }); });
    assert.equal((await S.confirmVoucher2(r.id)).estado, 'Completada');
  });
  test('exige términos, unidades y comprobante en transferencia', async () => {
    await assert.rejects(S.createReserva(pedido({ aceptoTerminos: false }), null), /Términos/);
    await assert.rejects(S.createReserva(pedido({ items: [] }), null), /al menos una unidad/);
    await assert.rejects(S.createReserva(pedido({ metodoPago: 'transferencia' }), null), /comprobante/);
  });
  test('bloquea la sobreventa de hospedaje', async () => {
    const u = await cabana();
    await S.createReserva(pedido({ items: [{ unidadId: u.id, tipo: 'alojamiento', cantidad: u.stock }] }), null);
    await assert.rejects(S.createReserva(pedido(), null), /no tiene cupo/);
  });
  test('el día de salida queda libre para otro ingreso', async () => {
    const u = await cabana(); const items = [{ unidadId: u.id, tipo: 'alojamiento', cantidad: u.stock }];
    await S.createReserva(pedido({ items }), null);
    assert.equal((await S.createReserva(pedido({ items, fechaInicio: iso(62), fechaFin: iso(64) }), null)).estado, 'Reservado');
  });
  test('descuenta cupos por persona solo en el horario reservado', async () => {
    const u = await experiencia(); const [h1, h2] = u.bloquesHorarios;
    const q = async (h) => (await S.getCupos('ficha-huicaleifu'))(u, iso(60), h);
    const [a1, a2] = [await q(h1), await q(h2)];
    await S.createReserva(pedido({ items: [{ unidadId: u.id, tipo: 'experiencia', cantidad: 1, personas: 3, bloqueHorario: h1 }], fechaFin: iso(60) }), null);
    assert.equal(await q(h1), a1 - 3); assert.equal(await q(h2), a2);
  });
  test('un día cerrado por el emprendedor no admite reservas', async () => {
    await S.blockFullDay('ficha-huicaleifu', iso(60), 'Cerrado');
    await assert.rejects(S.createReserva(pedido(), null));
  });
  test('la reserva por teléfono descuenta cupo y al quitarla lo devuelve', async () => {
    const u = await cabana(); const q = async () => (await S.getCupos('ficha-huicaleifu'))(u, iso(60));
    const antes = await q(); const a = await S.registerManualBooking('ficha-huicaleifu', iso(60), 'Familia', null, u.id, 1);
    assert.equal(await q(), antes - 1); await S.removeAnotacion(a.id); assert.equal(await q(), antes);
  });
  test('no acepta reservas en fechas pasadas', () =>
    assert.rejects(S.createReserva(pedido({ fechaInicio: iso(-5), fechaFin: iso(-3) }), null)));
  test('no acepta hospedaje con salida anterior al ingreso', () =>
    assert.rejects(S.createReserva(pedido({ fechaInicio: iso(62), fechaFin: iso(60) }), null)));
  test('una PYME no formalizada no recibe reservas', async () => {
    await S.setEmprendedorFormalizacion('emp-huicaleifu', false);
    await assert.rejects(S.createReserva(pedido(), null));
  });
});

describe('Cancelación y devolución', () => {
  const pct = (politicaCancelacion, dias) => S.computeRefund({ politicaCancelacion, fechaInicio: iso(dias), totalTransferir: 100000 }, new Date()).pct;
  test('tramos flexible, moderada y estricta', () => {
    assert.deepEqual([pct('flexible', 3), pct('flexible', 0)], [100, 0]);
    assert.deepEqual([pct('moderada', 7), pct('moderada', 3), pct('moderada', 0)], [100, 50, 0]);
    assert.deepEqual([pct('estricta', 16), pct('estricta', 10), pct('estricta', 4)], [100, 50, 0]);
  });
  test('el viajero cancela, se libera el cupo y la PYME registra el reembolso', async () => {
    const u = await cabana(); const r = await S.createReserva(pedido({ items: [{ unidadId: u.id, tipo: 'alojamiento', cantidad: u.stock }] }), null);
    const { reserva } = await S.cancelReservaByTraveler(r.id, 'Cambio de planes');
    assert.equal(reserva.refund.estado, 'pendiente');
    assert.equal((await S.getCupos('ficha-huicaleifu'))(u, iso(60)), u.stock);
    assert.equal((await S.markRefundProcessed(r.id, 'TRX 1')).refund.estado, 'procesado');
    await assert.rejects(S.markRefundProcessed(r.id), /pendiente/);
    await assert.rejects(S.cancelReservaByTraveler(r.id), /no se puede cancelar/);
  });
  test('si cancela la PYME se devuelve todo lo pagado, incluida la comisión', async () => {
    const r = await S.createReserva(pedido(), null); await S.cancelReservaByProvider(r.id, 'Corte de camino');
    const x = (await S.getReservas()).find((y) => y.id === r.id); assert.ok(r.recargoPasarela > 0);
    assert.equal(x.refund.monto, r.totalTransferir);
    const movs = (await S.getCartola('emp-huicaleifu')).filter((m) => m.reservaId === r.id);
    assert.equal(movs.reduce((s, m) => s + m.ingreso - m.egreso, 0), -r.recargoPasarela);
  });
  test('si cancela el viajero, la devolución va sin la comisión', async () => {
    const r = await S.createReserva(pedido(), null);
    const { refund } = await S.cancelReservaByTraveler(r.id);
    assert.equal(refund.montoDevolucion, r.totalTransferir - r.recargoPasarela);
  });
  test('la devolución parcial también se calcula sin la comisión', () => {
    const r = { politicaCancelacion: 'moderada', fechaInicio: iso(3), totalTransferir: 102000, montoRealRecibido: 102000, recargoPasarela: 2000 };
    assert.equal(S.computeRefund(r, new Date()).montoDevolucion, 50000);
  });
  test('una reserva cancelada no se puede volver a confirmar', async () => {
    const r = await S.createReserva(pedido(), null); await S.cancelReservaByTraveler(r.id);
    await assert.rejects(S.approveVoucher1(r.id, 1000));
  });
});

describe('Reprogramación', () => {
  test('al aceptar mueve la fecha y los cupos', async () => {
    const u = await cabana(); const r = await S.createReserva(pedido({ items: [{ unidadId: u.id, tipo: 'alojamiento', cantidad: u.stock }] }), null);
    await S.requestReschedule(r.id, iso(80)); const x = await S.resolveReschedule(r.id, true);
    assert.deepEqual([x.fechaInicio, x.fechaFin], [iso(80), iso(82)]);
    const q = await S.getCupos('ficha-huicaleifu'); assert.equal(q(u, iso(60)), u.stock); assert.equal(q(u, iso(80)), 0);
  });
  test('no se puede mover una reserva ya cancelada', async () => {
    const r = await S.createReserva(pedido(), null); await S.requestReschedule(r.id, iso(80)); await S.cancelReservaByTraveler(r.id);
    await assert.rejects(S.resolveReschedule(r.id, true));
  });
  test('rechaza fechas pasadas y destinos sin cupo', async () => {
    const u = await cabana(); const items = [{ unidadId: u.id, tipo: 'alojamiento', cantidad: u.stock }];
    const r = await S.createReserva(pedido({ items }), null); await S.createReserva(pedido({ items, fechaInicio: iso(80), fechaFin: iso(82) }), null);
    await assert.rejects(S.requestReschedule(r.id, iso(-1)), /anterior/);
    await S.requestReschedule(r.id, iso(80)); await assert.rejects(S.resolveReschedule(r.id, true), /No se puede mover/);
    assert.equal((await S.getReservas()).find((y) => y.id === r.id).fechaInicio, iso(60));
  });
});

describe('Afiliación de emprendedores', () => {
  const alta = async () => {
    const sol = await S.submitSelfAffiliation({ nombreComercial: 'Cabañas Prueba', titular: 'Rosa', rut: '77.345.678-9', rutTipo: 'empresa', esEmpresa: true, comuna: 'Antuco', telefono: '+569', correo: 'rosa@prueba.cl', password: 'Segura123', aceptoEstandaresCalidad: true });
    await S.approveAffiliation(sol.id);
    return (await S.getEmprendedores()).find((e) => e.correo === 'rosa@prueba.cl');
  };
  test('quien se inscribe como empresa queda habilitado para reservas', async () => assert.equal(F.getOperatingMode(await alta()).canUseBookings, true));
  test('la cuenta nueva usa la clave que eligió, no 123', async () => {
    await alta();
    await assert.rejects(S.loginUser('rosa@prueba.cl', '123'));
    assert.equal((await S.loginUser('rosa@prueba.cl', 'Segura123')).rol, 'emprendedor');
  });
  test('el alta asistida entrega una clave temporal que funciona', async () => {
    const r = await S.createAssistedAffiliation({ nombreComercial: 'Don Luis', titular: 'Luis', rut: '9.999.999-9', comuna: 'Antuco', telefono: '+569', correo: 'luis@prueba.cl' });
    await assert.rejects(S.loginUser('luis@prueba.cl', '123'));
    assert.equal((await S.loginUser('luis@prueba.cl', r.claveTemporal)).rol, 'emprendedor');
  });
  test('una solicitud antigua sin clave recibe una temporal', async () => {
    const sol = (await S.getAffiliations()).find((x) => x.estado === 'En revisión' && !x.password);
    const r = await S.approveAffiliation(sol.id);
    assert.equal((await S.loginUser(sol.correo, r.claveTemporal)).rol, 'emprendedor');
  });
});

describe('Calendario del emprendedor', () => {
  test('no se puede bloquear, cerrar ni anotar en fechas pasadas', async () => {
    const F1 = 'ficha-huicaleifu';
    const u = (await S.getFichaById(F1)).unidades[0].id;
    await assert.rejects(S.blockFullDay(F1, iso(-1)), /ya pasó/);
    await assert.rejects(S.toggleDate(F1, iso(-1)), /ya pasó/);
    await assert.rejects(S.registerManualBooking(F1, iso(-1), 'Ana', null, u), /ya pasó/);
    await S.registerManualBooking(F1, iso(40), 'Ana', null, u);
    await S.blockFullDay(F1, iso(41));
  });
});

describe('Bloquear algunas unidades iguales', () => {
  test('cierra solo la cantidad pedida y al liberar la devuelve', async () => {
    const u = await cabana(); const libres = async () => (await S.getCupos('ficha-huicaleifu'))(u, iso(45));
    const total = await libres(); assert.ok(total > 1);
    const b = await S.registerManualBooking('ficha-huicaleifu', iso(45), '', null, u.id, 1, 'bloqueo');
    assert.equal(b.tipo, 'bloqueo');
    assert.equal(await libres(), total - 1);
    await assert.rejects(S.registerManualBooking('ficha-huicaleifu', iso(45), '', null, u.id, total, 'bloqueo'), /No hay cupo/);
    await S.removeAnotacion(b.id);
    assert.equal(await libres(), total);
  });
});

describe('Cartola', () => {
  const E = 'emp-huicaleifu';
  const de = async (id) => (await S.getCartola(E)).filter((m) => m.reservaId === id);
  test('la comisión de la pasarela la paga el viajero: no es ingreso ni egreso', async () => {
    const r = await S.createReserva(pedido(), null);
    const movs = await de(r.id);
    assert.ok(r.recargoPasarela > 0);
    assert.equal(movs.length, 1);
    assert.equal(movs[0].ingreso, r.totalTransferir - r.recargoPasarela);
  });
  test('la devolución pendiente se ve pero descuenta solo al pagarla', async () => {
    const r = await S.createReserva(pedido(), null);
    const saldo = async () => (await S.getCartola(E)).at(-1).saldo;
    const antes = await saldo();
    await S.cancelReservaByTraveler(r.id);
    assert.equal((await de(r.id)).at(-1).estado, 'pendiente');
    assert.equal(await saldo(), antes);
    await S.markRefundProcessed(r.id, 'TRX');
    assert.equal(await saldo(), antes - (r.totalTransferir - r.recargoPasarela));
    assert.equal((await de(r.id)).reduce((s, m) => s + m.ingreso - m.egreso, 0), 0);
  });
  test('no registra reservas pendientes ni rechazadas, ni las de otro emprendimiento', async () => {
    const st = await S.getState();
    const ids = new Set((await S.getCartola(E)).map((m) => m.reservaId));
    st.reservas.forEach((r) => { if (['Pendiente', 'Rechazada'].includes(r.estado) || r.emprendedorId !== E) assert.equal(ids.has(r.id), false); });
    assert.ok(ids.size > 0);
  });
  test('respeta el monto que el emprendedor confirmó al aprobar', async () => {
    const p = (await S.getReservas({ emprendedorId: E })).find((r) => r.estado === 'Pendiente');
    await S.approveVoucher1(p.id, 1000);
    assert.equal((await de(p.id))[0].ingreso, 1000);
  });
});

describe('Suscripciones', () => {
  test('estados según el vencimiento', () => {
    const e = (d) => S.computeSubscriptionStatus({ estado: 'Activa', fechaVencimiento: iso(d) });
    assert.deepEqual([e(20), e(5), e(-3), e(-6)], ['Activa', 'Por vencer', 'En gracia', 'Vencida']);
  });
  test('pasada la gracia se suspende y se despublica; al pagar se reactiva', async () => {
    await editar((st) => { const s = st.suscripciones.find((x) => x.emprendedorId === 'emp-huicaleifu'); s.estado = 'Activa'; s.autoRenovacion = true; s.fechaVencimiento = iso(-10); });
    const sub = (await S.getSubscriptions()).find((x) => x.emprendedorId === 'emp-huicaleifu');
    assert.equal(sub.estado, 'Suspendida por pago'); assert.equal((await ficha()).publicada, false);
    await S.approveSubscription(sub.id); assert.equal((await ficha()).publicada, true);
  });
  test('la baja reembolsa solo los períodos futuros', async () => {
    await editar((st) => { st.suscripciones.find((x) => x.emprendedorId === 'emp-huicaleifu').periodosPrepagados = 3; });
    const sub = (await S.getSubscriptions()).find((x) => x.emprendedorId === 'emp-huicaleifu');
    const plan = (await S.getPlans()).find((p) => p.id === sub.planId);
    assert.equal((await S.cancelSubscriptionRenewal(sub.id)).refund.monto, plan.precioMensual * 2);
  });
});

describe('Reseñas y permanencia', () => {
  test('solo evalúa quien terminó su estadía, hasta 30 días después', async () => {
    const r = await S.createReserva(pedido({ clienteEmail: 'ana@prueba.cl' }), null);
    const resena = { fichaId: 'ficha-huicaleifu', clienteEmail: 'ana@prueba.cl', clienteNombre: 'Ana', calificacion: 5, comentario: 'Muy buena atención', reservaCodigo: r.codigo };
    await assert.rejects(S.createReview(resena), /finalizada/);
    await editar((st) => { Object.assign(st.reservas.find((x) => x.id === r.id), { estado: 'Completada', fechaInicio: iso(-42), fechaFin: iso(-40) }); });
    await assert.rejects(S.createReview(resena), /plazo/);
  });
  test('5 evaluaciones bajo 3,0 piden suspensión; 4 no', () => {
    const st = (n) => ({ fichas: [{ id: 'f', emprendedorId: 'e' }], emprendedores: [{ id: 'e' }], resenas: Array.from({ length: n }, () => ({ fichaId: 'f', calificacion: 2 })) });
    assert.equal(S.computePermanenceStatus(st(5), 'f').requiereSuspension, true);
    assert.equal(S.computePermanenceStatus(st(4), 'f').requiereSuspension, false);
  });
  test('la lista negra bloquea el inicio de sesión y las reservas', async () => {
    const rev = (await S.getReviews({})).find((r) => r.clienteEmail); await S.deleteAndBlacklistReviewer(rev.id, 'Abuso');
    await assert.rejects(S.createReserva(pedido({ clienteEmail: rev.clienteEmail }), null), /Lista Negra/);
    await assert.rejects(S.loginUser(rev.clienteEmail, '123'), /Lista Negra/);
  });
});
