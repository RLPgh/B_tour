/* ==========================================================================
   BioTour — Formalization & Business Eligibility Adapter (BioTour Emprende)
   Discriminates formalized businesses (Inicio de Actividades / VAT) vs
   showcase-only micro-entrepreneurs (WhatsApp landing mode)
   ========================================================================== */
(function (global) {
  'use strict';

  const FORMALIZACION_CONFIG = {
    empresaEnUnDiaUrl: 'https://www.registrodeempresasysociedades.cl/',
    siiInicioActividadesUrl: 'https://homer.sii.cl/'
  };

  function isFormalizedBusiness(emp) {
    if (!emp) return false;
    if (typeof emp.esEmpresa === 'boolean') return emp.esEmpresa;
    if (typeof emp.tieneInicioActividades === 'boolean') return emp.tieneInicioActividades;
    return Boolean(emp.rutEmpresa);
  }

  function getOperatingMode(emp) {
    const formal = isFormalizedBusiness(emp);
    return {
      esEmpresa: formal,
      canUseBookings: formal,
      badgeLabel: formal ? 'Empresa formalizada · Reservas online' : 'Vitrina informativa · Contacto WhatsApp',
      badgeClass: formal ? 'badge-ok' : 'badge-cielo',
      legalNotice: formal
        ? 'Emprendimiento con inicio de actividades: reservas habilitadas con emisión tributaria (IVA 19%).'
        : 'Emprendimiento en proceso de formalización: por normativa tributaria (IVA), esta ficha funciona como vitrina informativa con contacto directo por WhatsApp.'
    };
  }

  global.BioTourFormalizacion = {
    FORMALIZACION_CONFIG,
    isFormalizedBusiness,
    getOperatingMode
  };
})(window);
