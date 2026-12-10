/* ==========================================================================
   BioTour — Payment Gateway & Tax Breakdown Adapter
   Supports Mercado Pago (subscriptions & bookings), Kushki, and Bank Transfer
   ========================================================================== */
(function (global) {
  'use strict';

  const IVA_RATE = 0.19;
  const GATEWAY_SURCHARGE_RATE = 0.02;

  const GATEWAY_CONFIG = {
    mercadoPagoEndpoint: '',
    kushkiEndpoint: '',
    subscriptionCheckEndpoint: ''
  };

  function calculatePaymentBreakdown(montoNeto, metodo) {
    const neto = Math.max(0, Math.round(Number(montoNeto) || 0));
    const method = ['mercadopago', 'kushki', 'transferencia'].includes(metodo) ? metodo : 'kushki';
    const isInstantGateway = method === 'mercadopago' || method === 'kushki';
    const iva = Math.round(neto * IVA_RATE);
    const comisionPasarela = isInstantGateway ? Math.round(neto * GATEWAY_SURCHARGE_RATE) : 0;
    const total = neto + iva + comisionPasarela;

    return {
      metodo: method,
      metodoLabel:
        method === 'mercadopago'
          ? 'Pasarela Mercado Pago'
          : method === 'kushki'
            ? 'Pasarela Kushki'
            : 'Transferencia Bancaria',
      montoNeto: neto,
      iva,
      comisionPasarela,
      montoTotal: total,
      validacionInmediata: isInstantGateway,
      estadoValidacion: isInstantGateway ? 'validado_inmediato' : 'en_revision_dia_siguiente',
      etiquetaValidacion: isInstantGateway
        ? 'Validación inmediata en línea'
        : 'Revisión bancaria al día siguiente hábil'
    };
  }

  function buildPaymentRecord(params) {
    const breakdown = calculatePaymentBreakdown(params.montoNeto, params.metodo);
    return {
      idPago: params.idPago || `PG-${Date.now().toString(36).toUpperCase()}`,
      reservaCodigo: params.reservaCodigo || '',
      pagoServicio: params.pagoServicio || 'reserva',
      metodo: breakdown.metodo,
      montoNetoClp: breakdown.montoNeto,
      ivaClp: breakdown.iva,
      comisionPasarelaClp: breakdown.comisionPasarela,
      montoTotalClp: breakdown.montoTotal,
      estadoValidacion: breakdown.estadoValidacion,
      creadoEn: new Date().toISOString()
    };
  }

  function getSubscriptionCheckoutInfo(plan, emprendedor) {
    const endpoint = GATEWAY_CONFIG.mercadoPagoEndpoint || 'https://www.mercadopago.cl/';
    return {
      provider: 'Mercado Pago',
      endpoint,
      planNombre: (plan && plan.nombre) || 'Plan BioTour',
      montoMensualClp: (plan && Number(plan.precioClp)) || 0,
      emprendedorId: (emprendedor && emprendedor.id) || '',
      requiereCheckMensual: true
    };
  }

  global.BioTourPayments = {
    IVA_RATE,
    GATEWAY_SURCHARGE_RATE,
    GATEWAY_CONFIG,
    calculatePaymentBreakdown,
    buildPaymentRecord,
    getSubscriptionCheckoutInfo
  };
})(window);
