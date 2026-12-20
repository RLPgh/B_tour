/* ==========================================================================
   BioTour — Controlador de Interfaz (Portal Público, Panel PYME y Admin)
   ========================================================================== */

(function (global) {
  'use strict';

  const Store = global.BioTourStore;
  const SESSION_KEY = 'biotour_session_user_v6';

  function isoOffset(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  /* ---------- Diccionario Multilenguaje (ES | EN | PT) ---------- */
  const I18N = {
    es: {
      tagline: '14 comunas · Turismo local y experiencias',
      heroEyebrow: 'Provincia de Biobío · Cordillera, Ríos y Campo',
      heroTitle: 'Vive la Provincia de Biobío: hospedajes, experiencias y servicios locales',
      heroSubtitle:
        'Explora hospedajes, experiencias y servicios en las 14 comunas de la provincia y reserva directo con el emprendedor.',
      assistantBtn: '¿No sabes dónde ir? Te orientamos en 3 clics',
      exploreBtn: 'Explorar destinos',
      tabAloj: 'Hospedajes',
      tabExp: 'Experiencias y servicios',
      lblComuna: 'Comuna',
      lblFechaIni: 'Fecha ingreso',
      lblFechaFin: 'Fecha salida',
      lblHuespedes: 'Huéspedes',
      lblTipoExp: 'Categoría de experiencia o servicio',
      lblFecha: 'Fecha',
      btnBuscar: 'Buscar',
      portadaTitle: 'Portada Destacada',
      portadaSub: 'Selección especial de la provincia',
      destAlojTitle: 'Hospedajes Destacados',
      destAlojSub: 'Cabañas y refugios cordilleranos',
      destExpTitle: 'Experiencias y servicios Destacados',
      destExpSub: 'Tinajas, rafting, gastronomía y paseos por el día',
      seeMore: 'Ver más →',
      catHeadingAloj: 'Hospedajes en la Provincia de Biobío',
      catSubAloj: 'Elige tus fechas y combina unidades disponibles en cada recinto.',
      catHeadingExp: 'Experiencias y servicios en la Provincia de Biobío',
      catSubExp: 'Tinajas, rafting, gastronomía y actividades en entornos naturales.',
      clearFilters: 'Ver todos los destinos',
      trust1Title: '1. Trato directo y sin comisiones',
      trust1Desc: 'Conectas directamente con emprendedores verificados de las 14 comunas, sin cobros ocultos de intermediarios.',
      trust2Title: '2. Elige unidades a tu medida',
      trust2Desc: 'Combina cabañas por capacidad y experiencias por horario en un mismo carrito.',
      trust3Title: '3. Asistencia oficial BioTour',
      trust3Desc: '¿Tienes dudas antes de reservar? Escribe directo al WhatsApp oficial de BioTour.',
      btnViewBook: 'Ver detalles y reservar',
      btnCheckout: 'Reservar / Ir a pagar',
      btnLogin: 'Iniciar sesión',
      btnRegisterPyme: 'Registrar mi emprendimiento',
      footerDesc: 'Plataforma de turismo rural y experiencias de la Provincia de Biobío.',
      footerCoverage: 'Cobertura en las 14 comunas de la Provincia de Biobío',
      allDistricts: 'Todas las comunas (14)',
      allExperiences: 'Todas las experiencias y servicios',
      featuredBadge: 'Destacado',
      featuredBiobio: 'Destacado Biobío',
      viewDestination: 'Ver destino →',
      fromPriceNight: 'Desde',
      perNight: '/ noche',
      perDay: '/ día',
      navAbout: 'Nosotros',
      aboutTitle: 'Sobre BioTour',
      aboutSub: 'Santa Bárbara & Provincia de Biobío · Nuestra identidad',
      aboutBadge: 'Región del Biobío · Chile',
      aboutP1: 'BioTour nace en la Región del Biobío, a orillas del río que le da nombre. Este territorio, y en particular la comuna de Santa Bárbara, es nuestra raíz y el punto de partida de este proyecto; el lugar que impulsó la creación de BioTour y que forma parte esencial de su identidad.',
      aboutP2: 'Buscamos promover y visibilizar los destinos de la región, poniendo en valor su riqueza natural, cultural y humana, con una proyección clara de expansión hacia otros destinos del país. Nuestro propósito es crecer, conectar territorios y, a largo plazo, posicionar a Chile como un destino atractivo a nivel internacional.',
      aboutP3: 'Aspiramos a convertirnos en una agencia de turismo de alcance nacional e internacional, capaz de conectar a viajeros de todo el mundo con la diversidad natural y turística de Chile, y al mismo tiempo acompañar a los chilenos a descubrir nuevos destinos fuera del país, siempre bajo una guía cercana, profesional y con identidad.',
      searchPlaceholder: 'Buscar por nombre de emprendimiento, comuna o servicio (ej: Huicaleifu, tinaja, Salto del Laja)...',
      pay5050: 'Pago 100% al reservar',
      pay100: 'Pago 100% al reservar',
      backToCatalog: '← Volver al catálogo',
      optionsTitle: 'Opciones y Unidades disponibles',
      onlyInquiry: 'Solo consulta',
      vitrinaBadge: 'Vitrina informativa · Sin reservas online',
      vitrinaHeading: 'Contacto directo con el emprendedor',
      askWhatsApp: 'Consultar por WhatsApp ↗',
      reviewsTitle: 'Evaluaciones verificadas BioTour',
      googleRatingTitle: 'Calificación en Google',
      cartPayCta: 'Pagar →',
      cartSummaryTitle: 'Resumen de tu reserva',
      cartServiceOne: 'servicio',
      cartServiceMany: 'servicios',
      asistModalTitle: 'Te orientamos en 3 clics',
      asistStep1: '1. Qué buscas',
      asistStep2: '2. Presupuesto',
      asistStep3: '3. Facilidades',
      asistQ1: '¿Qué estás buscando en el Biobío?',
      asistOptStays: 'Hospedajes (cabañas, hoteles, hostales, campings)',
      asistOptExp: 'Todas las Experiencias y servicios',
      asistOrCat: 'O elige una categoría de experiencia o servicio:',
      asistQ2: '¿Cuál es tu presupuesto aproximado?',
      asistUpTo: 'Hasta',
      asistNoBudget: 'Sin límite de presupuesto',
      asistBack: '← Volver',
      asistQ3: '¿Necesitas alguna facilidad de acceso?',
      asistQ3Hint: 'Opcional: marca una o más facilidades si las requieres.',
      asistAcc1: 'Acceso sin escaleras',
      asistAcc2: 'Baño accesible en el recinto',
      asistAcc3: 'Estacionamiento cercano al recinto',
      asistApply: 'Ver recomendaciones',
      asistToast: 'Mostrando recomendaciones según tus preferencias.'
    },
    en: {
      tagline: '14 districts · Local tourism & real experiences',
      heroEyebrow: 'Biobío Province · Andes, Rivers & Countryside',
      heroTitle: 'Discover cabins, hot tubs & experiences in Biobío',
      heroSubtitle:
        'Explore verified stays and day experiences across 14 districts and book directly with local hosts.',
      assistantBtn: 'Not sure where to go? Find your match in 3 clicks',
      exploreBtn: 'Explore destinations',
      tabAloj: 'Stays',
      tabExp: 'Experiences & Services',
      lblComuna: 'District',
      lblFechaIni: 'Check-in',
      lblFechaFin: 'Check-out',
      lblHuespedes: 'Guests',
      lblTipoExp: 'Experience or service category',
      lblFecha: 'Date',
      btnBuscar: 'Search',
      portadaTitle: 'Featured Cover',
      portadaSub: 'Curated provincial spotlight',
      destAlojTitle: 'Featured Stays',
      destAlojSub: 'Cabins and mountain lodges',
      destExpTitle: 'Featured Experiences & Services',
      destExpSub: 'Hot tubs, rafting, food & day tours',
      seeMore: 'See more →',
      catHeadingAloj: 'Stays across Biobío Province',
      catSubAloj: 'Select your dates and combine available units at each property.',
      catHeadingExp: 'Experiences & Services across Biobío Province',
      catSubExp: 'Hot tubs, rafting and outdoor day activities.',
      clearFilters: 'View all destinations',
      trust1Title: '1. Direct booking, zero commissions',
      trust1Desc: 'Connect directly with verified local hosts across all 14 districts, with no hidden intermediary fees.',
      trust2Title: '2. Multi-unit property cart',
      trust2Desc: 'Combine cabins by capacity and timed experiences in a single cart.',
      trust3Title: '3. Official BioTour support',
      trust3Desc: 'Need guidance before booking? Reach out via BioTour official WhatsApp.',
      btnViewBook: 'View details & book',
      btnCheckout: 'Book / Go to checkout',
      btnLogin: 'Sign in',
      btnRegisterPyme: 'List my business',
      footerDesc: 'Rural tourism & experiences platform for Biobío Province, Chile.',
      footerCoverage: 'Coverage across all 14 districts of Biobío Province',
      allDistricts: 'All districts (14)',
      allExperiences: 'All experiences & services',
      featuredBadge: 'Featured',
      featuredBiobio: 'Featured Biobío',
      viewDestination: 'View destination →',
      fromPriceNight: 'From',
      perNight: '/ night',
      perDay: '/ day',
      navAbout: 'About us',
      aboutTitle: 'About BioTour',
      aboutSub: 'Santa Bárbara & Biobío Province · Our identity',
      aboutBadge: 'Biobío Region · Chile',
      aboutP1: 'BioTour was born in the Biobío Region, along the banks of the river that gives it its name. This territory, and in particular the district of Santa Bárbara, is our root and starting point; the place that inspired BioTour and forms an essential part of its identity.',
      aboutP2: 'We seek to promote and showcase the region’s destinations, highlighting its natural, cultural, and human richness with a clear vision to expand across Chile. Our purpose is to grow, connect territories, and position Chile as an attractive international destination.',
      aboutP3: 'We aspire to become a national and international travel agency connecting travelers from around the world with Chile’s natural and cultural diversity, while also guiding Chileans to discover new destinations abroad with warmth, professionalism, and local identity.',
      searchPlaceholder: 'Search by business name, district, or service (e.g. Huicaleifu, hot tub, Salto del Laja)...',
      pay5050: '100% payment on booking',
      pay100: '100% upfront on booking',
      backToCatalog: '← Back to catalog',
      optionsTitle: 'Available options & units',
      onlyInquiry: 'Inquiry only',
      vitrinaBadge: 'Showcase listing · No online booking',
      vitrinaHeading: 'Direct contact with host',
      askWhatsApp: 'Contact via WhatsApp ↗',
      reviewsTitle: 'Verified BioTour Reviews',
      googleRatingTitle: 'Google Rating',
      cartPayCta: 'Checkout →',
      cartSummaryTitle: 'Your booking summary',
      cartServiceOne: 'item',
      cartServiceMany: 'items',
      asistModalTitle: 'Find your match in 3 clicks',
      asistStep1: '1. What you need',
      asistStep2: '2. Budget',
      asistStep3: '3. Accessibility',
      asistQ1: 'What are you looking for in Biobío?',
      asistOptStays: 'Stays (cabins, lodges, hostels, camping)',
      asistOptExp: 'All Experiences & Services',
      asistOrCat: 'Or pick an experience or service category:',
      asistQ2: 'What is your approximate budget?',
      asistUpTo: 'Up to',
      asistNoBudget: 'No budget limit',
      asistBack: '← Back',
      asistQ3: 'Do you need any accessibility features?',
      asistQ3Hint: 'Optional: select one or more features if needed.',
      asistAcc1: 'Step-free access',
      asistAcc2: 'Accessible restroom on site',
      asistAcc3: 'Nearby parking on site',
      asistApply: 'Show recommendations',
      asistToast: 'Showing recommendations based on your preferences.'
    },
    pt: {
      tagline: '14 comunas · Turismo rural e experiências reais',
      heroEyebrow: 'Província de Biobío · Cordilheira, Rios e Campo',
      heroTitle: 'Descubra cabanas, tinajas e experiências no Biobío',
      heroSubtitle:
        'Explore hospedagens e passeios diários nas 14 comunas e reserve direto com empreendedores locais.',
      assistantBtn: 'Não sabe onde ir? Orientamos você em 3 cliques',
      exploreBtn: 'Explorar destinos',
      tabAloj: 'Hospedagens',
      tabExp: 'Experiências e Serviços',
      lblComuna: 'Comuna',
      lblFechaIni: 'Check-in',
      lblFechaFin: 'Check-out',
      lblHuespedes: 'Hóspedes',
      lblTipoExp: 'Categoria de experiência ou serviço',
      lblFecha: 'Data',
      btnBuscar: 'Buscar',
      portadaTitle: 'Capa em Destaque',
      portadaSub: 'Seleção especial da província',
      destAlojTitle: 'Hospedagens em Destaque',
      destAlojSub: 'Cabanas e refúgios na cordilheira',
      destExpTitle: 'Experiências e Serviços em Destaque',
      destExpSub: 'Tinajas, rafting, gastronomia e passeios',
      seeMore: 'Ver mais →',
      catHeadingAloj: 'Hospedagens na Província de Biobío',
      catSubAloj: 'Escolha suas datas e combine unidades disponíveis em cada local.',
      catHeadingExp: 'Experiências e Serviços na Província de Biobío',
      catSubExp: 'Tinajas, rafting e atividades ao ar livre.',
      clearFilters: 'Ver todos os destinos',
      trust1Title: '1. Contato direto e sem comissões',
      trust1Desc: 'Conecte-se diretamente com anfitriões verificados das 14 comunas, sem taxas ocultas de intermediários.',
      trust2Title: '2. Carrinho multi-unidade',
      trust2Desc: 'Combine cabanas por capacidade e experiências por horário em um só pedido.',
      trust3Title: '3. Atendimento oficial BioTour',
      trust3Desc: 'Dúvidas antes de reservar? Fale com o WhatsApp oficial da BioTour.',
      btnViewBook: 'Ver detalhes e reservar',
      btnCheckout: 'Reservar / Pagar',
      btnLogin: 'Entrar',
      btnRegisterPyme: 'Cadastrar meu negócio',
      footerDesc: 'Plataforma de turismo rural e experiências da Província de Biobío.',
      footerCoverage: 'Cobertura nas 14 comunas da Província de Biobío',
      allDistricts: 'Todas as comunas (14)',
      allExperiences: 'Todas as experiências e serviços',
      featuredBadge: 'Destaque',
      featuredBiobio: 'Destaque Biobío',
      viewDestination: 'Ver destino →',
      fromPriceNight: 'A partir de',
      perNight: '/ noite',
      perDay: '/ dia',
      navAbout: 'Sobre nós',
      aboutTitle: 'Sobre a BioTour',
      aboutSub: 'Santa Bárbara & Província de Biobío · Nossa identidade',
      aboutBadge: 'Região de Biobío · Chile',
      aboutP1: 'A BioTour nasce na Região de Biobío, às margens do rio que lhe dá nome. Este território, e em especial a comuna de Santa Bárbara, é a nossa raiz e o ponto de partida deste projeto; o lugar que impulsionou a criação da BioTour e faz parte essencial da sua identidade.',
      aboutP2: 'Buscamos promover e dar visibilidade aos destinos da região, valorizando sua riqueza natural, cultural e humana, com uma clara projeção de expansão para outros destinos do país. Nosso propósito é crescer, conectar territórios e posicionar o Chile como um destino atraente internacionalmente.',
      aboutP3: 'Aspiramos a nos tornar uma agência de turismo de alcance nacional e internacional, capaz de conectar viajantes do mundo todo à diversidade natural e turística do Chile, acompanhando também os chilenos na descoberta de novos destinos no exterior com proximidade, profissionalismo e identidade.',
      searchPlaceholder: 'Buscar por nome do empreendimento, comuna ou serviço (ex: Huicaleifu, ofurô, Salto del Laja)...',
      pay5050: 'Pagamento 100% na reserva',
      pay100: 'Pagamento 100% na reserva',
      backToCatalog: '← Voltar ao catálogo',
      optionsTitle: 'Opções e unidades disponíveis',
      onlyInquiry: 'Apenas consulta',
      vitrinaBadge: 'Vitrine informativa · Sem reserva online',
      vitrinaHeading: 'Contato direto com o anfitrião',
      askWhatsApp: 'Consultar pelo WhatsApp ↗',
      reviewsTitle: 'Avaliações verificadas BioTour',
      googleRatingTitle: 'Avaliação no Google',
      cartPayCta: 'Pagar →',
      cartSummaryTitle: 'Resumo da sua reserva',
      cartServiceOne: 'serviço',
      cartServiceMany: 'serviços',
      asistModalTitle: 'Orientamos você em 3 cliques',
      asistStep1: '1. O que busca',
      asistStep2: '2. Orçamento',
      asistStep3: '3. Acessibilidade',
      asistQ1: 'O que você está procurando no Biobío?',
      asistOptStays: 'Hospedagens (cabanas, hotéis, pousadas, campings)',
      asistOptExp: 'Todas as Experiências e Serviços',
      asistOrCat: 'Ou escolha uma categoria de experiência ou serviço:',
      asistQ2: 'Qual é o seu orçamento aproximado?',
      asistUpTo: 'Até',
      asistNoBudget: 'Sem limite de orçamento',
      asistBack: '← Voltar',
      asistQ3: 'Precisa de alguma facilidade de acesso?',
      asistQ3Hint: 'Opcional: marque uma ou mais opções se precisar.',
      asistAcc1: 'Acesso sem escadas',
      asistAcc2: 'Banheiro acessível no local',
      asistAcc3: 'Estacionamento próximo no local',
      asistApply: 'Ver recomendações',
      asistToast: 'Mostrando recomendações conforme suas preferências.'
    }
  };

  function t(key) {
    const lang = I18N[appState.lang] || I18N.es;
    return lang[key] || I18N.es[key] || key;
  }

  function loadSessionUser() {
    try {
      const raw = global.sessionStorage && global.sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_err) {
      return null;
    }
  }

  function saveSessionUser(user) {
    try {
      if (global.sessionStorage) {
        if (user) {
          const { password: _omitPassword, ...safeUser } = user;
          global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        } else {
          global.sessionStorage.removeItem(SESSION_KEY);
        }
      }
    } catch (_err) {}
  }

  const appState = {
    lang: 'es',
    currentUser: loadSessionUser(),
    pendingAuthRedirect: null,
    authModalTab: 'login',
    authPromptNote: '',
    activeRole: 'cliente',
    empId: 'emp-huicaleifu',
    empTab: 'calendario',
    empResFilter: '',
    empResSearch: '',
    viajeroTab: 'reservas',
    adminTab: 'hoy',
    adminSubTab: {
      catalogo: 'moderacion',
      ventas: 'movimientos',
      red: 'afiliaciones'
    },
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    calUnitId: 'all',
    calSlot: 'Día completo',
    // En celular la grilla mensual no se lee ("Ca…"): se abre la Agenda por defecto.
    calViewMode: global.matchMedia && global.matchMedia('(max-width: 640px)').matches ? 'agenda' : 'mes',
    calShowHorariosEditor: false,
    calSelectedDate: isoOffset(0),
    calAgendaFilter: 'todos',
    calBlockDate: isoOffset(2),
    empMediaSection: 'alojamiento',
    empShowRuleBuilder: false,
    empRailMobileOpen: false,
    filters: {
      modalidad: 'alojamiento',
      comuna: 'Todas',
      categoria: 'Todas',
      modoOperacion: 'todos',
      tipoEvento: 'Todos',
      personas: 0,
      presupuestoMax: 0,
      accesibilidad: 'Ninguna',
      fechaInicio: isoOffset(3),
      fechaFin: isoOffset(5),
      fechaDia: isoOffset(3),
      fromAssistant: false
    },
    assistant: {
      step: 1,
      categoria: 'Todas',
      presupuestoMax: 0,
      accesibilidad: 'Ninguna'
    },
    booking: {
      fichaId: null,
      step: 1,
      fechaInicio: '',
      fechaFin: '',
      cartItems: [],
      unitSlotDraft: {},
      unitPaxDraft: {},
      cuponCodigo: '',
      cuponResult: null,
      clienteNombre: '',
      clienteEmail: '',
      clienteTelefono: '',
      notas: '',
      aceptoTerminos: false,
      expiraTransferenciaEn: null,
      createdReserva: null
    },
    galleryModal: {
      fichaId: null,
      section: 'todas',
      index: 0
    },
    directContact: {
      fichaId: null,
      canal: 'WhatsApp',
      result: null
    },
    wizard: {
      step: 1,
      servicios: ['alojamiento'],
      metodosFechas: ['cuaderno'],
      tarifaBaja: 75000,
      tarifaDiaPersona: 22000,
      reglasPrecio: [],
      showRuleBuilder: false
    },
    adminFilters: {
      modHistoryFilter: 'todos',
      movEmpFilter: 'Todos',
      dirComuna: 'Todas',
      dirEmp: 'Todos',
      dirCanal: 'Todos',
      auditQuery: ''
    }
  };

  let checkoutTimerHandle = null;
  function stopCheckoutTimer() {
    if (checkoutTimerHandle) {
      clearInterval(checkoutTimerHandle);
      checkoutTimerHandle = null;
    }
  }

  /* ---------- Guardia de carrusel y vista previa de video ---------- */
  const cardCarouselIndexMap = new Map();
  let activePreviewVideo = null;
  let activePreviewWrap = null;
  let hoverPreviewTimer = null;

  function stopActivePreviewVideo() {
    if (hoverPreviewTimer) {
      clearTimeout(hoverPreviewTimer);
      hoverPreviewTimer = null;
    }
    if (activePreviewVideo) {
      try {
        activePreviewVideo.pause();
        activePreviewVideo.currentTime = 0;
      } catch (_err) {}
      activePreviewVideo = null;
    }
    if (activePreviewWrap) {
      activePreviewWrap.classList.remove('active');
      activePreviewWrap = null;
    }
  }

  /* ---------- Utilidades UI ---------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function infoTip(text) {
    const safe = escapeHtml(text);
    return `<span class="info-tip-wrap"><button type="button" class="info-tip-btn" aria-label="${safe}">i</button><span class="info-tip-bubble" role="tooltip">${safe}</span></span>`;
  }

  function formatCLP(amount) {
    const val = Math.round(Number(amount) || 0);
    return (val < 0 ? '-$' : '$') + Math.abs(val).toLocaleString('es-CL');
  }

  function formatDateLabel(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const raw = String(iso);
    const d = new Date(raw.length === 10 ? raw + 'T12:00:00' : raw);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatCompactDateRange(startIso, endIso) {
    if (!startIso) return '—';
    if (!endIso || startIso === endIso) return formatDateLabel(startIso);
    const d1 = new Date(startIso.length === 10 ? startIso + 'T12:00:00' : startIso);
    const d2 = new Date(endIso.length === 10 ? endIso + 'T12:00:00' : endIso);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return `${formatDateLabel(startIso)} – ${formatDateLabel(endIso)}`;
    const day1 = d1.getDate();
    const day2 = d2.getDate();
    const month1 = d1.toLocaleDateString('es-CL', { month: 'short' }).replace(/\.$/, '');
    const month2 = d2.toLocaleDateString('es-CL', { month: 'short' }).replace(/\.$/, '');
    if (d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()) {
      return `${day1}–${day2} ${month2} ${d2.getFullYear()}`;
    }
    if (d1.getFullYear() === d2.getFullYear()) {
      return `${day1} ${month1} – ${day2} ${month2} ${d2.getFullYear()}`;
    }
    return `${day1} ${month1} ${d1.getFullYear()} – ${day2} ${month2} ${d2.getFullYear()}`;
  }

  function sanitizePhoneForWhatsApp(phone) {
    return String(phone || '').replace(/[^\d]/g, '');
  }

  function copyToClipboard(text, successMsg = 'Copiado al portapapeles.') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_err) {
      showToast('No fue posible copiar automáticamente.', true);
    }
    ta.remove();
  }

  function showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 4400);
  }

  function showUndoToast(message, undoFn) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast toast-undo';
    const txt = document.createElement('span');
    txt.textContent = message;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo-btn';
    btn.textContent = 'Deshacer';
    let done = false;
    btn.addEventListener('click', async () => {
      if (done) return;
      done = true;
      el.remove();
      try {
        await undoFn();
      } catch (err) {
        showToast(err && err.message ? err.message : 'No se pudo deshacer.', true);
      }
    });
    el.appendChild(txt);
    el.appendChild(btn);
    container.appendChild(el);
    setTimeout(() => {
      if (!done) el.remove();
    }, 7000);
  }

  // Sanitización OWASP anti-CSV Formula Injection + formato Excel Chile (UTF-8 BOM + ';')
  function sanitizeCsvCell(raw) {
    let str = String(raw == null ? '' : raw).replace(/\r?\n|\t/g, ' ').trim();
    if (/^[=+\-@]/.test(str)) str = "'" + str;
    if (str.includes(';') || str.includes('"')) {
      str = '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportSheetToCsv(filename, headers, rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      showToast('No hay registros para exportar con los filtros actuales.', true);
      return;
    }
    const lines = [
      headers.map(sanitizeCsvCell).join(';'),
      ...rows.map((r) => r.map(sanitizeCsvCell).join(';'))
    ];
    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Archivo ${filename} exportado (${rows.length} filas).`);
  }

  function matchesPeriodFilter(dateIso, periodKey) {
    if (!periodKey || periodKey === 'all') return true;
    if (!dateIso) return true;
    const tMs = Date.parse(dateIso);
    if (Number.isNaN(tMs)) return true;
    const days = periodKey === '30d' ? 30 : periodKey === '90d' ? 90 : 36500;
    return Date.now() - tMs <= days * 86400000;
  }

  function paginateSlice(items, pageKey, sizeKey) {
    const fState = appState.adminFilters;
    const pageSize = Number(fState[sizeKey]) || 20;
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    let page = Number(fState[pageKey]) || 1;
    if (page < 1) page = 1;
    if (page > totalPages) page = totalPages;
    fState[pageKey] = page;
    fState[sizeKey] = pageSize;
    const start = (page - 1) * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      page,
      pageSize,
      total,
      totalPages,
      from: total === 0 ? 0 : start + 1,
      to: Math.min(total, start + pageSize)
    };
  }

  function renderPaginationBar(meta, prefix) {
    return `
      <div class="sheet-pagination" data-pg-prefix="${escapeHtml(prefix)}">
        <span class="field-hint" style="font-size:0.82rem;">Mostrando ${meta.from}–${meta.to} de ${meta.total}</span>
        <div class="sheet-pagination-controls">
          <label class="field-hint" style="font-size:0.82rem; display:inline-flex; align-items:center; gap:6px;">
            Filas:
            <select id="${escapeHtml(prefix)}-pg-size" class="sheet-select" style="min-height:32px; padding:2px 8px;">
              ${[20, 50, 100].map((n) => `<option value="${n}" ${meta.pageSize === n ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="btn btn-outline btn-xs" id="${escapeHtml(prefix)}-pg-prev" ${meta.page <= 1 ? 'disabled' : ''}>&larr; Anterior</button>
          <span class="field-hint" style="font-size:0.82rem; font-weight:700;">Pág. ${meta.page} / ${meta.totalPages}</span>
          <button type="button" class="btn btn-outline btn-xs" id="${escapeHtml(prefix)}-pg-next" ${meta.page >= meta.totalPages ? 'disabled' : ''}>Siguiente &rarr;</button>
        </div>
      </div>
    `;
  }

  function bindPaginationEvents(prefix, pageKey, sizeKey) {
    const fState = appState.adminFilters;
    const sizeEl = document.getElementById(`${prefix}-pg-size`);
    const prevEl = document.getElementById(`${prefix}-pg-prev`);
    const nextEl = document.getElementById(`${prefix}-pg-next`);
    if (sizeEl) {
      sizeEl.addEventListener('change', (e) => {
        fState[sizeKey] = Number(e.target.value) || 20;
        fState[pageKey] = 1;
        renderAdminPanel();
      });
    }
    if (prevEl) {
      prevEl.addEventListener('click', () => {
        fState[pageKey] = Math.max(1, (Number(fState[pageKey]) || 1) - 1);
        renderAdminPanel();
      });
    }
    if (nextEl) {
      nextEl.addEventListener('click', () => {
        fState[pageKey] = (Number(fState[pageKey]) || 1) + 1;
        renderAdminPanel();
      });
    }
  }

  function renderSvgDonutChart(segments, centerValue, centerLabel) {
    const total = segments.reduce((acc, s) => acc + (Number(s.value) || 0), 0);
    const r = 42;
    const c = 2 * Math.PI * r;
    let offset = 0;
    const arcs =
      total === 0
        ? `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#e4e2d5" stroke-width="16"></circle>`
        : segments
            .filter((s) => s.value > 0)
            .map((s) => {
              const frac = s.value / total;
              const dash = frac * c;
              const arc = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${escapeHtml(s.color)}" stroke-width="16" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)"></circle>`;
              offset += dash;
              return arc;
            })
            .join('');
    return `
      <div class="svg-donut-wrap">
        <svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label="${escapeHtml(centerLabel)}">
          ${arcs}
          <text x="60" y="57" text-anchor="middle" font-size="18" font-weight="800" fill="#212c02">${escapeHtml(String(centerValue))}</text>
          <text x="60" y="73" text-anchor="middle" font-size="9.5" font-weight="700" fill="#5b6346">${escapeHtml(centerLabel)}</text>
        </svg>
        <div class="svg-donut-legend">
          ${segments
            .map(
              (s) => `<div class="svg-legend-item"><span class="svg-legend-dot" style="background:${escapeHtml(s.color)};"></span><span>${escapeHtml(s.label)}</span><strong>${s.value}</strong></div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderSvgRevenueBars(items) {
    const maxVal = Math.max(1, ...items.map((x) => Number(x.value) || 0));
    const barW = 54;
    const gap = 36;
    const padX = 24;
    const chartH = 110;
    const width = padX * 2 + items.length * barW + Math.max(0, items.length - 1) * gap;
    const bars = items
      .map((item, idx) => {
        const val = Number(item.value) || 0;
        const h = Math.max(6, Math.round((val / maxVal) * (chartH - 22)));
        const x = padX + idx * (barW + gap);
        const y = chartH - h;
        return `
          <g>
            <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${escapeHtml(item.color)}"></rect>
            <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#212c02">${escapeHtml(item.shortVal || formatCLP(val))}</text>
            <text x="${x + barW / 2}" y="${chartH + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4f583c">${escapeHtml(item.label)}</text>
          </g>
        `;
      })
      .join('');
    return `<svg viewBox="0 0 ${width} ${chartH + 26}" class="svg-bar-chart" role="img" aria-label="Ingresos propios BioTour">${bars}</svg>`;
  }

  // Confirmación propia (no usa window.confirm, que algunos entornos bloquean).
  // Devuelve Promise<boolean>. opts: { okLabel, cancelLabel, danger }
  function showConfirmDialog(message, opts = {}) {
    return new Promise((resolve) => {
      const okLabel = opts.okLabel || 'Confirmar';
      const cancelLabel = opts.cancelLabel || 'Cancelar';
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.style.cssText = 'position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); z-index:9999;';
      backdrop.innerHTML = `
        <div class="modal-box" style="max-width:440px; background:#fff; border-radius:14px; padding:20px;">
          <p style="margin:0 0 16px; font-size:0.96rem; line-height:1.5;">${escapeHtml(message)}</p>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" data-confirm-cancel>${escapeHtml(cancelLabel)}</button>
            <button type="button" class="btn ${opts.danger ? 'btn-danger' : 'btn-forest'} btn-sm" data-confirm-ok>${escapeHtml(okLabel)}</button>
          </div>
        </div>`;
      const done = (val) => { backdrop.remove(); resolve(val); };
      backdrop.querySelector('[data-confirm-ok]').addEventListener('click', () => done(true));
      backdrop.querySelector('[data-confirm-cancel]').addEventListener('click', () => done(false));
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) done(false); });
      document.body.appendChild(backdrop);
    });
  }

  // Prompt propio. Devuelve Promise<string|null> (null si cancela).
  function showPromptDialog(message, defaultValue = '') {
    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.style.cssText = 'position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); z-index:9999;';
      backdrop.innerHTML = `
        <div class="modal-box" style="max-width:440px; background:#fff; border-radius:14px; padding:20px;">
          <p style="margin:0 0 10px; font-size:0.96rem; line-height:1.5;">${escapeHtml(message)}</p>
          <input type="text" class="confirm-prompt-input" value="${escapeHtml(defaultValue)}" style="width:100%; margin-bottom:14px;">
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" data-prompt-cancel>Cancelar</button>
            <button type="button" class="btn btn-forest btn-sm" data-prompt-ok>Guardar</button>
          </div>
        </div>`;
      const input = backdrop.querySelector('.confirm-prompt-input');
      const done = (val) => { backdrop.remove(); resolve(val); };
      backdrop.querySelector('[data-prompt-ok]').addEventListener('click', () => done(input.value));
      backdrop.querySelector('[data-prompt-cancel]').addEventListener('click', () => done(null));
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) done(null); });
      document.body.appendChild(backdrop);
      setTimeout(() => input.focus(), 50);
    });
  }

  // Solicitud de reprogramación por el viajero: elige nueva fecha (y motivo opcional).
  // Devuelve Promise<{fecha, motivo}|null> (null si cancela).
  function showRescheduleDialog(reserva) {
    return new Promise((resolve) => {
      const hoy = new Date().toISOString().slice(0, 10);
      const actual = (reserva && reserva.fechaInicio) || hoy;
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.style.cssText = 'position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); z-index:9999; padding:16px;';
      backdrop.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="resch-dlg-title" style="max-width:460px; width:100%; background:#fff; border-radius:14px; padding:20px;">
          <h3 id="resch-dlg-title" style="margin:0 0 6px; font-size:1.1rem;">Solicitar reprogramación</h3>
          <p class="field-hint" style="margin:0 0 14px; line-height:1.5;">Propón una nueva fecha de inicio. El prestador debe aceptarla; mientras tanto, tu reserva mantiene la fecha actual (${formatDateLabel(actual)}). No implica cancelación ni reembolso.</p>
          <div class="field"><label for="resch-fecha">Nueva fecha de inicio *</label><input type="date" id="resch-fecha" min="${hoy}" value="${actual > hoy ? actual : hoy}" style="width:100%;"></div>
          <div class="field"><label for="resch-motivo">Motivo (opcional)</label><textarea id="resch-motivo" rows="2" placeholder="Cuéntale al prestador por qué necesitas mover la fecha" style="width:100%;"></textarea></div>
          <div class="resch-error" role="alert" style="display:none; color:#b42318; font-size:0.85rem; margin-bottom:8px;"></div>
          <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-resch-cancel>Volver</button>
            <button type="button" class="btn btn-forest btn-sm" data-resch-ok>Enviar solicitud</button>
          </div>
        </div>`;
      const fechaEl = backdrop.querySelector('#resch-fecha');
      const motivoEl = backdrop.querySelector('#resch-motivo');
      const errEl = backdrop.querySelector('.resch-error');
      const done = (val) => { backdrop.remove(); resolve(val); };
      backdrop.querySelector('[data-resch-ok]').addEventListener('click', () => {
        const fecha = fechaEl.value;
        if (!fecha) { errEl.textContent = 'Elige una nueva fecha.'; errEl.style.display = 'block'; return; }
        if (fecha < hoy) { errEl.textContent = 'La fecha no puede ser anterior a hoy.'; errEl.style.display = 'block'; return; }
        if (fecha === (reserva && reserva.fechaInicio)) { errEl.textContent = 'Esa es la misma fecha actual; elige otra.'; errEl.style.display = 'block'; return; }
        done({ fecha, motivo: motivoEl.value });
      });
      backdrop.querySelector('[data-resch-cancel]').addEventListener('click', () => done(null));
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) done(null); });
      document.body.appendChild(backdrop);
      setTimeout(() => fechaEl.focus(), 50);
    });
  }

  // Rechazo de una reserva pendiente: exige confirmar y elegir un motivo, que se informa al viajero.
  // Devuelve Promise<string|null> con el motivo (null si se cancela).
  const MOTIVOS_RECHAZO = [
    'No recibí la transferencia del pago',
    'El comprobante no corresponde o es ilegible',
    'El monto transferido no coincide con el total de la reserva',
    'Sin disponibilidad real para esas fechas'
  ];
  function showRejectReservaDialog(reserva) {
    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.style.cssText = 'position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); z-index:9999; padding:16px;';
      const quien = reserva ? `${reserva.clienteNombre || 'el viajero'} (${reserva.codigo || ''})` : 'el viajero';
      backdrop.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="reject-dlg-title" style="max-width:460px; width:100%; background:#fff; border-radius:14px; padding:20px;">
          <h3 id="reject-dlg-title" style="margin:0 0 6px; font-size:1.1rem;">¿Rechazar esta reserva?</h3>
          <p class="field-hint" style="margin:0 0 14px; line-height:1.5;">Se liberará la fecha y se avisará a ${escapeHtml(quien)} con el motivo que elijas. Esta acción no se puede deshacer.</p>
          <fieldset style="border:none; margin:0 0 10px; padding:0; display:grid; gap:8px;">
            <legend style="font-weight:700; font-size:0.9rem; margin-bottom:6px;">Motivo *</legend>
            ${MOTIVOS_RECHAZO.map((m) => `<label style="display:flex; gap:8px; align-items:flex-start; font-size:0.9rem;"><input type="radio" name="reject-motivo" value="${escapeHtml(m)}"> ${escapeHtml(m)}</label>`).join('')}
            <label style="display:flex; gap:8px; align-items:flex-start; font-size:0.9rem;"><input type="radio" name="reject-motivo" value="__otro"> Otro motivo</label>
          </fieldset>
          <textarea class="reject-detalle" rows="2" placeholder="Detalle para el viajero (obligatorio si eliges «Otro motivo»)" style="width:100%; margin-bottom:6px;"></textarea>
          <div class="reject-error" role="alert" style="display:none; color:#b42318; font-size:0.85rem; margin-bottom:8px;"></div>
          <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-reject-cancel>Volver</button>
            <button type="button" class="btn btn-danger btn-sm" data-reject-ok>Rechazar reserva</button>
          </div>
        </div>`;
      const errEl = backdrop.querySelector('.reject-error');
      const detalleEl = backdrop.querySelector('.reject-detalle');
      const onKey = (e) => { if (e.key === 'Escape') done(null); };
      const done = (val) => { document.removeEventListener('keydown', onKey); backdrop.remove(); resolve(val); };
      backdrop.querySelector('[data-reject-ok]').addEventListener('click', () => {
        const sel = backdrop.querySelector('input[name="reject-motivo"]:checked');
        const detalle = detalleEl.value.trim();
        if (!sel) { errEl.textContent = 'Elige un motivo.'; errEl.style.display = 'block'; return; }
        if (sel.value === '__otro' && !detalle) { errEl.textContent = 'Describe el motivo para el viajero.'; errEl.style.display = 'block'; detalleEl.focus(); return; }
        const base = sel.value === '__otro' ? detalle : sel.value;
        done(sel.value !== '__otro' && detalle ? `${base}. ${detalle}` : base);
      });
      backdrop.querySelector('[data-reject-cancel]').addEventListener('click', () => done(null));
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) done(null); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(backdrop);
      setTimeout(() => backdrop.querySelector('[data-reject-cancel]').focus(), 50);
    });
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.querySelectorAll('video').forEach((v) => {
        try {
          v.pause();
        } catch (_err) {}
      });
      el.classList.remove('open');
      if (id === 'modal-booking-cart' && document.getElementById('view-ficha-detalle')?.classList.contains('active')) {
        renderFichaDetailView();
      }
    }
  }

  async function hydrateIdbMedia(rootEl) {
    const scope = rootEl || document;
    const nodes = scope.querySelectorAll('[data-idb-key]');
    for (const node of nodes) {
      const key = node.getAttribute('data-idb-key');
      if (!key) continue;
      const url = await Store.getMediaBlobUrl(key);
      if (url) {
        if (node.tagName === 'VIDEO' || node.tagName === 'IMG') {
          node.src = url;
        } else if (node.tagName === 'A') {
          node.href = url;
        }
      }
    }
  }

  async function openFilePreview(title, fileMeta) {
    const titleEl = document.getElementById('preview-title');
    const bodyEl = document.getElementById('preview-body');
    titleEl.textContent = title || 'Vista de archivo';

    let resolvedUrl = null;
    if (fileMeta && fileMeta.blobKey) {
      resolvedUrl = await Store.getMediaBlobUrl(fileMeta.blobKey);
    } else if (fileMeta && (fileMeta.previewUrl || fileMeta.src)) {
      resolvedUrl = fileMeta.previewUrl || fileMeta.src;
    }

    if (!resolvedUrl && fileMeta && fileMeta.mimeType === 'application/json') {
      // Pago en línea: no hay archivo que mostrar.
      bodyEl.innerHTML = `<p style="margin:0;"><strong>${escapeHtml(fileMeta.fileName || 'Pago en línea')}</strong></p><p class="field-hint">Registrado el ${new Date(fileMeta.uploadedAt).toLocaleString('es-CL')}. Los pagos en línea no llevan comprobante adjunto.</p>`;
      openModal('modal-preview');
      return;
    }

    if (!resolvedUrl) {
      bodyEl.innerHTML = `<div class="notice notice-warn">No se encontró el archivo en el almacenamiento local.</div>`;
      openModal('modal-preview');
      return;
    }

    const mime = (fileMeta && fileMeta.mimeType) || '';
    const isVideo = mime.startsWith('video/') || (fileMeta && fileMeta.tipo === 'video');
    const fileName = (fileMeta && (fileMeta.fileName || fileMeta.titulo)) || 'archivo';
    const safeUrl = typeof resolvedUrl === 'string' && /^(blob:|\/|\.\/assets\/|https:\/\/)/i.test(resolvedUrl) ? resolvedUrl : '';
    bodyEl.textContent = '';
    if (!safeUrl) {
      const errP = document.createElement('p');
      errP.className = 'field-hint';
      errP.textContent = 'URL de archivo bloqueada por política de seguridad.';
      bodyEl.appendChild(errP);
      openModal('modal-preview');
      return;
    }

    const labelP = document.createElement('p');
    labelP.style.marginTop = '0';
    const strongEl = document.createElement('strong');
    strongEl.textContent = isVideo ? 'Video: ' : mime === 'application/pdf' ? 'Archivo PDF: ' : 'Archivo: ';
    labelP.appendChild(strongEl);
    labelP.appendChild(document.createTextNode(fileName));
    bodyEl.appendChild(labelP);

    if (isVideo) {
      const vid = document.createElement('video');
      vid.controls = true;
      vid.autoplay = true;
      vid.style.cssText = 'width:100%; max-height:460px; border-radius:10px; background:#000;';
      vid.src = safeUrl;
      bodyEl.appendChild(vid);
    } else if (mime === 'application/pdf') {
      const iframe = document.createElement('iframe');
      iframe.src = safeUrl;
      iframe.title = fileName;
      iframe.setAttribute('sandbox', 'allow-downloads');
      iframe.style.cssText = 'width:100%; height:440px; border:1px solid var(--borde); border-radius:10px;';
      bodyEl.appendChild(iframe);
      const wrap = document.createElement('div');
      wrap.style.marginTop = '12px';
      const link = document.createElement('a');
      link.href = safeUrl;
      link.download = fileName;
      link.className = 'btn btn-forest btn-sm';
      link.textContent = 'Descargar PDF';
      wrap.appendChild(link);
      bodyEl.appendChild(wrap);
    } else {
      const img = document.createElement('img');
      img.src = safeUrl;
      img.alt = fileName;
      img.style.cssText = 'width:100%; max-height:520px; object-fit:contain; border-radius:10px; border:1px solid var(--borde); background:#141908;';
      bodyEl.appendChild(img);
    }
    openModal('modal-preview');
  }

  /* ========================================================================
     MOTOR DE GUÍA INTERACTIVA PASO A PASO (TourEngine)
     ======================================================================== */
  const TOURS = {
    cliente: [
      {
        selector: '[data-tour="client-search"]',
        title: '1. Busca Hospedajes o Experiencias',
        desc: 'Alterna entre Hospedajes y Experiencias y servicios en las 14 comunas del Biobío, filtrando por fecha y disponibilidad real.'
      },
      {
        selector: '[data-tour="client-portada"]',
        title: '2. Portada Destacada dinámica',
        desc: 'Explora los destinos destacados de la provincia con rotación suave y acceso directo a cada ficha comercial.'
      },
      {
        selector: '[data-tour="client-assistant"]',
        title: '3. Orientación rápida en 3 clics',
        desc: 'Responde 3 preguntas simples (experiencia, presupuesto y accesibilidad física) para recibir recomendaciones precisas.'
      },
      {
        selector: '[data-tour="client-catalog"]',
        title: '4. Ficha Única, Carrito Flotante y Formalización',
        desc: 'En emprendimientos formalizados arma tu carrito (siempre visible en el menú) y págalo en línea tras iniciar sesión; en vitrinas sin formalizar contacta directo por WhatsApp.'
      },
      {
        selector: '[data-tour="client-trust"]',
        title: '5. Asistencia oficial BioTour',
        desc: 'Si necesitas resolver dudas antes de reservar, las consultas se canalizan al WhatsApp oficial de BioTour.'
      }
    ],
    // Un paso por pestaña, en el mismo orden y con el mismo nombre que en el panel.
    // descVitrina: texto para quien no ha iniciado actividades; soloFormalizado: ese perfil no ve la pestaña.
    emprendedor: [
      {
        selector: '[data-tour="emp-wizard"]',
        title: 'Personaliza tu panel',
        desc: 'Indica qué ofreces, cómo llevas tus fechas y tus tarifas. Puedes cambiarlo cuando quieras.'
      },
      {
        empTab: 'calendario',
        selector: '[data-emp-tab="calendario"]',
        title: 'Calendario',
        desc: 'Toca una fecha para ver sus reservas. Usa "Bloquear" si una unidad no está disponible y "Cerrar día" si no vas a atender.',
        descVitrina: 'Toca una fecha y usa "+ Tel/WA" para anotar las reservas que recibes por teléfono o WhatsApp. Usa "Cerrar día" si no vas a atender.'
      },
      {
        empTab: 'reservas',
        soloFormalizado: true,
        selector: '[data-emp-tab="reservas"]',
        title: 'Reservas',
        desc: 'Las reservas pagadas en línea se confirman solas. Si el viajero paga por transferencia, revisa su comprobante y aprueba el pago. También respondes cambios de fecha y registras devoluciones.'
      },
      {
        empTab: 'oferta',
        selector: '[data-emp-tab="oferta"]',
        title: 'Mi Oferta',
        desc: 'Agrega tus hospedajes y experiencias con su precio, capacidad y cantidad. También puedes sumar servicios adicionales.'
      },
      {
        empTab: 'ficha',
        selector: '[data-emp-tab="ficha"]',
        title: 'Galería',
        desc: 'Sube las fotos de tu emprendimiento. BioTour las revisa antes de publicarlas, en un máximo de 24 horas.'
      },
      {
        empTab: 'resenas',
        selector: '[data-emp-tab="resenas"]',
        title: 'Reseñas',
        desc: 'Lee y responde las evaluaciones de tus visitantes. El número en la pestaña indica cuántas faltan por responder.'
      },
      {
        empTab: 'marketing',
        selector: '[data-emp-tab="marketing"]',
        title: 'Marketing',
        desc: 'Revisa los ingresos y egresos de tus reservas. Según tu plan, también tendrás estadísticas, cupones y videos.',
        descVitrina: 'Revisa cómo le va a tu publicación. Las herramientas disponibles dependen de tu plan.'
      },
      {
        empTab: 'suscripcion',
        selector: '[data-emp-tab="suscripcion"]',
        title: 'Mi Plan',
        desc: 'Mira cuándo vence tu plan. Para renovarlo o cambiarlo, transfiere y sube tu comprobante.'
      },
      {
        empTab: 'configuracion',
        selector: '[data-emp-tab="configuracion"]',
        title: 'Configuración',
        desc: 'Revisa tu cuenta bancaria y tu política de cancelación, y conecta Google Calendar para ver ahí tus reservas.',
        descVitrina: 'Edita la descripción y la tarifa que ven los viajeros. Aquí también encuentras el enlace para formalizar tu negocio.'
      }
    ],
    admin: [
      {
        adminTab: 'hoy',
        selector: '[data-tour="admin-hoy"]',
        title: '1. Hoy: Ingresos BioTour y Urgencias',
        desc: 'Monitorea en 10 segundos los ingresos propios de BioTour (suscripciones + Portada 15d), cobertura de 14 comunas y la cola de urgencias activas.'
      },
      {
        adminTab: 'pymes',
        adminSubTab: 'directorio',
        selector: '[data-tour="admin-movimientos"]',
        title: '2. Emprendimientos (Hoja de cálculo + Excel)',
        desc: 'Busca, filtra, agrupa por Comuna/Plan/Tipo, gestiona solicitudes de afiliación y exporta a Excel (.csv) sin exponer montos privados de ventas.'
      },
      {
        adminTab: 'calidad',
        adminSubTab: 'moderacion',
        selector: '[data-tour="admin-moderacion"]',
        title: '3. Calidad: Moderación 24 h, Permanencia y Evaluaciones',
        desc: 'Alterna entre vista con miniaturas o solo tabla para validar fotos en 24 h (con Deshacer), suspende o reactiva negocios con aviso automático por correo, y filtra/agrupa evaluaciones y Lista Negra con paginación.'
      },
      {
        adminTab: 'comercial',
        adminSubTab: 'suscripciones',
        selector: '[data-tour="admin-planes"]',
        title: '4. Comercial: Suscripciones, Portada 15d y Videos',
        desc: 'Aprueba suscripciones, activa Portada Destacada 15d, exporta ingresos propios BioTour y gestiona entregables Plan 2, cupones y WhatsApp.'
      },
      {
        adminTab: 'reportes',
        selector: '[data-tour="admin-reportes"]',
        title: '5. Cobertura 14 Comunas y Bitácora de Auditoría',
        desc: 'Identifica comunas con 0 cobertura para captación comercial y revisa o exporta la bitácora de auditoría por período.'
      },
      {
        adminTab: 'config',
        selector: '[data-tour="admin-config"]',
        title: '6. Configuración Global y Cloud Supabase',
        desc: 'Edita en un solo lugar la cuenta bancaria oficial BioTour, precios/topes de los 3 planes, categorías del portal y diagnóstico Supabase.'
      }
    ]
  };

  const TourEngine = {
    active: false,
    role: 'cliente',
    index: 0,
    currentSelector: null,
    _rafPending: false,

    steps() {
      const steps = TOURS[this.role] || [];
      if (this.role !== 'emprendedor') return steps;
      const tabReservas = document.querySelector('[data-emp-tab="reservas"]');
      const esVitrina = Boolean(tabReservas) && tabReservas.style.display === 'none';
      return steps
        .filter((s) => !(esVitrina && s.soloFormalizado))
        .map((s, i) => ({ ...s, title: `${i + 1}. ${s.title}`, desc: (esVitrina && s.descVitrina) || s.desc }));
    },

    async start(role) {
      const targetRole = role || appState.activeRole || 'cliente';
      this.role = targetRole;
      this.index = 0;
      this.active = true;
      if (appState.activeRole !== targetRole) {
        await switchRole(targetRole);
      }
      await this.showCurrentStep();
    },

    stop() {
      this.active = false;
      this.currentSelector = null;
      const layer = document.getElementById('tour-layer');
      if (layer) layer.hidden = true;
    },

    async next() {
      const steps = this.steps();
      if (this.index + 1 >= steps.length) {
        this.stop();
        showToast('Guía interactiva completada.');
        return;
      }
      this.index += 1;
      await this.showCurrentStep();
    },

    async prev() {
      if (this.index <= 0) return;
      this.index -= 1;
      await this.showCurrentStep();
    },

    reposition() {
      if (!this.active || !this.currentSelector || this._rafPending) return;
      this._rafPending = true;
      global.requestAnimationFrame(() => {
        this._rafPending = false;
        if (!this.active || !this.currentSelector) return;
        const target = document.querySelector(this.currentSelector);
        this.positionOverlay(target);
      });
    },

    async showCurrentStep() {
      const steps = this.steps();
      const step = steps[this.index];
      if (!step) {
        this.stop();
        return;
      }

      if (this.role === 'emprendedor' && step.empTab && appState.empTab !== step.empTab) {
        appState.empTab = step.empTab;
        await renderEmprendedorPanel();
      } else if (this.role === 'admin' && step.adminTab) {
        const needsTab = appState.adminTab !== step.adminTab;
        const needsSub = step.adminSubTab && appState.adminSubTab[step.adminTab] !== step.adminSubTab;
        if (needsTab || needsSub) {
          appState.adminTab = step.adminTab;
          if (step.adminSubTab) appState.adminSubTab[step.adminTab] = step.adminSubTab;
          await renderAdminPanel();
        }
      }

      this.currentSelector = step.selector;
      const layer = document.getElementById('tour-layer');
      layer.hidden = false;
      document.getElementById('tour-step-counter').textContent = `Paso ${this.index + 1} de ${steps.length}`;
      document.getElementById('tour-step-title').textContent = step.title;
      document.getElementById('tour-step-desc').textContent = step.desc;

      const prevBtn = document.getElementById('tour-btn-prev');
      const nextBtn = document.getElementById('tour-btn-next');
      prevBtn.style.display = this.index === 0 ? 'none' : 'inline-flex';
      nextBtn.textContent = this.index === steps.length - 1 ? 'Finalizar' : 'Siguiente';

      const target = document.querySelector(step.selector);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'center' });
        global.requestAnimationFrame(() => {
          this.positionOverlay(target);
          setTimeout(() => this.reposition(), 80);
        });
      } else {
        this.positionOverlay(null);
      }
    },

    positionOverlay(target) {
      if (!this.active) return;
      const spotlight = document.getElementById('tour-spotlight');
      const popover = document.getElementById('tour-popover');
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (!target) {
        spotlight.style.top = '50%';
        spotlight.style.left = '50%';
        spotlight.style.width = '0px';
        spotlight.style.height = '0px';
        popover.style.top = '20%';
        popover.style.left = `${Math.max(12, (vw - popover.offsetWidth) / 2)}px`;
        return;
      }

      const rect = target.getBoundingClientRect();
      const pad = 6;
      const visTop = Math.max(8, rect.top - pad);
      const visBottom = Math.min(vh - 8, rect.bottom + pad);
      const visLeft = Math.max(8, rect.left - pad);
      const visRight = Math.min(vw - 8, rect.right + pad);
      const width = Math.max(40, visRight - visLeft);
      const height = Math.max(40, visBottom - visTop);

      spotlight.style.top = `${visTop}px`;
      spotlight.style.left = `${visLeft}px`;
      spotlight.style.width = `${width}px`;
      spotlight.style.height = `${height}px`;

      const popW = Math.min(390, vw - 24);
      const popH = popover.offsetHeight || 210;
      let popLeft = visLeft;
      if (popLeft + popW > vw - 12) popLeft = vw - popW - 12;
      popLeft = Math.max(12, popLeft);

      let popTop = visBottom + 14;
      if (popTop + popH > vh - 12) {
        const aboveTop = visTop - popH - 14;
        if (aboveTop >= 12) {
          popTop = aboveTop;
        } else {
          popTop = Math.max(12, vh - popH - 16);
          popLeft = Math.max(12, vw - popW - 16);
        }
      }

      popover.style.top = `${popTop}px`;
      popover.style.left = `${popLeft}px`;
    }
  };

  /* ========================================================================
     HEADER AUTH, IDIOMA Y NOTIFICACIONES
     ======================================================================== */
  function renderHeaderAuthCluster() {
    const el = document.getElementById('header-auth-cluster');
    if (!el) return;
    const u = appState.currentUser;
    const hideEmprendeCtas = Boolean(u && (u.rol === 'admin' || u.rol === 'emprendedor'));
    const navEmprende = document.querySelector('[data-header-nav="emprende"]');
    if (navEmprende) navEmprende.style.display = hideEmprendeCtas ? 'none' : '';
    const footerAffBtn = document.getElementById('btn-footer-affiliate');
    if (footerAffBtn) footerAffBtn.style.display = hideEmprendeCtas ? 'none' : '';
    if (!u) {
      el.innerHTML = `
        <button type="button" class="btn-header-accent" id="btn-header-login">${escapeHtml(t('btnLogin'))}</button>
      `;
      document.getElementById('btn-header-login').addEventListener('click', () => openAuthModal('login', ''));
    } else {
      const roleLabel = u.rol === 'admin' ? 'Admin' : u.rol === 'emprendedor' ? 'PYME' : 'Viajero';
      // Menú desplegable de usuario: evita que "Cerrar sesión" quede fuera de pantalla en celular.
      el.innerHTML = `
        <div class="user-menu-wrap" id="user-menu-wrap">
          <button type="button" class="user-menu-toggle" id="user-menu-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="user-menu">
            <span class="user-menu-name">${escapeHtml(u.nombre)}</span>
            <span class="user-menu-role">${roleLabel}</span>
            <svg class="lang-caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <ul class="user-menu" id="user-menu" role="menu" aria-label="Mi cuenta" hidden>
            ${u.rol === 'viajero' ? `<li role="none"><button type="button" role="menuitem" class="user-menu-item" id="btn-header-go-viajero">Mi Panel</button></li><li role="none"><button type="button" role="menuitem" class="user-menu-item" id="btn-header-my-bookings">Mis reservas</button></li>` : ''}
            ${u.rol === 'emprendedor' ? `<li role="none"><button type="button" role="menuitem" class="user-menu-item" id="btn-header-go-panel">Mi Panel</button></li>` : ''}
            ${u.rol === 'admin' ? `<li role="none"><button type="button" role="menuitem" class="user-menu-item" id="btn-header-go-admin">Panel Admin</button></li>` : ''}
            ${u.rol !== 'viajero' ? `<li role="none"><button type="button" role="menuitem" class="user-menu-item" id="btn-header-go-public">Ver sitio público</button></li>` : ''}
            <li role="none"><button type="button" role="menuitem" class="user-menu-item user-menu-item-danger" id="btn-header-logout">Cerrar sesión</button></li>
          </ul>
        </div>
      `;
      const umWrap = document.getElementById('user-menu-wrap');
      const umToggle = document.getElementById('user-menu-toggle');
      const umMenu = document.getElementById('user-menu');
      const umItems = () => Array.from(umMenu.querySelectorAll('.user-menu-item'));
      const setUserMenuOpen = (open, focusFirst) => {
        umMenu.hidden = !open;
        umToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        umWrap.classList.toggle('open', open);
        if (open && focusFirst) umItems()[0].focus();
      };
      umToggle.addEventListener('click', () => setUserMenuOpen(umMenu.hidden, false));
      umToggle.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setUserMenuOpen(true, true); }
      });
      umMenu.addEventListener('keydown', (e) => {
        const items = umItems();
        const idx = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
        else if (e.key === 'Escape') { setUserMenuOpen(false); umToggle.focus(); }
        else if (e.key === 'Tab') { setUserMenuOpen(false); }
      });
      umMenu.addEventListener('click', (e) => { if (e.target.closest('.user-menu-item')) setUserMenuOpen(false); });
      if (!global.__biotourUserMenuOutside) {
        global.__biotourUserMenuOutside = true;
        document.addEventListener('click', (e) => {
          const wrap = document.getElementById('user-menu-wrap');
          const menu = document.getElementById('user-menu');
          if (wrap && menu && !menu.hidden && !wrap.contains(e.target)) {
            menu.hidden = true;
            wrap.classList.remove('open');
            document.getElementById('user-menu-toggle').setAttribute('aria-expanded', 'false');
          }
        });
      }
      const goPublicBtn = document.getElementById('btn-header-go-public');
      if (goPublicBtn) goPublicBtn.addEventListener('click', () => switchRole('cliente'));
      const myBtn = document.getElementById('btn-header-my-bookings');
      if (myBtn) myBtn.addEventListener('click', openMisReservasModal);
      const goViajeroBtn = document.getElementById('btn-header-go-viajero');
      if (goViajeroBtn) goViajeroBtn.addEventListener('click', () => switchRole('viajero'));
      const goPanelBtn = document.getElementById('btn-header-go-panel');
      if (goPanelBtn) goPanelBtn.addEventListener('click', () => switchRole('emprendedor'));
      const goAdminBtn = document.getElementById('btn-header-go-admin');
      if (goAdminBtn) goAdminBtn.addEventListener('click', () => switchRole('admin'));
      document.getElementById('btn-header-logout').addEventListener('click', async () => {
        appState.currentUser = null;
        appState.pendingAuthRedirect = null;
        appState.pendingAdmin2FA = null;
        saveSessionUser(null);
        if (global.BioTourSupabase && global.BioTourSupabase.getSession()) {
          await global.BioTourSupabase.signOut();
        }
        renderHeaderAuthCluster();
        showToast('Sesión cerrada.');
        await switchRole('cliente');
      });
    }
  }

  function applyLanguageTranslations() {
    document.documentElement.lang = appState.lang === 'en' ? 'en' : appState.lang === 'pt' ? 'pt-BR' : 'es-CL';
    document.querySelectorAll('.lang-btn').forEach((b) => {
      const isActive = b.getAttribute('data-lang') === appState.lang;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-checked', isActive ? 'true' : 'false');
      if (isActive) {
        const toggle = document.getElementById('lang-toggle');
        const flag = document.getElementById('lang-toggle-flag');
        const code = document.getElementById('lang-toggle-code');
        const img = b.querySelector('img');
        if (flag && img) flag.src = img.getAttribute('src');
        if (code) code.textContent = appState.lang.toUpperCase();
        if (toggle) toggle.setAttribute('aria-label', 'Idioma: ' + b.textContent.trim());
      }
    });

    const setTxt = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(key);
    };
    setTxt('header-tagline', 'tagline');
    setTxt('hero-eyebrow-text', 'heroEyebrow');
    setTxt('hero-title', 'heroTitle');
    setTxt('hero-subtitle', 'heroSubtitle');
    setTxt('btn-open-assistant', 'assistantBtn');
    setTxt('btn-hero-explore', 'exploreBtn');
    setTxt('tab-search-aloj', 'tabAloj');
    setTxt('tab-search-exp', 'tabExp');
    const navAloj = document.querySelector('[data-header-nav="alojamiento"]');
    const navExp = document.querySelector('[data-header-nav="evento_dia"]');
    const navAbout = document.querySelector('[data-header-nav="nosotros"]');
    const navEmp = document.querySelector('[data-header-nav="emprende"]');
    if (navAloj) navAloj.textContent = t('tabAloj');
    if (navExp) navExp.textContent = t('tabExp');
    if (navAbout) navAbout.textContent = t('navAbout');
    if (navEmp) navEmp.textContent = appState.lang === 'en' ? 'Partner with us' : appState.lang === 'pt' ? 'Empreenda conosco' : 'Emprende con nosotros';
    setTxt('btn-footer-about', 'aboutTitle');
    setTxt('about-biotour-heading', 'aboutTitle');
    setTxt('about-biotour-sub', 'aboutSub');
    setTxt('about-biotour-badge', 'aboutBadge');
    setTxt('about-biotour-p1', 'aboutP1');
    setTxt('about-biotour-p2', 'aboutP2');
    setTxt('about-biotour-p3', 'aboutP3');
    const searchInputEl = document.getElementById('catalog-text-search');
    if (searchInputEl) searchInputEl.placeholder = t('searchPlaceholder');
    setTxt('lbl-comuna-aloj', 'lblComuna');
    setTxt('lbl-fecha-inicio', 'lblFechaIni');
    setTxt('lbl-fecha-fin', 'lblFechaFin');
    setTxt('lbl-huespedes', 'lblHuespedes');
    setTxt('lbl-comuna-exp', 'lblComuna');
    setTxt('lbl-tipo-exp', 'lblTipoExp');
    setTxt('lbl-fecha-exp', 'lblFecha');
    setTxt('btn-search-aloj', 'btnBuscar');
    setTxt('btn-search-exp', 'btnBuscar');
    setTxt('heading-portada', 'portadaTitle');
    setTxt('sub-portada', 'portadaSub');
    setTxt('heading-dest-aloj', 'destAlojTitle');
    setTxt('sub-dest-aloj', 'destAlojSub');
    setTxt('heading-dest-exp', 'destExpTitle');
    setTxt('sub-dest-exp', 'destExpSub');
    setTxt('btn-ver-mas-aloj', 'seeMore');
    setTxt('btn-ver-mas-exp', 'seeMore');
    setTxt('btn-clear-filters', 'clearFilters');
    setTxt('trust-2-title', 'trust2Title');
    setTxt('trust-2-desc', 'trust2Desc');
    setTxt('trust-1-title', 'trust1Title');
    setTxt('trust-1-desc', 'trust1Desc');
    setTxt('trust-3-title', 'trust3Title');
    setTxt('trust-3-desc', 'trust3Desc');
    setTxt('footer-desc', 'footerDesc');
    setTxt('footer-coverage-title', 'footerCoverage');
    setTxt('btn-footer-affiliate', 'btnRegisterPyme');
    const optAllAloj = document.querySelector('#filter-comuna-aloj option[value="Todas"]');
    const optAllExp = document.querySelector('#filter-comuna-evento option[value="Todas"]');
    if (optAllAloj) optAllAloj.textContent = t('allDistricts');
    if (optAllExp) optAllExp.textContent = t('allDistricts');
    const cartTitle = document.getElementById('booking-cart-title');
    if (cartTitle) cartTitle.textContent = t('cartSummaryTitle');

    renderHeaderAuthCluster();
  }

  async function refreshNotificationBadge() {
    const [notifs, mediaAll, alerts, afiliaciones] = await Promise.all([
      Store.getNotifications(),
      Store.getAllMedia(),
      Store.getSustainedOneStarAlerts(),
      Store.getAffiliations()
    ]);
    const unreadNotifs = notifs.filter((n) => !n.leida).length;
    const pendingMedia = mediaAll.filter((m) => m.estado === 'pendiente').length;
    const pendingAfi = afiliaciones.filter((a) => a.estado === 'En revisión').length;
    const total = Math.max(unreadNotifs, pendingMedia + alerts.length + pendingAfi);
    const badge = document.getElementById('notif-unread-badge');
    if (badge) {
      badge.textContent = String(total);
      badge.style.display = total > 0 ? 'inline-flex' : 'none';
    }
  }

  /* ========================================================================
     MODAL AUTH (LOGIN + REGISTRO VIAJERO + AUTO-REGISTRO EMPRENDEDOR)
     ======================================================================== */
  function openAuthModal(initialTab = 'login', promptNote = '', opts = {}) {
    appState.authModalTab = initialTab || 'login';
    appState.authPromptNote = promptNote || '';
    appState.authPymeMode = opts && opts.pymeMode ? opts.pymeMode : '';
    renderAuthModal();
    openModal('modal-auth');
  }

  async function completeLoginSuccess(user) {
    appState.currentUser = user;
    saveSessionUser(user);
    closeModal('modal-auth');
    renderHeaderAuthCluster();
    showToast(`Bienvenido/a, ${user.nombre}.`);

    if (user.rol === 'emprendedor') {
      appState.pendingAuthRedirect = null;
      if (user.emprendedorId) appState.empId = user.emprendedorId;
      await switchRole('emprendedor');
      return;
    }
    if (user.rol === 'admin') {
      appState.pendingAuthRedirect = null;
      await switchRole('admin');
      return;
    }

    // Viajero: verificar redirect-back exacto con carrito intacto (S4)
    if (appState.pendingAuthRedirect && appState.pendingAuthRedirect.fichaId) {
      const redir = appState.pendingAuthRedirect;
      appState.pendingAuthRedirect = null;
      appState.booking = {
        ...redir.bookingDraft,
        step: 2,
        // El checkout vive dentro de la ficha (paso 'carrito'): retomamos ahí, no en una página aparte.
        fichaStep: 'carrito',
        clienteNombre: redir.bookingDraft.clienteNombre || user.nombre || '',
        clienteEmail: redir.bookingDraft.clienteEmail || user.email || '',
        clienteTelefono: redir.bookingDraft.clienteTelefono || user.telefono || '',
        expiraTransferenciaEn: Date.now() + Store.TRANSFER_HOLD_MINUTES * 60 * 1000
      };
      // No usamos openFichaDetail: resetea el paso del checkout. Activamos la ficha y renderizamos en paso 2.
      if (!appState.booking.fichaId) appState.booking.fichaId = redir.fichaId;
      document.querySelectorAll('.role-view').forEach((v) => v.classList.remove('active'));
      document.getElementById('view-ficha-detalle').classList.add('active');
      await renderFichaDetailView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Sesión iniciada: retomamos tu reserva con tu carrito intacto.');
      return;
    }

    if (document.getElementById('view-ficha-detalle').classList.contains('active')) {
      await renderFichaDetailView();
    }
  }

  async function renderAuthModal() {
    const body = document.getElementById('auth-modal-body');
    const plans = await Store.getPlans();
    const tab = appState.authModalTab || 'login';

    const brandHead = `
      <div class="auth-brand-head">
        <img src="./assets/logo-negro.png" alt="BioTour">
        <h3>${tab === 'login' ? 'Bienvenido de vuelta' : tab === 'register_traveler' ? 'Crea tu cuenta de Viajero' : 'Registra tu emprendimiento'}</h3>
        <p>${
          tab === 'login'
            ? 'Accede a tus reservas, comprobantes y panel BioTour.'
            : tab === 'register_traveler'
            ? 'Guarda tus reservas y recibe confirmaciones directas.'
            : 'Publica tus hospedajes, experiencias y servicios en las 14 comunas.'
        }</p>
      </div>
    `;

    const tabsHtml = `
      ${brandHead}
      ${appState.authPromptNote ? `<div class="notice notice-warn">${escapeHtml(appState.authPromptNote)}</div>` : ''}
      ${
        tab === 'register_pyme'
          ? `<div style="margin-bottom:14px;"><button type="button" class="btn btn-outline btn-xs" data-auth-tab="login">&larr; Volver a Iniciar sesión</button></div>`
          : `<div class="auth-tabs-bar" role="tablist">
              <button type="button" class="auth-tab-btn ${tab === 'login' ? 'active' : ''}" data-auth-tab="login">Iniciar sesión</button>
              <button type="button" class="auth-tab-btn ${tab === 'register_traveler' ? 'active' : ''}" data-auth-tab="register_traveler">Crear cuenta</button>
            </div>`
      }
    `;

    if (tab === 'login') {
      body.innerHTML = `
        ${tabsHtml}
        <form id="form-auth-login">
          <div class="field">
            <label for="auth-email">Correo electrónico *</label>
            <input type="email" id="auth-email" required placeholder="tu@correo.cl" autocomplete="email" value="${escapeHtml(appState.authResetEmail || '')}">
          </div>
          <div class="field">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label for="auth-pass" style="margin-bottom:0;">Contraseña *</label>
              <button type="button" class="link-btn" id="btn-auth-forgot" style="font-size:0.82rem;">¿Olvidaste tu contraseña?</button>
            </div>
            <input type="password" id="auth-pass" required placeholder="Ingresa tu contraseña" autocomplete="current-password" style="margin-top:6px;">
            <div style="text-align:right;"><button type="button" class="link-btn" data-toggle-pass="auth-pass" style="font-size:0.8rem;">Mostrar</button></div>
          </div>
          <button type="submit" class="btn btn-forest btn-block" style="margin-top:6px;">Ingresar a BioTour</button>
        </form>
      `;

      const forgotBtn = document.getElementById('btn-auth-forgot');
      if (forgotBtn) {
        forgotBtn.addEventListener('click', () => {
          appState.authResetEmail = document.getElementById('auth-email').value.trim();
          appState.authModalTab = 'forgot';
          renderAuthModal();
        });
      }

      document.getElementById('form-auth-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailVal = document.getElementById('auth-email').value.trim();
        const passVal = document.getElementById('auth-pass').value;
        try {
          if (global.BioTourSupabase && global.BioTourSupabase.isConfigured()) {
            const sbRes = await global.BioTourSupabase.signIn(emailVal, passVal);
            const sbSession = global.BioTourSupabase.getSession();
            if (sbRes.ok && sbSession && sbSession.user && sbSession.user.appRole === 'admin') {
              const adminUser = {
                id: sbSession.user.id,
                email: sbSession.user.email,
                nombre: 'Administración BioTour',
                rol: 'admin'
              };
              const otpRes = await global.BioTourSupabase.sendEmailOtp(adminUser.email);
              if (otpRes.ok) {
                appState.pendingAdmin2FA = {
                  user: adminUser,
                  mode: 'supabase_otp',
                  code: null,
                  expiresAt: Date.now() + 10 * 60 * 1000
                };
                appState.authModalTab = 'admin_2fa';
                showToast(`Código 2FA real enviado a ${adminUser.email} (revisa tu bandeja de entrada).`);
                renderAuthModal();
                return;
              }
              const fallbackCode = String(Math.floor(100000 + Math.random() * 900000));
              appState.pendingAdmin2FA = {
                user: adminUser,
                mode: 'local',
                code: fallbackCode,
                expiresAt: Date.now() + 5 * 60 * 1000
              };
              appState.authModalTab = 'admin_2fa';
              showToast(`Límite de correo alcanzado — Código 2FA de respaldo: ${fallbackCode}`);
              renderAuthModal();
              return;
            }
          }
          const user = await Store.loginUser(emailVal, passVal);
          if (user.rol === 'admin') {
            const otpCode = String(Math.floor(100000 + Math.random() * 900000));
            appState.pendingAdmin2FA = {
              user,
              mode: 'local',
              code: otpCode,
              expiresAt: Date.now() + 5 * 60 * 1000
            };
            appState.authModalTab = 'admin_2fa';
            showToast(`Código 2FA enviado a ${user.email}: ${otpCode}`);
            renderAuthModal();
            return;
          }
          await completeLoginSuccess(user);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    } else if (tab === 'admin_2fa') {
      const pending = appState.pendingAdmin2FA;
      if (!pending || !pending.user) {
        appState.authModalTab = 'login';
        renderAuthModal();
        return;
      }
      body.innerHTML = `
        <div class="auth-brand-head">
          <img src="./assets/logo-negro.png" alt="BioTour">
          <h3>Verificación en 2 pasos (Admin)</h3>
          <p>Enviamos un código de 6 dígitos a <strong>${escapeHtml(pending.user.email)}</strong> para proteger el acceso administrativo.</p>
        </div>
        <form id="form-admin-2fa">
          <div class="field">
            <label for="auth-2fa-code">Código de verificación *</label>
            <input type="text" id="auth-2fa-code" inputmode="numeric" pattern="[0-9]{6,8}" maxlength="8" required placeholder="Ej: 482910" autocomplete="one-time-code" style="letter-spacing:0.25em; font-weight:700; text-align:center; font-size:1.15rem;">
          </div>
          <button type="submit" class="btn btn-forest btn-block">Verificar e ingresar al Panel Admin</button>
          <div style="display:flex; justify-content:space-between; margin-top:10px;">
            <button type="button" class="link-btn" id="btn-resend-2fa">Reenviar código</button>
            <button type="button" class="link-btn" data-auth-tab="login">Cancelar</button>
          </div>
        </form>
      `;
      document.getElementById('btn-resend-2fa').addEventListener('click', async () => {
        if (pending.mode === 'supabase_otp' && global.BioTourSupabase && global.BioTourSupabase.isConfigured()) {
          const r = await global.BioTourSupabase.sendEmailOtp(pending.user.email);
          if (r.ok) {
            appState.pendingAdmin2FA.expiresAt = Date.now() + 10 * 60 * 1000;
            showToast(`Nuevo código 2FA real enviado a ${pending.user.email}.`);
            return;
          }
        }
        const newCode = String(Math.floor(100000 + Math.random() * 900000));
        appState.pendingAdmin2FA.mode = 'local';
        appState.pendingAdmin2FA.code = newCode;
        appState.pendingAdmin2FA.expiresAt = Date.now() + 5 * 60 * 1000;
        showToast(`Nuevo código 2FA enviado a ${pending.user.email}: ${newCode}`);
      });
      document.getElementById('form-admin-2fa').addEventListener('submit', async (e) => {
        e.preventDefault();
        const entered = document.getElementById('auth-2fa-code').value.trim();
        if (!appState.pendingAdmin2FA || Date.now() > appState.pendingAdmin2FA.expiresAt) {
          showToast('El código expiró. Solicita uno nuevo.', true);
          return;
        }
        if (appState.pendingAdmin2FA.mode === 'supabase_otp' && global.BioTourSupabase && global.BioTourSupabase.isConfigured()) {
          const vRes = await global.BioTourSupabase.verifyEmailOtp(appState.pendingAdmin2FA.user.email, entered);
          if (!vRes.ok) {
            showToast(vRes.error || 'Código 2FA inválido o expirado. Revisa tu correo.', true);
            return;
          }
        } else if (entered !== appState.pendingAdmin2FA.code) {
          showToast('Código 2FA incorrecto. Revisa tu correo.', true);
          return;
        }
        const adminUser = appState.pendingAdmin2FA.user;
        appState.pendingAdmin2FA = null;
        await completeLoginSuccess(adminUser);
      });
    } else if (tab === 'forgot') {
      body.innerHTML = `
        <div class="auth-brand-head">
          <img src="./assets/logo-negro.png" alt="BioTour">
          <h3>Recuperar contraseña</h3>
          <p>Te enviaremos un código de 6 dígitos para restablecer tu contraseña.</p>
        </div>
        <form id="form-auth-forgot">
          <div class="field">
            <label for="forgot-email">Correo electrónico *</label>
            <input type="email" id="forgot-email" required placeholder="tu@correo.cl" autocomplete="email" value="${escapeHtml(appState.authResetEmail || '')}">
          </div>
          <button type="submit" class="btn btn-forest btn-block">Enviar código de recuperación</button>
          <div style="text-align:center; margin-top:10px;"><button type="button" class="link-btn" data-auth-tab="login" style="font-size:0.84rem;">&larr; Volver a iniciar sesión</button></div>
        </form>
      `;
      document.getElementById('form-auth-forgot').addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailVal = document.getElementById('forgot-email').value.trim();
        try {
          const existe = await Store.accountExists(emailVal);
          if (!existe) { showToast('No encontramos una cuenta con ese correo.', true); return; }
          const code = String(Math.floor(100000 + Math.random() * 900000));
          appState.pendingReset = { email: emailVal, code, expiresAt: Date.now() + 10 * 60 * 1000 };
          appState.authResetEmail = emailVal;
          appState.authModalTab = 'reset';
          showToast(`Código de recuperación enviado a ${emailVal}: ${code}`);
          renderAuthModal();
        } catch (err) { showToast(err.message, true); }
      });
    } else if (tab === 'reset') {
      const pend = appState.pendingReset;
      if (!pend || !pend.email) { appState.authModalTab = 'forgot'; renderAuthModal(); return; }
      body.innerHTML = `
        <div class="auth-brand-head">
          <img src="./assets/logo-negro.png" alt="BioTour">
          <h3>Nueva contraseña</h3>
          <p>Ingresa el código de 6 dígitos que enviamos a <strong>${escapeHtml(pend.email)}</strong> y tu nueva contraseña.</p>
        </div>
        <form id="form-auth-reset">
          <div class="field">
            <label for="reset-code">Código de verificación (6 dígitos) *</label>
            <input type="text" id="reset-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="Ej: 482910" autocomplete="one-time-code" style="letter-spacing:0.2em; text-align:center; font-weight:700;">
          </div>
          <div class="field">
            <label for="reset-pass">Nueva contraseña *</label>
            <input type="password" id="reset-pass" required minlength="8" autocomplete="new-password" placeholder="Mínimo 8 caracteres, 1 mayúscula y 1 número">
            <div style="text-align:right;"><button type="button" class="link-btn" data-toggle-pass="reset-pass" style="font-size:0.8rem;">Mostrar</button></div>
          </div>
          <div class="field">
            <label for="reset-pass2">Repetir nueva contraseña *</label>
            <input type="password" id="reset-pass2" required autocomplete="new-password" placeholder="Vuelve a escribir tu contraseña">
          </div>
          <button type="submit" class="btn btn-forest btn-block">Restablecer contraseña</button>
          <div style="display:flex; justify-content:space-between; margin-top:10px;">
            <button type="button" class="link-btn" id="btn-reset-resend" style="font-size:0.84rem;">Reenviar código</button>
            <button type="button" class="link-btn" data-auth-tab="login" style="font-size:0.84rem;">Cancelar</button>
          </div>
        </form>
      `;
      document.getElementById('btn-reset-resend').addEventListener('click', () => {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        appState.pendingReset = { email: pend.email, code, expiresAt: Date.now() + 10 * 60 * 1000 };
        showToast(`Nuevo código enviado a ${pend.email}: ${code}`);
      });
      document.getElementById('form-auth-reset').addEventListener('submit', async (e) => {
        e.preventDefault();
        const cur = appState.pendingReset;
        if (!cur || Date.now() > cur.expiresAt) { showToast('El código expiró. Solicita uno nuevo.', true); return; }
        const entered = document.getElementById('reset-code').value.trim();
        if (entered !== cur.code) { showToast('Código incorrecto.', true); return; }
        const p1 = document.getElementById('reset-pass').value;
        const p2 = document.getElementById('reset-pass2').value;
        if (p1 !== p2) { showToast('Las contraseñas no coinciden.', true); return; }
        try {
          await Store.resetPassword(cur.email, p1);
          appState.pendingReset = null;
          appState.authModalTab = 'login';
          appState.authResetEmail = cur.email;
          showToast('Contraseña actualizada. Ya puedes iniciar sesión.');
          renderAuthModal();
        } catch (err) { showToast(err.message, true); }
      });
    } else if (tab === 'register_traveler') {
      body.innerHTML = `
        ${tabsHtml}
        <form id="form-auth-reg-traveler">
          <div class="field">
            <label for="reg-t-nombre">Nombre completo *</label>
            <input type="text" id="reg-t-nombre" required placeholder="Ej: Camila Herrera">
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="reg-t-email">Correo electrónico *</label>
              <input type="email" id="reg-t-email" required placeholder="camila@correo.cl">
            </div>
            <div class="field">
              <label for="reg-t-fono">Teléfono / WhatsApp *</label>
              <input type="tel" id="reg-t-fono" required placeholder="+56 9 1234 5678">
            </div>
          </div>
          <div class="field">
            <label for="reg-t-pass">Contraseña *</label>
            <input type="password" id="reg-t-pass" required minlength="8" autocomplete="new-password" placeholder="Mínimo 8 caracteres, 1 mayúscula y 1 número">
            <div class="pass-rules-row" id="reg-t-pass-rules" aria-live="polite">
              <span data-rule="len">8+ caracteres</span>
              <span data-rule="upper">1 mayúscula</span>
              <span data-rule="num">1 número</span>
            </div>
            <div style="text-align:right;"><button type="button" class="link-btn" data-toggle-pass="reg-t-pass" style="font-size:0.8rem;">Mostrar</button></div>
            <div class="field-error-inline" id="reg-t-pass-error" role="alert" style="display:none; color:#b42318; font-size:0.82rem; margin-top:4px;"></div>
          </div>
          <div class="field">
            <label for="reg-t-pass2">Repetir contraseña *</label>
            <input type="password" id="reg-t-pass2" required autocomplete="new-password" placeholder="Vuelve a escribir tu contraseña">
            <div class="field-error-inline" id="reg-t-pass2-error" role="alert" style="display:none; color:#b42318; font-size:0.82rem; margin-top:4px;"></div>
          </div>
          <label class="checkbox-row" style="display:flex; gap:8px; align-items:flex-start; margin-bottom:8px; font-size:0.86rem;">
            <input type="checkbox" id="reg-t-edad" required style="margin-top:3px;">
            <span>Confirmo que soy <strong>mayor de 18 años</strong> y tengo capacidad legal para contratar.</span>
          </label>
          <label class="checkbox-row" style="display:flex; gap:8px; align-items:flex-start; margin-bottom:12px; font-size:0.86rem;">
            <input type="checkbox" id="reg-t-terms" required style="margin-top:3px;">
            <span>He leído y acepto los <button type="button" class="link-btn" id="reg-t-terms-link" style="padding:0; font-size:0.86rem;">Términos y Condiciones</button> de BioTour.</span>
          </label>
          <button type="submit" class="btn btn-primary btn-block">Crear cuenta y continuar</button>
        </form>
      `;
      const passInput = document.getElementById('reg-t-pass');
      const passErrEl = document.getElementById('reg-t-pass-error');
      const validateRegPassword = (val) => {
        const hasLen = val.length >= 8;
        const hasUpper = /[A-Z]/.test(val);
        const hasNum = /[0-9]/.test(val);
        const rulesEl = document.getElementById('reg-t-pass-rules');
        if (rulesEl) {
          rulesEl.querySelector('[data-rule="len"]').classList.toggle('is-ok', hasLen);
          rulesEl.querySelector('[data-rule="upper"]').classList.toggle('is-ok', hasUpper);
          rulesEl.querySelector('[data-rule="num"]').classList.toggle('is-ok', hasNum);
        }
        if (!hasLen) return 'La contraseña debe tener al menos 8 caracteres.';
        if (!hasUpper) return 'Agrega al menos una letra mayúscula (A–Z).';
        if (!hasNum) return 'Agrega al menos un número (0–9).';
        return '';
      };
      if (passInput) {
        passInput.addEventListener('input', () => {
          const msg = validateRegPassword(passInput.value);
          if (passErrEl) {
            passErrEl.textContent = passInput.value.length > 0 ? msg : '';
            passErrEl.style.display = passInput.value.length > 0 && msg ? 'block' : 'none';
          }
        });
      }
      document.getElementById('form-auth-reg-traveler').addEventListener('submit', async (e) => {
        e.preventDefault();
        const passVal = passInput ? passInput.value : '';
        const passMsg = validateRegPassword(passVal);
        if (passMsg) {
          if (passErrEl) {
            passErrEl.textContent = passMsg;
            passErrEl.style.display = 'block';
          }
          showToast(passMsg, true);
          if (passInput) passInput.focus();
          return;
        }
        const pass2El = document.getElementById('reg-t-pass2');
        const pass2Err = document.getElementById('reg-t-pass2-error');
        if (pass2El && pass2El.value !== passVal) {
          if (pass2Err) { pass2Err.textContent = 'Las contraseñas no coinciden.'; pass2Err.style.display = 'block'; }
          showToast('Las contraseñas no coinciden.', true);
          pass2El.focus();
          return;
        }
        if (pass2Err) pass2Err.style.display = 'none';
        const edadOk = document.getElementById('reg-t-edad').checked;
        const termsOk = document.getElementById('reg-t-terms').checked;
        if (!edadOk) { showToast('Debes confirmar que eres mayor de 18 años.', true); return; }
        if (!termsOk) { showToast('Debes aceptar los Términos y Condiciones.', true); return; }
        try {
          const user = await Store.registerTraveler({
            nombre: document.getElementById('reg-t-nombre').value,
            email: document.getElementById('reg-t-email').value,
            telefono: document.getElementById('reg-t-fono').value,
            password: passVal,
            mayorEdad: edadOk,
            aceptoTerminos: termsOk
          });
          await completeLoginSuccess(user);
        } catch (err) {
          showToast(err.message, true);
        }
      });
      const termsLink = document.getElementById('reg-t-terms-link');
      if (termsLink) termsLink.addEventListener('click', () => openTermsModal(null, 'viajeros'));
    } else {
      const isEmpresaMode = appState.authPymeMode === 'empresa';
      const modeNoticeHtml = `<p class="field-hint" style="margin-top:0;">Completa tus datos. Tu solicitud quedará <strong>En revisión</strong> y te enviaremos un aviso a tu correo al confirmarla.</p>`;
      body.innerHTML = `
        ${tabsHtml}
        ${modeNoticeHtml}
        <form id="form-self-affiliation">
          <div class="form-grid-2">
            <div class="field">
              <label for="afi-nombre">Nombre del emprendimiento *</label>
              <input type="text" id="afi-nombre" required placeholder="Ej: Cabañas Salto del Laja">
            </div>
            <div class="field">
              <label for="afi-titular">Titular / Anfitrión *</label>
              <input type="text" id="afi-titular" required placeholder="Ej: Segundo Ortiz">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="afi-rut-tipo">Tipo de RUT *</label>
              <select id="afi-rut-tipo">
                <option value="personal" ${isEmpresaMode ? '' : 'selected'}>RUT personal (Persona natural — Modo Vitrina)</option>
                <option value="empresa" ${isEmpresaMode ? 'selected' : ''}>RUT empresa (Con inicio de actividades)</option>
              </select>
            </div>
            <div class="field">
              <label for="afi-rut">RUT *</label>
              <input type="text" id="afi-rut" required placeholder="Ej: 77.345.678-9">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="afi-comuna">Comuna *</label>
              <select id="afi-comuna">
                ${Store.COMUNAS_BIOBIO.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="afi-fono">Teléfono / WhatsApp *</label>
              <input type="tel" id="afi-fono" required placeholder="+56 9 7654 3210">
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="afi-correo">Correo electrónico *</label>
              <input type="email" id="afi-correo" required placeholder="contacto@miemprendimiento.cl">
            </div>
            <div class="field">
              <label for="afi-plan">Plan inicial deseado</label>
              <select id="afi-plan">
                ${plans
                  .map(
                    (p) =>
                      `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nombre)} — ${p.esCotizable ? (p.precioTexto || 'Conversemos') : formatCLP(p.precioMensual) + '/mes'}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="afi-pass">Contraseña para tu panel *</label>
              <input type="password" id="afi-pass" required minlength="8" autocomplete="new-password" aria-describedby="afi-pass-ayuda">
              <div class="field-hint" id="afi-pass-ayuda">Mínimo 8 caracteres, 1 mayúscula y 1 número.</div>
              <div style="text-align:right;"><button type="button" class="link-btn" data-toggle-pass="afi-pass" style="font-size:0.8rem;">Mostrar</button></div>
            </div>
            <div class="field">
              <label for="afi-pass2">Repetir contraseña *</label>
              <input type="password" id="afi-pass2" required autocomplete="new-password">
            </div>
          </div>
          <div class="field">
            <label>Servicios que ofreces</label>
            <div class="toggle-checks-row" style="margin:0;">
              <label><input type="checkbox" name="afi-srv" value="alojamiento" checked> Hospedaje / Cabañas</label>
              <label><input type="checkbox" name="afi-srv" value="evento_dia"> Experiencias / Tinajas / Paseos</label>
            </div>
          </div>
          <div class="field">
            <label for="afi-desc">Descripción breve</label>
            <textarea id="afi-desc" placeholder="Describe brevemente tus cabañas o experiencias"></textarea>
          </div>

          <!-- 8.1 Aviso obligatorio de registro: Compromiso con la calidad — Estándares de permanencia BioTour -->
          <div class="quality-commitment-box">
            <details style="margin-bottom:10px;">
              <summary style="cursor:pointer; font-weight:700; color:var(--verde-bosque); padding:4px 0;">
                Compromiso con la calidad — Estándares de permanencia BioTour (ver detalle)
              </summary>
              <div style="margin-top:8px;">
                <p class="field-hint" style="margin:0 0 10px;">
                  En BioTour promovemos un turismo confiable y de alta calidad en la Provincia de Biobío. Revisa los estados de permanencia según el promedio real de evaluaciones verificadas:
                </p>
                <div class="table-wrap" style="margin-bottom:10px;">
                  <table class="compact-table">
                    <thead>
                      <tr><th>Promedio real</th><th>Nivel</th><th>Estado en BioTour</th></tr>
                    </thead>
                    <tbody>
                      ${Store.ESTADOS_PERMANENCIA.map(
                        (st) => `<tr>
                          <td><strong>${escapeHtml(st.rango)}</strong></td>
                          <td>${escapeHtml(st.nivel)}</td>
                          <td><span class="badge ${st.badgeClass}">${escapeHtml(st.estado)}</span></td>
                        </tr>`
                      ).join('')}
                    </tbody>
                  </table>
                </div>
                <div class="notice notice-warn" style="margin-bottom:0; font-size:0.86rem;">
                  <strong>Condición de permanencia:</strong> Los prestadores turísticos cuya calificación promedio sea inferior a <strong>3,0 estrellas</strong> y cuenten con al menos <strong>cinco evaluaciones verificadas</strong> serán suspendidos inmediatamente de BioTour. Su eventual reincorporación estará sujeta a evaluación, una vez transcurridos al menos <strong>30 días</strong> desde la suspensión.
                </div>
              </div>
            </details>
            <label class="quality-accept-label">
              <input type="checkbox" id="afi-accept-quality" required>
              <span>Declaro ser <strong>mayor de 18 años</strong> (o representante facultado), y haber leído y aceptado los <strong>Términos y Condiciones para Prestadores</strong>, incluidos los estándares de calidad y las condiciones de permanencia en BioTour.</span>
            </label>
            <div style="margin-top:6px;">
              <button type="button" class="link-btn" id="btn-afi-open-terms" style="font-size:0.84rem;">Ver Términos y Condiciones para Prestadores Turísticos (v1.0 · 29 cláusulas) &rarr;</button>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block" id="btn-afi-submit" disabled style="margin-top:12px;">Continuar con el registro</button>
        </form>
      `;

      const acceptQualityChk = document.getElementById('afi-accept-quality');
      const submitAfiBtn = document.getElementById('btn-afi-submit');
      if (acceptQualityChk && submitAfiBtn) {
        acceptQualityChk.addEventListener('change', () => {
          submitAfiBtn.disabled = !acceptQualityChk.checked;
        });
      }
      const afiTermsBtn = document.getElementById('btn-afi-open-terms');
      if (afiTermsBtn) {
        afiTermsBtn.addEventListener('click', () => openTermsModal(null, 'prestadores'));
      }

      document.getElementById('form-self-affiliation').addEventListener('submit', async (e) => {
        e.preventDefault();
        const srvs = Array.from(body.querySelectorAll('input[name="afi-srv"]:checked')).map((i) => i.value);
        if (document.getElementById('afi-pass').value !== document.getElementById('afi-pass2').value) {
          showToast('Las contraseñas no coinciden.', true);
          document.getElementById('afi-pass2').focus();
          return;
        }
        try {
          const sol = await Store.submitSelfAffiliation({
            nombreComercial: document.getElementById('afi-nombre').value,
            titular: document.getElementById('afi-titular').value,
            rutTipo: document.getElementById('afi-rut-tipo').value,
            esEmpresa: document.getElementById('afi-rut-tipo').value === 'empresa',
            rut: document.getElementById('afi-rut').value,
            comuna: document.getElementById('afi-comuna').value,
            telefono: document.getElementById('afi-fono').value,
            correo: document.getElementById('afi-correo').value,
            password: document.getElementById('afi-pass').value,
            planInicialId: document.getElementById('afi-plan').value,
            servicios: srvs.length > 0 ? srvs : ['alojamiento'],
            descripcion: document.getElementById('afi-desc').value,
            aceptoEstandaresCalidad: Boolean(acceptQualityChk && acceptQualityChk.checked)
          });
          body.innerHTML = `
            <div class="notice">
              <strong>Solicitud enviada correctamente</strong>
              <p style="margin:6px 0 0;">
                Tu emprendimiento <strong>${escapeHtml(sol.nombreComercial)}</strong> quedó en estado <strong>En revisión</strong>. Enviamos un aviso de recepción a <strong>${escapeHtml(sol.correo || 'tu correo')}</strong> y el equipo BioTour te notificará al aprobar tu cuenta.
              </p>
            </div>
            <button type="button" class="btn btn-forest btn-block" id="btn-close-afi-sent">Entendido</button>
          `;
          document.getElementById('btn-close-afi-sent').addEventListener('click', () => closeModal('modal-auth'));
          refreshNotificationBadge();
          if (appState.activeRole === 'admin') renderAdminPanel();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    body.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.authModalTab = btn.getAttribute('data-auth-tab');
        renderAuthModal();
      });
    });

    // Mostrar/ocultar contraseña (todos los campos con data-toggle-pass del modal).
    body.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.getAttribute('data-toggle-pass'));
        if (!inp) return;
        const mostrar = inp.type === 'password';
        inp.type = mostrar ? 'text' : 'password';
        btn.textContent = mostrar ? 'Ocultar' : 'Mostrar';
        btn.setAttribute('aria-pressed', String(mostrar));
      });
    });
  }

  /* ========================================================================
     MODAL TÉRMINOS Y CONDICIONES v1.0 (VIAJEROS 35 + PRESTADORES 29) (S2, S8)
     ======================================================================== */
  async function openTermsModal(activePolicyKey = null, initialTab = 'viajeros', options = {}) {
    const body = document.getElementById('terminos-modal-body');
    const legal = global.BioTourTerminos || null;
    // onlyTab limita el modal a un solo público (p. ej. desde el carrito, sólo "viajeros").
    const onlyTab = options.onlyTab === 'viajeros' || options.onlyTab === 'prestadores' ? options.onlyTab : null;
    let currentTab = onlyTab || (initialTab === 'prestadores' ? 'prestadores' : 'viajeros');

    const renderTermsContent = () => {
      const doc = legal ? (currentTab === 'prestadores' ? legal.prestadores : legal.viajeros) : null;
      const clauses = (doc && Array.isArray(doc.clausulas)) ? doc.clausulas : [];

      body.innerHTML = `
        <div class="terms-tabs-bar" role="tablist">
          ${
            onlyTab === 'prestadores'
              ? ''
              : `<button type="button" class="terms-tab-btn ${currentTab === 'viajeros' ? 'active' : ''}" data-terms-tab="viajeros">
            Términos para Viajeros (${legal && legal.viajeros ? legal.viajeros.totalClausulas : 35} cláusulas)
          </button>`
          }
          ${
            onlyTab === 'viajeros'
              ? ''
              : `<button type="button" class="terms-tab-btn ${currentTab === 'prestadores' ? 'active' : ''}" data-terms-tab="prestadores">
            Términos para Prestadores (${legal && legal.prestadores ? legal.prestadores.totalClausulas : 29} cláusulas)
          </button>`
          }
        </div>

        <div class="notice notice-info" style="margin-bottom:12px;">
          <strong>${escapeHtml(doc ? doc.titulo : 'Términos y Condiciones BioTour')}</strong> · Versión <strong>${escapeHtml(legal ? legal.version : '1.0')}</strong>.
          <div class="field-hint" style="margin-top:4px;">
            Plazos oficiales: respuesta a solicitud de cancelación máx. <strong>${Store.REFUND_SLAS.respuestaCancelacionHoras} horas corridas</strong> · ejecución de reembolso por transferencia bancaria máx. <strong>${Store.REFUND_SLAS.reembolsoDiasHabiles} días hábiles</strong> con envío de comprobante · reporte de incidencias máx. <strong>${Store.REFUND_SLAS.incidenciasHoras} horas corridas</strong>.
          </div>
        </div>

        <details class="terms-policies-summary" ${activePolicyKey ? 'open' : ''} style="margin-bottom:12px;">
          <summary style="cursor:pointer; font-weight:700; padding:8px 10px; background:var(--surface-subtle); border:1px solid var(--borde); border-radius:8px;">
            Resumen rápido: 3 Políticas Estandarizadas de Cancelación BioTour
          </summary>
          <div class="item-list" style="margin-top:8px;">
            ${Store.POLITICAS_CANCELACION.map(
              (p) => `
              <div class="policy-box" style="${activePolicyKey === p.key ? 'border-color:var(--verde-bosque); background:#edf5eb;' : ''}">
                <strong>${escapeHtml(p.nombre)}${activePolicyKey === p.key ? ' (Vigente en este recinto)' : ''}</strong>
                <div class="field-hint" style="margin-bottom:6px;">${escapeHtml(p.descripcion)}</div>
                <div class="policy-tramos-grid">
                  ${p.tramos
                    .map(
                      (tr) => `<div class="policy-tramo-pill pct-${tr.pct}">
                        <span>${escapeHtml(tr.plazo)}</span>
                        <strong>${tr.pct}%</strong>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
            `
            ).join('')}
          </div>
        </details>

        <div class="terms-clauses-scroll" aria-label="Cláusulas legales completas">
          ${clauses
            .map(
              (cl) => `
              <article class="terms-clause-item">
                <h4>${cl.numero}. ${escapeHtml(cl.titulo)}</h4>
                ${(cl.parrafos || []).map((pf) => `<p>${escapeHtml(pf)}</p>`).join('')}
              </article>
            `
            )
            .join('')}
        </div>

        <div style="margin-top:14px;">
          <button type="button" class="btn btn-forest btn-block" id="btn-close-terms">Cerrar</button>
        </div>
      `;

      body.querySelectorAll('[data-terms-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentTab = btn.getAttribute('data-terms-tab');
          renderTermsContent();
        });
      });
      const closeBtn = document.getElementById('btn-close-terms');
      if (closeBtn) closeBtn.addEventListener('click', () => closeModal('modal-terminos'));
    };

    renderTermsContent();
    openModal('modal-terminos');
  }

  /* ========================================================================
     MODAL MIS RESERVAS DEL VIAJERO + SISTEMA COMPLETO DE CALIFICACIÓN (S4, S7)
     ======================================================================== */
  async function openMisReservasModal() {
    if (!appState.currentUser) {
      openAuthModal('login', 'Inicia sesión para ver tus reservas.');
      return;
    }
    const body = document.getElementById('mis-reservas-body');
    await renderMisReservasInto(body);
    openModal('modal-mis-reservas');
  }

  // Renderiza las reservas del viajero dentro de `body`. `rerender` refresca el mismo
  // contenedor tras una acción, de modo que sirve igual para el pop-up y para el panel.
  async function renderMisReservasInto(body, rerender) {
    if (!body) return;
    const reRender = rerender || (() => renderMisReservasInto(body, rerender));
    const u = appState.currentUser;
    if (!u) return;
    const [reservasAll, fichas, reviews] = await Promise.all([
      Store.getReservas({ clienteEmail: u.email }),
      Store.getFichas({ includePaused: true }),
      Store.getReviews()
    ]);

    const getFichaTitle = (fid) => {
      const f = fichas.find((x) => x.id === fid);
      return f ? f.titulo : fid;
    };

    // Filtro por estado
    const estadosFiltro = ['todas', 'Pendiente', 'Reservado', 'Completada', 'Cancelada'];
    const filtroActivo = estadosFiltro.includes(appState.misResFilter) ? appState.misResFilter : 'todas';
    const countEstado = (e) => (e === 'todas' ? reservasAll.length : reservasAll.filter((r) => r.estado === e).length);
    const reservasFiltradas = filtroActivo === 'todas' ? reservasAll : reservasAll.filter((r) => r.estado === filtroActivo);
    const pillsHtml = reservasAll.length === 0
      ? ''
      : `<div class="emp-subtabs" style="margin-bottom:12px; flex-wrap:wrap;">${estadosFiltro
          .map((e) => `<button type="button" class="emp-subtab-pill ${filtroActivo === e ? 'active' : ''}" data-mis-res-filter="${e}">${e === 'todas' ? 'Todas' : escapeHtml(e)} (${countEstado(e)})</button>`)
          .join('')}</div>`;

    body.innerHTML = `
      <p style="margin-top:0;">Historial asociado a <strong>${escapeHtml(u.nombre)}</strong> (${escapeHtml(u.email)})</p>
      ${pillsHtml}
      ${
        reservasAll.length === 0
          ? '<div class="notice">Aún no registras reservas con esta cuenta.</div>'
          : reservasFiltradas.length === 0
          ? '<div class="notice">No hay reservas en esta bandeja.</div>'
          : `<div class="item-list">
              ${reservasFiltradas
                .map((r) => {
                  const existingRev = reviews.find((rv) => rv.reservaId === r.id);
                  const yaCalificada = Boolean(existingRev);
                  const ventanaResenaDias = (Store.REFUND_SLAS && Store.REFUND_SLAS.ventanaEvaluacionDias) || 30;
                  const finReservaIso = r.fechaFin || r.fechaInicio;
                  const diasDesdeFin = finReservaIso
                    ? Math.round((Date.now() - new Date(finReservaIso + 'T23:59:59').getTime()) / 86400000)
                    : -999;
                  // Solo se evalúa una reserva finalizada (Completada) dentro de 30 días (T&C §23.1).
                  const canRate = r.estado === 'Completada' && diasDesdeFin >= 0 && diasDesdeFin <= ventanaResenaDias && !yaCalificada;
                  let rateNote = '';
                  if (!canRate && !yaCalificada) {
                    if (r.estado === 'Reservado' || r.estado === 'Pendiente') {
                      rateNote = 'Podrás evaluar tu experiencia cuando finalice el servicio.';
                    } else if (r.estado === 'Completada' && diasDesdeFin > ventanaResenaDias) {
                      rateNote = `El plazo de ${ventanaResenaDias} días corridos para evaluar esta reserva ya venció.`;
                    }
                  }
                  const addonsTxt = Array.isArray(r.serviciosAdicionales) && r.serviciosAdicionales.length > 0
                    ? ` · Adicionales: ${r.serviciosAdicionales.map((a) => a.nombre).join(', ')}`
                    : '';
                  const esCancelable = r.estado === 'Pendiente' || r.estado === 'Reservado';
                  const refundPrev = esCancelable ? Store.computeRefund(r) : null;
                  const polInfo = (Store.POLITICAS_CANCELACION || []).find((p) => p.key === r.politicaCancelacion);
                  const polLabel = polInfo ? polInfo.nombreCorto : (r.politicaCancelacion || 'Flexible');
                  const reprogSolicitada = r.reprogramacion && r.reprogramacion.estado === 'solicitada';
                  const cancelBlock = esCancelable
                    ? `<div class="cancel-res-box" style="margin-top:8px; border-top:1px dashed #e0e0e0; padding-top:8px;">
                        <div class="field-hint" style="margin:0 0 6px;">
                          Política <strong>${escapeHtml(polLabel)}</strong>. Si cancelas ahora: <strong>${refundPrev.pct}% de devolución</strong> (${formatCLP(refundPrev.montoDevolucion)}${Number(r.recargoPasarela) > 0 ? ', sin la comisión de la pasarela' : ' sobre el total pagado'}) · <em>${escapeHtml(refundPrev.tramoLabel)}</em>.
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                          <button type="button" class="btn btn-outline btn-sm" data-cancel-res="${escapeHtml(r.id)}" data-cancel-pct="${refundPrev.pct}" data-cancel-monto="${refundPrev.montoDevolucion}" data-cancel-comision="${Number(r.recargoPasarela) || 0}">Cancelar reserva</button>
                          ${reprogSolicitada
                            ? ''
                            : `<button type="button" class="btn btn-outline btn-sm" data-reschedule-res="${escapeHtml(r.id)}" data-res-fecha="${escapeHtml(r.fechaInicio)}">Solicitar reprogramación</button>`}
                        </div>
                        ${reprogSolicitada
                          ? `<div class="field-hint" style="margin:8px 0 0;">⏳ Reprogramación solicitada para el <strong>${formatDateLabel(r.reprogramacion.fechaPropuesta)}</strong> — esperando respuesta del prestador. Tu reserva mantiene la fecha actual hasta que la acepte.</div>`
                          : r.reprogramacion && r.reprogramacion.estado === 'rechazada'
                          ? `<div class="field-hint" style="margin:8px 0 0;">La última solicitud de reprogramación no fue aceptada${r.reprogramacion.motivoRechazo ? ` (motivo: ${escapeHtml(r.reprogramacion.motivoRechazo)})` : ''}. Puedes proponer otra fecha.</div>`
                          : ''}
                      </div>`
                    : (r.estado === 'Cancelada'
                      ? `<div class="cancel-res-box" style="margin-top:8px; border-top:1px dashed #e0e0e0; padding-top:8px;">
                          <span class="badge badge-danger">Cancelada${r.canceladaPor === 'prestador' ? ' por el prestador' : ''}</span>
                          ${r.refund
                            ? `<div class="field-hint" style="margin:6px 0 0;">Devolución ${r.refund.pct}% (${formatCLP(r.refund.monto)}) — ${r.refund.estado === 'procesado' ? '✓ Reembolsado por el prestador' : r.refund.estado === 'pendiente' ? '⏳ Pendiente de transferencia (máx. 3 días hábiles)' : 'Sin devolución según política'}</div>`
                            : ''}
                        </div>`
                      : r.estado === 'Rechazada'
                        ? `<div class="cancel-res-box" style="margin-top:8px; border-top:1px dashed #e0e0e0; padding-top:8px;">
                            <span class="badge badge-danger">Rechazada por el prestador</span>
                            ${r.motivoRechazo ? `<div class="field-hint" style="margin:6px 0 0;">Motivo: ${escapeHtml(r.motivoRechazo)}</div>` : ''}
                          </div>`
                        : '');
                  return `
                    <div class="item-card">
                      <div class="item-card-head">
                        <div>
                          <strong>${escapeHtml(getFichaTitle(r.fichaId))}</strong>
                          <span class="badge badge-comuna" style="margin-left:6px;">${escapeHtml(r.codigo)}</span>
                          <div class="field-hint">
                            ${formatDateLabel(r.fechaInicio)}${r.fechaFin && r.fechaFin !== r.fechaInicio ? ' al ' + formatDateLabel(r.fechaFin) : ''} · ${escapeHtml(r.tarifaTipo)}${escapeHtml(addonsTxt)}
                          </div>
                        </div>
                        <span class="badge ${r.estado === 'Reservado' || r.estado === 'Completada' ? 'badge-ok' : r.estado === 'Pendiente' ? 'badge-warn' : 'badge-danger'}">${escapeHtml(r.estado)}</span>
                      </div>
                      <div style="font-size:0.9rem;">
                        <strong>Total:</strong> ${formatCLP(r.totalTransferir)} <span class="field-hint">· ${r.pagoSimulado ? 'Pago de prueba' : 'Pago en línea'}${r.estado === 'Pendiente' ? ' (por confirmar con el emprendedor)' : ''}</span>
                      </div>
                      ${cancelBlock}
                      ${
                        canRate
                          ? `
                            <form class="form-rate-stay rate-form-box" data-rate-res-id="${escapeHtml(r.id)}" data-rate-ficha-id="${escapeHtml(r.fichaId)}" data-rate-code="${escapeHtml(r.codigo)}">
                              <div class="rate-section-block">
                                <strong class="rate-section-title">1. Calificación general (obligatoria)</strong>
                                <p class="field-hint" style="margin:2px 0 8px;">¿Cómo evaluarías tu experiencia general?</p>
                                <input type="hidden" id="rate-general-${escapeHtml(r.id)}" value="5">
                                <div class="star-picker-row" data-star-picker-general="${escapeHtml(r.id)}" role="radiogroup" aria-label="Calificación general de 1 a 5 estrellas">
                                  ${[1, 2, 3, 4, 5]
                                    .map(
                                      (val) => `<button type="button" class="star-pick-btn active" data-star-val="${val}" aria-label="${val} de 5 estrellas">★</button>`
                                    )
                                    .join('')}
                                </div>
                                <div class="rate-general-legend" id="rate-general-legend-${escapeHtml(r.id)}">
                                  <strong>5 de 5 estrellas — Excelente:</strong> Superó las expectativas.
                                </div>
                              </div>

                              <div class="rate-section-block">
                                <strong class="rate-section-title">2. Evaluación específica (opcional)</strong>
                                <p class="field-hint" style="margin:2px 0 8px;">Estos criterios ayudan a orientar a otros viajeros y no modifican el cálculo de tu calificación general.</p>
                                <div class="criteria-grid">
                                  ${Store.CRITERIOS_ESPECIFICOS.map(
                                    (crit) => `
                                    <div class="criteria-row">
                                      <div>
                                        <strong style="font-size:0.86rem;">${escapeHtml(crit.titulo)}</strong>
                                        <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(crit.descripcion)}</div>
                                      </div>
                                      <div class="star-picker-mini" data-crit-picker="${escapeHtml(r.id)}:${crit.key}" data-crit-val="0">
                                        ${[1, 2, 3, 4, 5]
                                          .map(
                                            (val) => `<button type="button" class="star-mini-btn" data-mini-val="${val}" aria-label="${escapeHtml(crit.titulo)} ${val} estrellas">★</button>`
                                          )
                                          .join('')}
                                      </div>
                                    </div>
                                  `
                                  ).join('')}
                                </div>
                              </div>

                              <div class="rate-section-block">
                                <strong class="rate-section-title">3. Comparte tu experiencia</strong>
                                <textarea id="rate-comment-${escapeHtml(r.id)}" rows="3" placeholder="¿Qué destacarías de tu experiencia? ¿Hay algo que podría mejorar?" style="width:100%; margin-top:6px;"></textarea>
                                <p class="field-hint" style="margin:6px 0 0; font-size:0.8rem;">
                                  Recuerda evaluar con honestidad, responsabilidad y respeto. Tu opinión contribuye a mejorar el turismo de nuestra región.
                                </p>
                              </div>

                              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px;">
                                <span class="field-hint" style="font-size:0.8rem;">Todas las evaluaciones pasan por revisión de BioTour antes de publicarse.</span>
                                <button type="submit" class="btn btn-primary btn-sm">Publicar evaluación</button>
                              </div>
                            </form>
                          `
                          : yaCalificada
                          ? `<div style="margin-top:6px;">
                              <span class="badge ${existingRev.estadoModeracion === 'aprobada' ? 'badge-ok' : 'badge-warn'}">
                                ${existingRev.estadoModeracion === 'aprobada' ? '✓ Evaluación publicada' : '⏳ Evaluación enviada — pendiente de revisión por BioTour'}
                              </span>
                            </div>`
                          : rateNote
                          ? `<div class="field-hint" style="margin-top:6px;">${escapeHtml(rateNote)}</div>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    `;

    // Filtros por estado
    body.querySelectorAll('[data-mis-res-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.misResFilter = btn.getAttribute('data-mis-res-filter');
        reRender();
      });
    });

    // Ver mi comprobante (Voucher 1) subido por el viajero
    body.querySelectorAll('[data-mi-voucher]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = reservasAll.find((r) => r.id === btn.getAttribute('data-mi-voucher'));
        if (res && res.voucher1) openFilePreview(`Mi comprobante — ${res.codigo}`, res.voucher1);
      });
    });

    // Interactive star pickers for general rating (7.1)
    body.querySelectorAll('[data-star-picker-general]').forEach((picker) => {
      const resId = picker.getAttribute('data-star-picker-general');
      const hiddenInput = document.getElementById('rate-general-' + resId);
      const legendEl = document.getElementById('rate-general-legend-' + resId);
      const updateStars = (val) => {
        if (hiddenInput) hiddenInput.value = String(val);
        picker.querySelectorAll('[data-star-val]').forEach((btn) => {
          btn.classList.toggle('active', Number(btn.getAttribute('data-star-val')) <= val);
        });
        const info = Store.CALIFICACION_GENERAL_ESCALA.find((x) => x.valor === val);
        if (legendEl && info) {
          legendEl.innerHTML = `<strong>${val} de 5 estrellas — ${escapeHtml(info.etiqueta)}:</strong> ${escapeHtml(info.descripcion)}`;
        }
      };
      picker.querySelectorAll('[data-star-val]').forEach((btn) => {
        btn.addEventListener('click', () => updateStars(Number(btn.getAttribute('data-star-val'))));
      });
    });

    // Interactive star pickers for optional specific criteria (7.2)
    body.querySelectorAll('[data-crit-picker]').forEach((picker) => {
      picker.querySelectorAll('[data-mini-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = Number(btn.getAttribute('data-mini-val'));
          const prev = Number(picker.getAttribute('data-crit-val')) || 0;
          const next = prev === val ? 0 : val;
          picker.setAttribute('data-crit-val', String(next));
          picker.querySelectorAll('[data-mini-val]').forEach((b) => {
            b.classList.toggle('active', Number(b.getAttribute('data-mini-val')) <= next);
          });
        });
      });
    });

    body.querySelectorAll('[data-cancel-res]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const resId = btn.getAttribute('data-cancel-res');
        const pct = btn.getAttribute('data-cancel-pct');
        const monto = Number(btn.getAttribute('data-cancel-monto') || 0);
        const msg = monto > 0
          ? `¿Cancelar esta reserva? Según la política corresponde una devolución del ${pct}% (${formatCLP(monto)}${Number(btn.getAttribute('data-cancel-comision')) > 0 ? ', sin la comisión de la pasarela' : ''}). El prestador deberá transferirla en máximo 3 días hábiles.`
          : `¿Cancelar esta reserva? Según la política y la anticipación, no corresponde devolución.`;
        if (!(await showConfirmDialog(msg, { okLabel: 'Sí, cancelar', danger: true }))) return;
        try {
          const { reserva } = await Store.cancelReservaByTraveler(resId, 'Cancelación solicitada por el viajero');
          sincronizarConGoogle(reserva);
          await refreshNotificationBadge();
          showToast(monto > 0 ? `Reserva cancelada. Devolución de ${pct}% en gestión.` : 'Reserva cancelada.');
          await reRender();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    body.querySelectorAll('[data-reschedule-res]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const resId = btn.getAttribute('data-reschedule-res');
        const res = reservasAll.find((r) => r.id === resId);
        const result = await showRescheduleDialog(res);
        if (result === null) return;
        try {
          await Store.requestReschedule(resId, result.fecha, result.motivo);
          await refreshNotificationBadge();
          showToast('Solicitud de reprogramación enviada al prestador.');
          await reRender();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    body.querySelectorAll('.form-rate-stay').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const resId = form.getAttribute('data-rate-res-id');
        const fichaId = form.getAttribute('data-rate-ficha-id');
        const code = form.getAttribute('data-rate-code');
        const stars = Number(document.getElementById('rate-general-' + resId).value) || 5;
        const comment = document.getElementById('rate-comment-' + resId).value;
        const criteriosEspecificos = {};
        form.querySelectorAll('[data-crit-picker]').forEach((picker) => {
          const [, key] = picker.getAttribute('data-crit-picker').split(':');
          const val = Number(picker.getAttribute('data-crit-val')) || 0;
          if (val >= 1 && val <= 5) criteriosEspecificos[key] = val;
        });
        try {
          await Store.createReview({
            fichaId,
            reservaCodigo: code,
            clienteNombre: u.nombre,
            clienteEmail: u.email,
            calificacion: stars,
            criteriosEspecificos,
            comentario: comment
          });
          showToast('Evaluación enviada. Pasará por el filtro de moderación de BioTour antes de publicarse.');
          await refreshNotificationBadge();
          await reRender();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  /* ========================================================================
     PANEL DEL VIAJERO (cuenta + reservas + movimientos)
     ======================================================================== */
  async function renderViajeroPanel() {
    const u = appState.currentUser;
    if (!u || u.rol !== 'viajero') { await switchRole('cliente'); return; }

    const tabs = ['reservas', 'datos', 'movimientos'];
    if (!tabs.includes(appState.viajeroTab)) appState.viajeroTab = 'reservas';

    document.querySelectorAll('#viajero-tabs [data-viajero-tab]').forEach((b) => {
      const key = b.getAttribute('data-viajero-tab');
      b.classList.toggle('active', key === appState.viajeroTab);
      b.onclick = () => { appState.viajeroTab = key; renderViajeroPanel(); };
    });
    const explorarBtn = document.getElementById('btn-viajero-explorar');
    if (explorarBtn) explorarBtn.onclick = () => switchRole('cliente');

    const content = document.getElementById('viajero-tab-content');
    if (!content) return;

    if (appState.viajeroTab === 'reservas') {
      const rer = () => renderMisReservasInto(content, rer);
      await rer();
    } else if (appState.viajeroTab === 'datos') {
      renderViajeroDatosTab(content, u);
    } else {
      await renderViajeroMovimientosTab(content, u);
    }
  }

  function renderViajeroDatosTab(content, u) {
    content.innerHTML = `
      <div class="panel-card">
        <h3 style="margin-top:0;">Mis datos</h3>
        <p class="field-hint" style="margin-top:0;">Actualiza tu información de contacto. El correo es el identificador de tu cuenta y no se puede cambiar.</p>
        <form id="form-viajero-datos" class="form-grid-2">
          <div class="field"><label for="vj-nombre">Nombre completo *</label><input type="text" id="vj-nombre" required value="${escapeHtml(u.nombre || '')}"></div>
          <div class="field"><label for="vj-fono">Teléfono / WhatsApp *</label><input type="tel" id="vj-fono" required value="${escapeHtml(u.telefono || '')}"></div>
          <div class="field"><label for="vj-email">Correo electrónico</label><input type="email" id="vj-email" value="${escapeHtml(u.email || '')}" disabled></div>
          <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-forest btn-sm">Guardar cambios</button></div>
        </form>
      </div>
      <div class="panel-card">
        <h3 style="margin-top:0;">Cambiar contraseña</h3>
        <p class="field-hint" style="margin-top:0;">Mínimo 8 caracteres, con al menos una mayúscula y un número.</p>
        <form id="form-viajero-pass" class="form-grid-2">
          <div class="field"><label for="vj-pass1">Nueva contraseña *</label><input type="password" id="vj-pass1" required></div>
          <div class="field"><label for="vj-pass2">Repetir contraseña *</label><input type="password" id="vj-pass2" required></div>
          <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-outline btn-sm">Actualizar contraseña</button></div>
        </form>
      </div>
    `;

    document.getElementById('form-viajero-datos').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const updated = await Store.updateUserProfile(u.email, {
          nombre: document.getElementById('vj-nombre').value,
          telefono: document.getElementById('vj-fono').value
        });
        appState.currentUser = { ...appState.currentUser, nombre: updated.nombre, telefono: updated.telefono };
        saveSessionUser(appState.currentUser);
        renderHeaderAuthCluster();
        showToast('Datos actualizados.');
        renderViajeroPanel();
      } catch (err) { showToast(err.message, true); }
    });

    document.getElementById('form-viajero-pass').addEventListener('submit', async (e) => {
      e.preventDefault();
      const p1 = document.getElementById('vj-pass1').value;
      const p2 = document.getElementById('vj-pass2').value;
      if (p1 !== p2) { showToast('Las contraseñas no coinciden.', true); return; }
      try {
        await Store.resetPassword(u.email, p1);
        showToast('Contraseña actualizada.');
        e.target.reset();
      } catch (err) { showToast(err.message, true); }
    });
  }

  async function renderViajeroMovimientosTab(content, u) {
    const [reservas, fichas, reviews] = await Promise.all([
      Store.getReservas({ clienteEmail: u.email }),
      Store.getFichas({ includePaused: true }),
      Store.getReviews()
    ]);
    const fichaTitle = (fid) => { const f = fichas.find((x) => x.id === fid); return f ? f.titulo : fid; };
    const myReviews = reviews.filter((rv) => (rv.clienteEmail || '').toLowerCase() === u.email.toLowerCase());

    const eventos = [];
    reservas.forEach((r) => {
      const base = `${r.codigo} · ${fichaTitle(r.fichaId)}`;
      if (r.createdAt) eventos.push({ fecha: r.createdAt, icon: '📝', titulo: 'Solicitud de reserva enviada', detalle: `${base} · Total ${formatCLP(r.totalTransferir)}` });
      if (r.voucher2ConfirmedAt) eventos.push({ fecha: r.voucher2ConfirmedAt, icon: '✅', titulo: 'Pago final confirmado', detalle: base });
      if (r.completedAt) eventos.push({ fecha: r.completedAt, icon: '🏁', titulo: 'Estadía/experiencia completada', detalle: base });
      if (r.fechaRechazo) eventos.push({ fecha: r.fechaRechazo, icon: '⛔', titulo: 'Reserva rechazada por el prestador', detalle: `${base}${r.motivoRechazo ? ' · ' + r.motivoRechazo : ''}` });
      if (r.fechaCancelacion) eventos.push({ fecha: r.fechaCancelacion, icon: '❌', titulo: `Reserva cancelada${r.canceladaPor === 'prestador' ? ' por el prestador' : ''}`, detalle: base });
      if (r.refund && r.refund.procesadoEn) eventos.push({ fecha: r.refund.procesadoEn, icon: '💸', titulo: 'Reembolso recibido', detalle: `${base} · ${formatCLP(r.refund.monto)}` });
      if (r.reprogramacion && r.reprogramacion.solicitadaEn) eventos.push({ fecha: r.reprogramacion.solicitadaEn, icon: '🔁', titulo: 'Reprogramación solicitada', detalle: `${base} → ${formatDateLabel(r.reprogramacion.fechaPropuesta)}` });
      if (r.reprogramacion && r.reprogramacion.resueltaEn) eventos.push({ fecha: r.reprogramacion.resueltaEn, icon: r.reprogramacion.estado === 'aceptada' ? '🔁' : '🚫', titulo: r.reprogramacion.estado === 'aceptada' ? 'Reprogramación aceptada' : 'Reprogramación rechazada', detalle: base });
    });
    myReviews.forEach((rv) => {
      const when = rv.createdAt || rv.fecha;
      if (when) eventos.push({ fecha: when, icon: '⭐', titulo: 'Evaluación enviada', detalle: `${fichaTitle(rv.fichaId)} · ${rv.calificacion}★` });
    });
    eventos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    const fmt = (iso) => {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    };

    content.innerHTML = `
      <div class="panel-card">
        <h3 style="margin-top:0;">Historial de movimientos</h3>
        <p class="field-hint" style="margin-top:0;">Solicitudes, pagos, cancelaciones, reembolsos, reprogramaciones y evaluaciones de tu cuenta.</p>
        ${
          eventos.length === 0
            ? '<div class="notice">Aún no hay movimientos registrados en tu cuenta.</div>'
            : `<div class="item-list">${eventos
                .map(
                  (ev) => `
                  <div class="item-card" style="padding:10px 12px;">
                    <div class="item-card-head">
                      <div><strong>${ev.icon} ${escapeHtml(ev.titulo)}</strong><div class="field-hint">${escapeHtml(ev.detalle)}</div></div>
                      <span class="field-hint" style="white-space:nowrap;">${escapeHtml(fmt(ev.fecha))}</span>
                    </div>
                  </div>`
                )
                .join('')}</div>`
        }
      </div>
    `;
  }

  /* ========================================================================
     ROL 1: PORTAL PÚBLICO (PORTADA 15D + DESTACADOS + CATÁLOGO + FICHA)
     ======================================================================== */
  async function syncPublicExperienceCategories() {
    const expCats = await Store.getCategoriasExperiencia();
    const tipoSel = document.getElementById('filter-tipo-evento');
    if (tipoSel) {
      const prevVal = tipoSel.value || appState.filters.tipoEvento || 'Todos';
      tipoSel.innerHTML =
        `<option value="Todos">${escapeHtml(t('allExperiences'))}</option>` +
        expCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
      tipoSel.value = prevVal !== 'Todos' && expCats.includes(prevVal) ? prevVal : 'Todos';
    }
    const cats = ['Todas', 'Hospedajes', ...expCats];
    const chipsCats = document.getElementById('chips-categorias');
    if (chipsCats) {
      const activeChip =
        appState.filters.modalidad === 'evento_dia' && appState.filters.tipoEvento && appState.filters.tipoEvento !== 'Todos'
          ? appState.filters.tipoEvento
          : appState.filters.chipSelected || 'Todas';
      chipsCats.innerHTML = cats
        .map(
          (c) =>
            `<button type="button" class="chip chip-cat ${activeChip === c ? 'active' : ''}" data-chip-cat="${escapeHtml(c)}">${c === 'Todas' ? 'Todas las categorías' : escapeHtml(c)}</button>`
        )
        .join('');
    }
  }

  function initStaticClientElements() {
    const comunaOptions =
      `<option value="Todas">${escapeHtml(t('allDistricts'))}</option>` +
      Store.COMUNAS_BIOBIO.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

    document.getElementById('filter-comuna-aloj').innerHTML = comunaOptions;
    document.getElementById('filter-comuna-evento').innerHTML = comunaOptions;

    document.getElementById('footer-comunas').innerHTML = Store.COMUNAS_BIOBIO.map(
      (c) => `<span>${escapeHtml(c)}</span>`
    ).join('');

    syncPublicExperienceCategories();

    const modos = [
      { key: 'todos', label: 'Todos los emprendimientos' },
      { key: 'registrado', label: 'Con reservas online' },
      { key: 'vitrina', label: 'Solo vitrina (WhatsApp)' }
    ];
    const chipsModo = document.getElementById('chips-modo-operacion');
    if (chipsModo) {
      chipsModo.innerHTML = modos
        .map(
          (m) =>
            `<button type="button" class="chip chip-cat ${appState.filters.modoOperacion === m.key ? 'active' : ''}" data-chip-modo="${m.key}">${escapeHtml(m.label)}</button>`
        )
        .join('');
    }

    document.getElementById('filter-fecha-inicio').value = appState.filters.fechaInicio;
    document.getElementById('filter-fecha-fin').value = appState.filters.fechaFin;
    document.getElementById('filter-fecha-dia').value = appState.filters.fechaDia;
  }

  function syncSearchModeUI() {
    const isEvento = appState.filters.modalidad === 'evento_dia';
    document.querySelectorAll('[data-search-mode]').forEach((btn) => {
      const match = btn.getAttribute('data-search-mode') === appState.filters.modalidad;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', String(match));
    });
    document.getElementById('search-fields-alojamiento').style.display = isEvento ? 'none' : 'grid';
    document.getElementById('search-fields-evento').style.display = isEvento ? 'grid' : 'none';

    const heading = document.getElementById('catalog-heading');
    const sub = document.getElementById('catalog-subtitle');
    if (isEvento) {
      heading.textContent = t('catHeadingExp');
      sub.textContent = t('catSubExp');
    } else {
      heading.textContent = t('catHeadingAloj');
      sub.textContent = t('catSubAloj');
    }
  }

  async function renderHomepageSections() {
    const [portadas, allFichas, allMedia] = await Promise.all([
      Store.getDestacadosPortada(),
      Store.getFichas({ modalidad: 'todas' }),
      Store.getAllMedia()
    ]);

    const getFichaCoverSrc = (f) => {
      const approvedPhoto = allMedia.find((m) => m.fichaId === f.id && m.estado === 'aprobado' && m.tipo !== 'video');
      return approvedPhoto && !approvedPhoto.src.startsWith('idb:') ? approvedPhoto.src : f.imagenPortada;
    };

    // Sección A: Portada Destacada (Spotlight dinámico gestionado desde Admin)
    const portadaGrid = document.getElementById('portada-destacada-grid');
    const portadaDots = document.getElementById('portada-dots');
    const portadaControls = document.getElementById('portada-controls');
    if (global._biotourPortadaTimer) {
      clearInterval(global._biotourPortadaTimer);
      global._biotourPortadaTimer = null;
    }
    if (portadaGrid) {
      const validPortadas = portadas
        .map((p) => ({ p, ficha: allFichas.find((f) => f.id === p.fichaId) }))
        .filter((x) => Boolean(x.ficha));

      if (validPortadas.length === 0) {
        portadaGrid.innerHTML = `<div class="notice">No hay destinos destacados activos en este momento.</div>`;
        if (portadaDots) portadaDots.innerHTML = '';
        if (portadaControls) portadaControls.style.display = 'none';
      } else {
        if (portadaControls) portadaControls.style.display = validPortadas.length > 1 ? 'inline-flex' : 'none';
        portadaGrid.innerHTML = validPortadas
          .map(({ p, ficha }, idx) => `
              <article class="portada-card portada-spotlight-card ${idx === 0 ? 'is-featured-slide' : ''}" data-slide-idx="${idx}">
                <div class="portada-card-media" style="cursor:pointer;" data-open-ficha="${escapeHtml(ficha.id)}">
                  <img src="${escapeHtml(getFichaCoverSrc(ficha))}" alt="${escapeHtml(ficha.titulo)}" loading="lazy" decoding="async">
                  <span class="portada-floating-star">&#9733; ${escapeHtml(t('featuredBadge'))}</span>
                </div>
                <div class="portada-card-body">
                  <div>
                    <div class="ficha-card-meta-badges">
                      <span class="badge badge-cupon">&#9733; ${escapeHtml(t('featuredBadge'))}</span>
                      <span class="badge badge-comuna">${escapeHtml(ficha.comuna)}</span>
                    </div>
                    <h3 style="margin:6px 0 4px; cursor:pointer;" data-open-ficha="${escapeHtml(ficha.id)}">${escapeHtml(ficha.titulo)}</h3>
                    <p class="ficha-sub">${escapeHtml(p.subtitulo || ficha.subtitulo)}</p>
                  </div>
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-top:8px;">
                    <strong>${escapeHtml(t('fromPriceNight'))} ${formatCLP(ficha.tarifaBaja)} ${escapeHtml(Array.isArray(ficha.modalidades) && !ficha.modalidades.includes('alojamiento') ? t('perDay') : t('perNight'))}</strong>
                    <button type="button" class="btn btn-primary btn-sm" data-open-ficha="${escapeHtml(ficha.id)}">${escapeHtml(t('viewDestination'))}</button>
                  </div>
                </div>
              </article>
            `)
          .join('');

        let activeSlide = 0;
        const setSlide = (nextIdx, scrollMobile = false) => {
          activeSlide = (nextIdx + validPortadas.length) % validPortadas.length;
          const cards = portadaGrid.querySelectorAll('.portada-spotlight-card');
          cards.forEach((card, idx) => {
            card.classList.toggle('is-featured-slide', idx === activeSlide);
          });
          if (scrollMobile && cards[activeSlide] && global.innerWidth < 760) {
            portadaGrid.scrollTo({ left: cards[activeSlide].offsetLeft - 12, behavior: 'smooth' });
          }
          if (portadaDots) {
            portadaDots.querySelectorAll('.portada-dot').forEach((dot, idx) => {
              dot.classList.toggle('active', idx === activeSlide);
              dot.setAttribute('aria-current', idx === activeSlide ? 'true' : 'false');
            });
          }
        };

        if (portadaDots) {
          portadaDots.innerHTML =
            validPortadas.length > 1
              ? validPortadas
                  .map(
                    (_item, idx) =>
                      `<button type="button" class="portada-dot ${idx === 0 ? 'active' : ''}" data-portada-dot="${idx}" aria-label="Ver destacado ${idx + 1}"></button>`
                  )
                  .join('')
              : '';
          portadaDots.querySelectorAll('[data-portada-dot]').forEach((dot) => {
            dot.addEventListener('click', () => setSlide(Number(dot.getAttribute('data-portada-dot')) || 0, true));
          });
        }

        const prevBtn = document.getElementById('portada-prev');
        const nextBtn = document.getElementById('portada-next');
        if (prevBtn) prevBtn.onclick = () => setSlide(activeSlide - 1, true);
        if (nextBtn) nextBtn.onclick = () => setSlide(activeSlide + 1, true);

        const reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (validPortadas.length > 1 && !reducedMotion) {
          let paused = false;
          portadaGrid.onmouseenter = () => { paused = true; };
          portadaGrid.onmouseleave = () => { paused = false; };
          global._biotourPortadaTimer = setInterval(() => {
            if (!paused && document.getElementById('view-cliente').classList.contains('active')) {
              setSlide(activeSlide + 1);
            }
          }, 5500);
        }
      }
    }

    // Sección B: Hospedajes Destacados y Experiencias y servicios Destacados
    const destAloj = allFichas.filter((f) => f.destacado && (f.modalidades || []).includes('alojamiento')).slice(0, 3);
    const destExp = allFichas.filter((f) => f.destacado && (f.modalidades || []).includes('evento_dia')).slice(0, 3);

    const renderShowcaseCards = (list, mode) =>
      list
        .map((f) => {
          const isExp = mode === 'evento_dia';
          const units = (f.unidades || []).filter((u) => (isExp ? u.tipo === 'experiencia' : u.tipo === 'alojamiento'));
          const minPrice =
            units.length > 0
              ? units.reduce((m, u) => Math.min(m, Number(u.precioBase) || 0), Number(units[0].precioBase))
              : isExp
              ? f.tarifaDiaPersona || f.tarifaBaja
              : f.tarifaBaja;
          return `
            <article class="showcase-card">
              <div class="showcase-card-img" data-open-ficha="${escapeHtml(f.id)}">
                <img src="${escapeHtml(getFichaCoverSrc(f))}" alt="${escapeHtml(f.titulo)}">
              </div>
              <div class="showcase-card-body">
                <div class="ficha-card-meta-badges">
                  <span class="badge badge-comuna">${escapeHtml(f.comuna)}</span>
                  <span class="badge ${isExp ? 'badge-cielo' : 'badge-bosque'}">${isExp ? 'Experiencia' : 'Hospedaje'}</span>
                </div>
                <h3 style="margin:0; font-size:1.15rem; cursor:pointer;" data-open-ficha="${escapeHtml(f.id)}">${escapeHtml(f.titulo)}</h3>
                <p class="field-hint" style="margin:0;">${escapeHtml(f.subtitulo)}</p>
                <div style="margin-top:auto; padding-top:8px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <strong>Desde ${formatCLP(minPrice)}${isExp ? ' / pers.' : ' / noche'}</strong>
                  <button type="button" class="btn btn-outline btn-sm" style="min-height:40px;" data-open-ficha="${escapeHtml(f.id)}">Explorar</button>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

    const alojGrid = document.getElementById('destacados-aloj-grid');
    if (alojGrid) alojGrid.innerHTML = renderShowcaseCards(destAloj, 'alojamiento');

    const expGrid = document.getElementById('destacados-exp-grid');
    if (expGrid) expGrid.innerHTML = renderShowcaseCards(destExp, 'evento_dia');

    document.querySelectorAll('#portada-destacada-section [data-open-ficha], #destacados-duales-section [data-open-ficha]').forEach((el) => {
      el.addEventListener('click', () => openFichaDetail(el.getAttribute('data-open-ficha')));
    });
  }

  function normalizeSearchText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  async function renderClientCatalog(opts = {}) {
    stopActivePreviewVideo();
    syncSearchModeUI();
    if (!opts.skipHomepage) {
      await renderHomepageSections();
    }

    const textQuery = normalizeSearchText(appState.filters.texto);
    const storeFilters = textQuery
      ? { ...appState.filters, modalidad: 'todas', tipoEvento: 'Todos' }
      : appState.filters;
    const [rawFichas, allCoupons, allMedia, allPublicReviews, allEmps] = await Promise.all([
      Store.getFichas(storeFilters),
      Store.getCoupons(),
      Store.getAllMedia(),
      Store.getReviews({ onlyPublic: true }),
      Store.getEmprendedores()
    ]);
    const fichas = textQuery
      ? rawFichas.filter((f) => {
          const unitNames = Array.isArray(f.unidades) ? f.unidades.map((u) => u.nombre || '').join(' ') : '';
          const haystack = normalizeSearchText(`${f.titulo || ''} ${f.subtitulo || ''} ${f.comuna || ''} ${f.descripcion || ''} ${f.categoria || ''} ${unitNames}`);
          return haystack.includes(textQuery);
        })
      : rawFichas;
    const grid = document.getElementById('fichas-grid');
    const pagEl = document.getElementById('catalog-pagination');
    const banner = document.getElementById('active-filter-banner');
    const isEvento = appState.filters.modalidad === 'evento_dia';

    const activeChipKey =
      appState.filters.modalidad === 'evento_dia' && appState.filters.tipoEvento && appState.filters.tipoEvento !== 'Todos'
        ? appState.filters.tipoEvento
        : appState.filters.chipSelected || 'Todas';
    document.querySelectorAll('[data-chip-cat]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-chip-cat') === activeChipKey);
    });
    document.querySelectorAll('[data-chip-modo]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-chip-modo') === appState.filters.modoOperacion);
    });
    document.getElementById('filter-comuna-aloj').value = appState.filters.comuna;
    document.getElementById('filter-comuna-evento').value = appState.filters.comuna;

    if (appState.filters.fromAssistant) {
      const ramaLbl = appState.filters.modalidad === 'evento_dia'
        ? (appState.filters.tipoEvento && appState.filters.tipoEvento !== 'Todos' ? appState.filters.tipoEvento : 'Experiencias y servicios')
        : 'Hospedajes';
      const accLbl = Array.isArray(appState.filters.accesibilidad)
        ? (appState.filters.accesibilidad.length > 0 ? appState.filters.accesibilidad.join(', ') : 'Sin filtro especial')
        : appState.filters.accesibilidad;
      banner.style.display = 'flex';
      banner.style.flexWrap = 'wrap';
      banner.style.alignItems = 'center';
      banner.style.justifyContent = 'space-between';
      banner.style.gap = '10px';
      banner.innerHTML = `
        <span><strong>Resultados sugeridos:</strong> <em>${escapeHtml(ramaLbl)}</em> · ${appState.filters.presupuestoMax ? 'Hasta ' + formatCLP(appState.filters.presupuestoMax) : 'Sin límite'} · Facilidades: <em>${escapeHtml(accLbl)}</em> (${fichas.length}).</span>
        <span style="display:inline-flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-outline" id="btn-banner-reopen-assistant">↺ Cambiar respuestas</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-banner-clear-assistant">✕ Ver todo el catálogo</button>
        </span>
      `;
      const btnClearAsist = document.getElementById('btn-banner-clear-assistant');
      if (btnClearAsist) btnClearAsist.addEventListener('click', clearClientFilters);
      const btnReopenAsist = document.getElementById('btn-banner-reopen-assistant');
      if (btnReopenAsist) {
        btnReopenAsist.addEventListener('click', () => {
          appState.assistant.step = 1;
          renderAssistantStep();
          openModal('modal-assistant');
        });
      }
    } else {
      banner.style.display = 'none';
    }

    if (fichas.length === 0) {
      if (pagEl) pagEl.hidden = true;
      grid.innerHTML = `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center;">
          <h3>No encontramos resultados con esos filtros</h3>
          <p>Prueba cambiando la búsqueda, comuna, fecha o limpiando los filtros para ver todo el catálogo.</p>
          <button type="button" class="btn btn-primary" id="btn-empty-reset">${escapeHtml(t('clearFilters'))}</button>
        </div>
      `;
      const btn = document.getElementById('btn-empty-reset');
      if (btn) btn.addEventListener('click', clearClientFilters);
      return;
    }

    const pageSize = Number(appState.filters.catalogPageSize) || 6;
    const totalPages = Math.max(1, Math.ceil(fichas.length / pageSize));
    let curPage = Number(appState.filters.catalogPage) || 1;
    if (curPage < 1) curPage = 1;
    if (curPage > totalPages) curPage = totalPages;
    appState.filters.catalogPage = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const pageFichas = fichas.slice(startIdx, startIdx + pageSize);

    if (pagEl) {
      if (fichas.length > pageSize) {
        pagEl.hidden = false;
        pagEl.innerHTML = `
          <span class="field-hint" style="font-size:0.88rem;">Mostrando <strong>${startIdx + 1}–${Math.min(fichas.length, startIdx + pageSize)}</strong> de <strong>${fichas.length}</strong> destinos</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" id="cat-pg-prev" ${curPage <= 1 ? 'disabled' : ''}>&larr; Anterior</button>
            <span style="font-weight:700; font-size:0.9rem;">Página ${curPage} de ${totalPages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="cat-pg-next" ${curPage >= totalPages ? 'disabled' : ''}>Siguiente &rarr;</button>
          </div>
        `;
        const prevBtn = document.getElementById('cat-pg-prev');
        const nextBtn = document.getElementById('cat-pg-next');
        if (prevBtn) prevBtn.addEventListener('click', () => { appState.filters.catalogPage = Math.max(1, curPage - 1); renderClientCatalog(); document.getElementById('catalogo-experiencias')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        if (nextBtn) nextBtn.addEventListener('click', () => { appState.filters.catalogPage = Math.min(totalPages, curPage + 1); renderClientCatalog(); document.getElementById('catalogo-experiencias')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      } else {
        pagEl.hidden = true;
        pagEl.innerHTML = '';
      }
    }

    const fichaSlidesMap = new Map();
    const fichaVideoMap = new Map();

    grid.innerHTML = pageFichas
      .map((f) => {
        const activeCoupon = allCoupons.find((c) => c.activo && (c.alcance === 'global' || c.fichaId === f.id));
        const approvedMedia = allMedia.filter((m) => m.fichaId === f.id && m.estado === 'aprobado');
        const approvedPhotos = approvedMedia.filter((m) => m.tipo !== 'video');
        const approvedVideo = approvedMedia.find((m) => m.tipo === 'video') || null;
        if (approvedVideo) fichaVideoMap.set(f.id, approvedVideo);

        const slides =
          approvedPhotos.length > 0
            ? approvedPhotos
            : [{ id: 'cover-' + f.id, tipo: 'imagen', titulo: f.titulo, src: f.imagenPortada, blobKey: null }];
        fichaSlidesMap.set(f.id, slides);

        const currentIdx = (cardCarouselIndexMap.get(f.id) || 0) % slides.length;
        cardCarouselIndexMap.set(f.id, currentIdx);
        const activeSlide = slides[currentIdx];
        const isIdbSlide = activeSlide.src && activeSlide.src.startsWith('idb:');
        const slideImgAttr = isIdbSlide
          ? `data-idb-key="${escapeHtml(activeSlide.blobKey)}" src="${escapeHtml(f.imagenPortada)}"`
          : `src="${escapeHtml(activeSlide.src)}"`;

        const units = Array.isArray(f.unidades) ? f.unidades.filter((u) => u.activo !== false) : [];
        const unitCountLabel = units.length > 0 ? `${units.length} modalidades` : '';
        const fichaReviews = allPublicReviews.filter((r) => r.fichaId === f.id);
        const avgPublic = fichaReviews.length > 0
          ? fichaReviews.reduce((acc, r) => acc + (Number(r.calificacion) || 0), 0) / fichaReviews.length
          : null;
        const ratingInfo = Store.getRatingRangeInfo(avgPublic, fichaReviews.length);
        const ratingLineHtml = ratingInfo.sinEvaluaciones
          ? `<div class="ficha-rating-row"><span class="badge badge-cielo">Nuevo en BioTour</span><span class="field-hint" style="font-size:0.82rem;">Sin evaluaciones todavía</span></div>`
          : `<div class="ficha-rating-row"><span class="star-pill star-pill-${escapeHtml(ratingInfo.bandKey || 'excelente')}">★ ${escapeHtml(ratingInfo.promedioTexto)} · ${escapeHtml(ratingInfo.etiqueta)}</span><span class="field-hint" style="font-size:0.82rem;">· ${ratingInfo.total} ${ratingInfo.total === 1 ? 'evaluación' : 'evaluaciones'}</span></div>`;

        const fichaIsOnlyExp = Array.isArray(f.modalidades) && !f.modalidades.includes('alojamiento');
        const showAsExp = isEvento || fichaIsOnlyExp;
        const headlinePriceHtml = showAsExp
          ? `
            <span class="headline-price-main">Desde ${formatCLP(f.tarifaDiaPersona || f.tarifaBaja)} / persona</span>
            <span class="headline-price-note">${escapeHtml(f.horarioDia || 'Por horario')} · ${escapeHtml(unitCountLabel)}</span>
          `
          : `
            <span class="headline-price-main">Desde ${formatCLP(f.tarifaParejas || f.tarifaBaja)}</span>
            <span class="headline-price-note">Tarifa referencial · ${escapeHtml(unitCountLabel || `Mín. ${f.minNoches} noche(s)`)}</span>
          `;

        const dotsHtml =
          slides.length > 1
            ? `
              <div class="card-carousel-dots" aria-label="Selector de fotos">
                ${slides
                  .slice(0, 6)
                  .map(
                    (_s, idx) =>
                      `<button type="button" class="card-carousel-dot ${idx === currentIdx ? 'active' : ''}" data-carousel-dot="${idx}" data-ficha-id="${escapeHtml(f.id)}" aria-label="Foto ${idx + 1}"></button>`
                  )
                  .join('')}
              </div>
            `
            : '';

        return `
          <article class="ficha-card">
            <div class="ficha-media" data-card-media="${escapeHtml(f.id)}">
              <img class="ficha-media-img" ${slideImgAttr} alt="${escapeHtml(activeSlide.titulo || f.titulo)} en ${escapeHtml(f.comuna)}" loading="lazy" decoding="async">
              ${
                approvedVideo
                  ? `<div class="card-hover-video-wrap" data-video-wrap="${escapeHtml(f.id)}"><span class="card-video-badge">▶ Video</span></div>`
                  : ''
              }
              ${
                slides.length > 1
                  ? `
                    <button type="button" class="card-carousel-btn prev" data-carousel-prev="${escapeHtml(f.id)}" aria-label="Foto anterior">&lsaquo;</button>
                    <button type="button" class="card-carousel-btn next" data-carousel-next="${escapeHtml(f.id)}" aria-label="Foto siguiente">&rsaquo;</button>
                  `
                  : ''
              }
              ${dotsHtml}
            </div>
            <div class="ficha-body">
              <div class="ficha-card-meta-badges">
                <span class="badge badge-comuna">${escapeHtml(f.comuna)}</span>
                ${f.destacado ? `<span class="badge badge-bosque">${escapeHtml(t('featuredBiobio'))}</span>` : ''}
                ${activeCoupon ? `<span class="badge badge-cupon">Cupón: ${escapeHtml(activeCoupon.codigo)}</span>` : ''}
              </div>
              <div>
                <h3 class="ficha-title" style="cursor:pointer;" data-open-ficha="${escapeHtml(f.id)}">${escapeHtml(f.titulo)}</h3>
                ${ratingLineHtml}
                <p class="ficha-sub">${escapeHtml(f.subtitulo)}</p>
              </div>

              <div class="service-tags">
                ${f.servicios
                  .slice(0, 3)
                  .map((s) => `<span class="service-tag">${escapeHtml(s)}</span>`)
                  .join('')}
              </div>

              <div class="ficha-headline-price">
                ${headlinePriceHtml}
              </div>

              <div class="ficha-footer">
                ${(() => {
                  const empMatch = allEmps.find((e) => e.id === f.emprendedorId);
                  const isVitrina = global.BioTourFormalizacion && !global.BioTourFormalizacion.getOperatingMode(empMatch).canUseBookings;
                  if (isVitrina) {
                    return `
                      <span class="badge badge-cielo">Vitrina · Contacto WhatsApp</span>
                      <button type="button" class="btn btn-outline" data-open-ficha="${escapeHtml(f.id)}">
                        Ver ficha y WhatsApp
                      </button>
                    `;
                  }
                  return `
                    <span class="badge badge-ok" style="font-size:0.78rem;">Reserva online</span>
                    <button type="button" class="btn btn-primary" data-open-ficha="${escapeHtml(f.id)}">
                      ${escapeHtml(t('btnViewBook'))}
                    </button>
                  `;
                })()}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    await hydrateIdbMedia(grid);
    grid.querySelectorAll('img.ficha-media-img').forEach((img) => {
      img.addEventListener('error', () => {
        if (!img.dataset.fallbackApplied) {
          img.dataset.fallbackApplied = '1';
          img.src = './assets/hero.jpg';
        }
      });
    });

    const updateCardSlide = async (fichaId, nextIdx) => {
      const slides = fichaSlidesMap.get(fichaId);
      if (!slides || slides.length === 0) return;
      const safeIdx = ((nextIdx % slides.length) + slides.length) % slides.length;
      cardCarouselIndexMap.set(fichaId, safeIdx);
      const slide = slides[safeIdx];
      const mediaEl = grid.querySelector(`[data-card-media="${fichaId}"]`);
      if (!mediaEl) return;
      const img = mediaEl.querySelector('.ficha-media-img');
      if (img) {
        if (slide.src && slide.src.startsWith('idb:') && slide.blobKey) {
          const url = await Store.getMediaBlobUrl(slide.blobKey);
          if (url) img.src = url;
        } else {
          img.src = slide.src;
        }
        img.alt = slide.titulo || fichaId;
      }
      mediaEl.querySelectorAll('.card-carousel-dot').forEach((d, idx) => {
        d.classList.toggle('active', idx === safeIdx);
      });
    };

    grid.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fid = btn.getAttribute('data-carousel-prev');
        updateCardSlide(fid, (cardCarouselIndexMap.get(fid) || 0) - 1);
      });
    });

    grid.querySelectorAll('[data-carousel-next]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fid = btn.getAttribute('data-carousel-next');
        updateCardSlide(fid, (cardCarouselIndexMap.get(fid) || 0) + 1);
      });
    });

    grid.querySelectorAll('[data-carousel-dot]').forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        const fid = dot.getAttribute('data-ficha-id');
        const idx = Number(dot.getAttribute('data-carousel-dot')) || 0;
        updateCardSlide(fid, idx);
      });
    });

    grid.querySelectorAll('[data-card-media]').forEach((mediaEl) => {
      const fid = mediaEl.getAttribute('data-card-media');
      mediaEl.addEventListener('click', () => openFichaDetail(fid));

      const videoItem = fichaVideoMap.get(fid);
      const isDesktopHover =
        typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      if (videoItem && isDesktopHover) {
        mediaEl.addEventListener('mouseenter', () => {
          if (hoverPreviewTimer) clearTimeout(hoverPreviewTimer);
          hoverPreviewTimer = setTimeout(async () => {
            stopActivePreviewVideo();
            const wrap = mediaEl.querySelector(`[data-video-wrap="${fid}"]`);
            if (!wrap) return;
            let vid = wrap.querySelector('video');
            if (!vid) {
              vid = document.createElement('video');
              vid.className = 'card-hover-video';
              vid.muted = true;
              vid.loop = true;
              vid.playsInline = true;
              vid.preload = 'none';
              wrap.insertBefore(vid, wrap.firstChild);
            }
            const resolvedUrl = videoItem.blobKey ? await Store.getMediaBlobUrl(videoItem.blobKey) : videoItem.src;
            if (!resolvedUrl) return;
            if (vid.src !== resolvedUrl) vid.src = resolvedUrl;
            wrap.classList.add('active');
            activePreviewVideo = vid;
            activePreviewWrap = wrap;
            vid.play().catch(() => {});
          }, 400);
        });

        mediaEl.addEventListener('mouseleave', () => {
          if (hoverPreviewTimer) {
            clearTimeout(hoverPreviewTimer);
            hoverPreviewTimer = null;
          }
          const wrap = mediaEl.querySelector(`[data-video-wrap="${fid}"]`);
          if (wrap && activePreviewWrap === wrap) stopActivePreviewVideo();
        });
      }
    });

    grid.querySelectorAll('[data-open-ficha]').forEach((btn) => {
      btn.addEventListener('click', () => openFichaDetail(btn.getAttribute('data-open-ficha')));
    });
  }

  function clearAssistantConstraints() {
    appState.filters.presupuestoMax = 0;
    appState.filters.accesibilidad = 'Ninguna';
    appState.filters.fromAssistant = false;
  }

  function clearClientFilters() {
    appState.filters = {
      ...appState.filters,
      comuna: 'Todas',
      categoria: 'Todas',
      modoOperacion: 'todos',
      tipoEvento: 'Todos',
      personas: 0,
      presupuestoMax: 0,
      accesibilidad: 'Ninguna',
      fechaInicio: '',
      fechaFin: '',
      fechaDia: '',
      fromAssistant: false
    };
    document.getElementById('filter-personas-aloj').value = '0';
    document.getElementById('filter-tipo-evento').value = 'Todos';
    document.getElementById('filter-fecha-inicio').value = '';
    document.getElementById('filter-fecha-fin').value = '';
    document.getElementById('filter-fecha-dia').value = '';
    appState.filters.texto = '';
    appState.filters.chipSelected = 'Todas';
    appState.filters.catalogPage = 1;
    const textSearchEl = document.getElementById('catalog-text-search');
    if (textSearchEl) textSearchEl.value = '';
    const clearTextBtn = document.getElementById('btn-clear-text-search');
    if (clearTextBtn) clearTextBtn.hidden = true;
    renderClientCatalog();
  }

  /* ---------- Orientación en 3 Clics ---------- */
  function openAssistantModal() {
    appState.assistant = { step: 1, modalidad: 'alojamiento', tipoEvento: 'Todos', categoria: 'Todas', presupuestoMax: 0, accesibilidad: [] };
    const titleEl = document.getElementById('assistant-title');
    if (titleEl) titleEl.textContent = t('asistModalTitle');
    renderAssistantStep();
    openModal('modal-assistant');
  }

  async function renderAssistantStep() {
    const body = document.getElementById('assistant-body');
    const st = appState.assistant;
    if (!Array.isArray(st.accesibilidad)) st.accesibilidad = [];
    const stepperHtml = `
      <div class="stepper">
        <div class="step-pill ${st.step === 1 ? 'active' : st.step > 1 ? 'done' : ''}">${escapeHtml(t('asistStep1'))}</div>
        <div class="step-pill ${st.step === 2 ? 'active' : st.step > 2 ? 'done' : ''}">${escapeHtml(t('asistStep2'))}</div>
        <div class="step-pill ${st.step === 3 ? 'active' : ''}">${escapeHtml(t('asistStep3'))}</div>
      </div>
    `;

    if (st.step === 1) {
      const expCatsDynamic = await Store.getCategoriasExperiencia();
      body.innerHTML = `
        ${stepperHtml}
        <h3 style="margin-bottom:10px;">${escapeHtml(t('asistQ1'))}</h3>
        <div class="item-list" style="margin-bottom:14px;">
          <button type="button" class="btn btn-outline btn-block" data-asist-pick="hospedaje">${escapeHtml(t('asistOptStays'))}</button>
          <button type="button" class="btn btn-outline btn-block" data-asist-pick="experiencias">${escapeHtml(t('asistOptExp'))}</button>
        </div>
        <div style="font-size:0.84rem; font-weight:700; color:var(--texto-suave); margin-bottom:8px;">${escapeHtml(t('asistOrCat'))}</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${expCatsDynamic.map(
            (cat) => `<button type="button" class="chip chip-cat" data-asist-exp-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
          ).join('')}
        </div>
      `;
      body.querySelectorAll('[data-asist-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          const pick = b.getAttribute('data-asist-pick');
          st.modalidad = pick === 'experiencias' ? 'evento_dia' : 'alojamiento';
          st.tipoEvento = 'Todos';
          st.categoria = 'Todas';
          st.step = 2;
          renderAssistantStep();
        });
      });
      body.querySelectorAll('[data-asist-exp-cat]').forEach((b) => {
        b.addEventListener('click', () => {
          st.modalidad = 'evento_dia';
          st.tipoEvento = b.getAttribute('data-asist-exp-cat');
          st.categoria = 'Todas';
          st.step = 2;
          renderAssistantStep();
        });
      });
    } else if (st.step === 2) {
      const isExp = st.modalidad === 'evento_dia';
      const options = isExp
        ? [
            { val: 25000, label: `${t('asistUpTo')} $25.000` },
            { val: 50000, label: `${t('asistUpTo')} $50.000` },
            { val: 0, label: t('asistNoBudget') }
          ]
        : [
            { val: 65000, label: `${t('asistUpTo')} $65.000` },
            { val: 95000, label: `${t('asistUpTo')} $95.000` },
            { val: 0, label: t('asistNoBudget') }
          ];
      body.innerHTML = `
        ${stepperHtml}
        <h3 style="margin-bottom:10px;">${escapeHtml(t('asistQ2'))}</h3>
        <div class="item-list">
          ${options
            .map(
              (o) =>
                `<button type="button" class="btn btn-outline btn-block" data-asist-budget="${o.val}">${escapeHtml(o.label)}</button>`
            )
            .join('')}
        </div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-sm btn-outline" id="asist-back-1">${escapeHtml(t('asistBack'))}</button>
        </div>
      `;
      body.querySelectorAll('[data-asist-budget]').forEach((b) => {
        b.addEventListener('click', () => {
          st.presupuestoMax = Number(b.getAttribute('data-asist-budget'));
          st.step = 3;
          renderAssistantStep();
        });
      });
      document.getElementById('asist-back-1').addEventListener('click', () => {
        st.step = 1;
        renderAssistantStep();
      });
    } else {
      const options = [
        { val: 'Acceso sin escaleras', label: t('asistAcc1') },
        { val: 'Baño accesible', label: t('asistAcc2') },
        { val: 'Estacionamiento', label: t('asistAcc3') }
      ];
      body.innerHTML = `
        ${stepperHtml}
        <h3 style="margin-bottom:6px;">${escapeHtml(t('asistQ3'))}</h3>
        <p class="field-hint" style="margin-top:0; margin-bottom:12px;">${escapeHtml(t('asistQ3Hint'))}</p>
        <div class="item-list" style="margin-bottom:16px;">
          ${options
            .map(
              (o) => `
              <label class="offer-mode-card" style="box-shadow:none; padding:10px 14px;">
                <input type="checkbox" class="asist-acc-check" value="${escapeHtml(o.val)}" ${st.accesibilidad.includes(o.val) ? 'checked' : ''}>
                <span>${escapeHtml(o.label)}</span>
              </label>
            `
            )
            .join('')}
        </div>
        <div style="display:flex; gap:10px; align-items:center; justify-content:space-between;">
          <button type="button" class="btn btn-sm btn-outline" id="asist-back-2">${escapeHtml(t('asistBack'))}</button>
          <button type="button" class="btn btn-primary" id="asist-apply-btn" style="flex:1;">${escapeHtml(t('asistApply'))}</button>
        </div>
      `;
      document.getElementById('asist-apply-btn').addEventListener('click', async () => {
        const checked = Array.from(body.querySelectorAll('.asist-acc-check:checked')).map((el) => el.value);
        st.accesibilidad = checked;
        appState.filters.modalidad = st.modalidad || 'alojamiento';
        appState.filters.categoria = 'Todas';
        appState.filters.tipoEvento = st.tipoEvento || 'Todos';
        appState.filters.presupuestoMax = st.presupuestoMax;
        appState.filters.accesibilidad = checked.length > 0 ? checked : 'Ninguna';
        appState.filters.comuna = 'Todas';
        appState.filters.fechaInicio = '';
        appState.filters.fechaFin = '';
        appState.filters.fechaDia = '';
        appState.filters.texto = '';
        appState.filters.catalogPage = 1;
        appState.filters.chipSelected = appState.filters.modalidad === 'evento_dia'
          ? (appState.filters.tipoEvento && appState.filters.tipoEvento !== 'Todos' ? appState.filters.tipoEvento : 'Todas')
          : 'Hospedajes';
        appState.filters.fromAssistant = true;
        const textSearchEl = document.getElementById('catalog-text-search');
        if (textSearchEl) textSearchEl.value = '';
        const clearTextBtn = document.getElementById('btn-clear-text-search');
        if (clearTextBtn) clearTextBtn.hidden = true;
        const tipoSel = document.getElementById('filter-tipo-evento');
        if (tipoSel) tipoSel.value = appState.filters.tipoEvento;
        syncSearchModeUI();
        await Store.recordVisit('asistente');
        closeModal('modal-assistant');
        await renderClientCatalog();
        document.getElementById('catalogo-experiencias').scrollIntoView({ behavior: 'smooth' });
        showToast(t('asistToast'));
      });
      document.getElementById('asist-back-2').addEventListener('click', () => {
        st.step = 2;
        renderAssistantStep();
      });
    }
  }

  /* ---------- S5: Consulta vía WhatsApp Oficial BioTour (Catalina) ---------- */
  async function openDirectContactModal(fichaId, canal) {
    appState.directContact = { fichaId, canal: canal || 'WhatsApp', result: null };
    await renderDirectContactModal();
    openModal('modal-direct-contact');
  }

  async function renderDirectContactModal() {
    const dc = appState.directContact;
    const [ficha, cfg] = await Promise.all([Store.getFichaById(dc.fichaId), Store.getBioTourConfig()]);
    const bioPhone = cfg.whatsappOficial || cfg.telefonoComercial || '+56 9 8200 4410';
    const body = document.getElementById('direct-contact-body');

    if (!dc.result) {
      const isWa = dc.canal === 'WhatsApp';
      body.innerHTML = `
        <p style="margin-top:0;">
          Te conectaremos con el <strong>equipo oficial BioTour</strong> para orientarte sobre disponibilidad, horarios o accesibilidad en <strong>${escapeHtml(ficha.titulo)}</strong> (${escapeHtml(ficha.comuna)}).
        </p>
        <form id="form-direct-contact">
          <div class="field">
            <label for="dc-nombre">Tu nombre (opcional)</label>
            <input type="text" id="dc-nombre" placeholder="Ej: Rosa Sepúlveda">
          </div>
          <div class="field">
            <label for="dc-motivo">Motivo de consulta</label>
            <select id="dc-motivo">
              <option value="Disponibilidad">Disponibilidad de fechas</option>
              <option value="Accesibilidad">Accesibilidad y detalles del recinto</option>
              <option value="Evento grupal">Experiencia o evento grupal</option>
              <option value="Consulta general">Consulta general antes de reservar</option>
            </select>
          </div>
          <button type="submit" class="btn ${isWa ? 'btn-whatsapp' : 'btn-dark'} btn-block">
            ${isWa ? 'Abrir WhatsApp oficial BioTour' : 'Ver teléfono oficial BioTour'}
          </button>
        </form>
      `;

      document.getElementById('form-direct-contact').addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await Store.registerDirectContact({
          fichaId: ficha.id,
          emprendedorId: ficha.emprendedorId,
          canal: dc.canal,
          clienteNombre: document.getElementById('dc-nombre').value || 'Viajero BioTour',
          motivo: document.getElementById('dc-motivo').value
        });
        dc.result = res;
        renderDirectContactModal();
      });
      return;
    }

    const { record, telBioTour } = dc.result;
    const phoneDigits = sanitizePhoneForWhatsApp(telBioTour || bioPhone);
    const waText = encodeURIComponent(
      `Hola equipo BioTour, consulto por ${ficha.titulo} (${ficha.comuna}) — Motivo: ${record.motivo}. Ref:${record.codigo}`
    );
    const waUrl = `https://wa.me/${phoneDigits}?text=${waText}`;

    body.innerHTML = `
      <div style="text-align:center; padding:6px 0 12px;">
        <span class="badge badge-ok" style="font-size:0.95rem; padding:7px 14px;">Código: ${escapeHtml(record.codigo)}</span>
        <h3 style="margin:12px 0 4px;">WhatsApp Oficial BioTour</h3>
        <p style="margin:0 0 12px; color:var(--texto-suave);">
          Consulta sobre: <strong>${escapeHtml(ficha.titulo)}</strong>
        </p>
      </div>

      ${
        record.canal === 'WhatsApp'
          ? `<a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-block" style="margin-bottom:10px;">
              Abrir WhatsApp BioTour (${escapeHtml(telBioTour || bioPhone)})
            </a>`
          : `<a href="tel:${escapeHtml((telBioTour || bioPhone).replace(/\s+/g, ''))}" class="btn btn-dark btn-block" style="margin-bottom:10px; font-size:1.1rem;">
              Llamar a BioTour: ${escapeHtml(telBioTour || bioPhone)}
            </a>`
      }

      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" style="flex:1;" id="btn-copy-dir-code">Copiar número y código</button>
        <button type="button" class="btn btn-forest" style="flex:1;" data-close-dc>Cerrar</button>
      </div>
    `;

    document.getElementById('btn-copy-dir-code').addEventListener('click', () => {
      copyToClipboard(`BioTour (${telBioTour || bioPhone}) — ${ficha.titulo} — Ref: ${record.codigo}`, 'Datos copiados.');
    });
    body.querySelector('[data-close-dc]').addEventListener('click', () => closeModal('modal-direct-contact'));
  }

  // Ícono de WhatsApp (SVG inline) para botones de contacto.
  function whatsappIconSvg() {
    return '<svg class="wa-ico" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-3px;margin-right:6px;"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.517 5.248l-.999 3.648 3.971-1.043zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>';
  }

  function renderDirectContactBlockHtml(fichaId) {
    return `
      <div class="direct-contact-box">
        <strong style="color:var(--verde-musgo); display:block;">¿Tienes dudas antes de reservar?</strong>
        <span class="field-hint">Te atendemos desde el canal oficial de BioTour para orientarte.</span>
        <div class="direct-contact-actions">
          <button type="button" class="btn btn-whatsapp btn-block" data-direct-canal="WhatsApp" data-direct-ficha="${escapeHtml(fichaId)}">
            ${whatsappIconSvg()} BioTour
          </button>
        </div>
      </div>
    `;
  }

  function bindDirectContactButtons(scopeEl) {
    scopeEl.querySelectorAll('[data-direct-canal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openDirectContactModal(btn.getAttribute('data-direct-ficha'), btn.getAttribute('data-direct-canal'));
      });
    });
  }

  /* ========================================================================
     FICHA COMPLETA: MULTI-UNIDAD + CARRITO + AUTH-GATE + 50/50 + 15 MIN
     ======================================================================== */
  function syncDestinoUrl(fichaId, mode = 'push') {
    try {
      const url = new URL(window.location.href);
      const current = url.searchParams.get('destino') || '';
      const next = fichaId ? String(fichaId).trim() : '';
      if (current === next) return;
      if (next) url.searchParams.set('destino', next);
      else url.searchParams.delete('destino');
      const target = url.pathname + url.search + url.hash;
      if (mode === 'replace') window.history.replaceState({ destino: next || null }, '', target);
      else window.history.pushState({ destino: next || null }, '', target);
    } catch (_) { /* ignore history restrictions */ }
  }

  async function openFichaDetail(fichaId, opts = {}) {
    stopActivePreviewVideo();
    stopCheckoutTimer();
    const ficha = await Store.getFichaById(fichaId);
    if (!ficha) {
      if (opts.skipHistory) syncDestinoUrl(null, 'replace');
      return;
    }
    if (!opts.skipHistory) syncDestinoUrl(fichaId, 'push');
    await Store.trackFichaView(fichaId);

    const start = appState.filters.fechaInicio || appState.filters.fechaDia || isoOffset(3);
    const end =
      appState.filters.fechaFin && appState.filters.fechaFin > start
        ? appState.filters.fechaFin
        : isoOffset(3 + Math.max(1, ficha.minNoches || 1));
    // Tamaño del grupo: hereda el "Huéspedes" del buscador; si no eligió, parte en 2.
    const grupoInicial = Math.max(1, Number(appState.filters.personas) || 2);

    const unitSlotDraft = {};
    const unitPaxDraft = {};
    (ficha.unidades || []).forEach((u) => {
      if (u.tipo === 'experiencia') {
        unitSlotDraft[u.id] = (u.bloquesHorarios && u.bloquesHorarios[0]) || 'Día completo';
        unitPaxDraft[u.id] = 2;
      }
    });

    // Conserva el carrito si el usuario vuelve a la misma ficha con items ya agregados;
    // sólo se reinicia al abrir un emprendimiento distinto o sin carrito previo.
    const prev = appState.booking;
    const keepCart =
      prev && prev.fichaId === fichaId && Array.isArray(prev.cartItems) && prev.cartItems.length > 0;
    if (keepCart) {
      prev.step = 1;
      prev.createdReserva = null;
      if (!prev.grupoPersonas) prev.grupoPersonas = grupoInicial;
    } else {
      appState.booking = {
        fichaId,
        step: 1,
        fechaInicio: start,
        fechaFin: end,
        grupoPersonas: grupoInicial,
        cartItems: [],
        selectedAddons: [],
        unitSlotDraft,
        unitPaxDraft,
        cuponCodigo: '',
        cuponResult: null,
        clienteNombre: (appState.currentUser && appState.currentUser.nombre) || '',
        clienteEmail: (appState.currentUser && appState.currentUser.email) || '',
        clienteTelefono: (appState.currentUser && appState.currentUser.telefono) || '',
        notas: '',
        aceptoTerminos: false,
        expiraTransferenciaEn: null,
        createdReserva: null
      };
    }

    document.querySelectorAll('.role-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('view-ficha-detalle').classList.add('active');
    await renderFichaDetailView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function closeFichaDetail(opts = {}) {
    stopCheckoutTimer();
    const fcBtn = document.getElementById('floating-cart-btn');
    if (fcBtn) fcBtn.hidden = true;
    document.querySelectorAll('.role-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('view-cliente').classList.add('active');
    appState.activeRole = 'cliente';
    if (!opts.skipHistory) syncDestinoUrl(null, 'push');
    await renderClientCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function openGalleryFullscreen(fichaId, initialIndex = 0, section = 'todas') {
    appState.galleryModal = { fichaId, section, index: initialIndex };
    await renderGalleryFullscreen();
    openModal('modal-gallery-fullscreen');
  }

  async function renderGalleryFullscreen() {
    const gm = appState.galleryModal;
    const ficha = await Store.getFichaById(gm.fichaId);
    if (!ficha) return;
    const rawMedia = await Store.getMediaByFicha(ficha.id, false);
    const allItems =
      rawMedia.length > 0
        ? rawMedia
        : [
            {
              id: 'cover-fallback',
              tipo: 'imagen',
              seccionGaleria: 'instalaciones',
              titulo: ficha.titulo,
              src: ficha.imagenPortada,
              blobKey: null
            }
          ];

    const filtered =
      gm.section === 'todas'
        ? allItems
        : allItems.filter((m) => Store.normalizeSeccionGaleriaKey(m.seccionGaleria) === gm.section);
    const items = filtered.length > 0 ? filtered : allItems;
    if (gm.index >= items.length || gm.index < 0) gm.index = 0;
    const current = items[gm.index];
    const currIsIdb = current.src && current.src.startsWith('idb:');
    const currAttr = currIsIdb ? `data-idb-key="${escapeHtml(current.blobKey)}"` : `src="${escapeHtml(current.src)}"`;

    document.getElementById('gallery-fullscreen-title').textContent = `Galería — ${ficha.titulo} (${items.length})`;
    const bodyEl = document.getElementById('gallery-fullscreen-body');

    const sectionPillsHtml = `
      <div class="section-pills-row" role="tablist" aria-label="Filtrar galería por etiqueta">
        <button type="button" class="section-pill-btn ${gm.section === 'todas' ? 'active' : ''}" data-gfs-sec="todas">
          Todas (${allItems.length})
        </button>
        ${Store.SECCIONES_GALERIA.map((sec) => {
          const cnt = allItems.filter((m) => Store.normalizeSeccionGaleriaKey(m.seccionGaleria) === sec.key).length;
          if (cnt === 0) return '';
          return `<button type="button" class="section-pill-btn ${gm.section === sec.key ? 'active' : ''}" data-gfs-sec="${sec.key}">${escapeHtml(sec.label)} (${cnt})</button>`;
        }).join('')}
      </div>
    `;

    bodyEl.innerHTML = `
      ${sectionPillsHtml}
      <div class="gallery-fs-stage">
        ${
          current.tipo === 'video'
            ? `<video controls preload="metadata" ${currAttr}></video>`
            : `<img ${currAttr} alt="${escapeHtml(current.titulo)}">`
        }
        ${
          items.length > 1
            ? `
              <button type="button" class="gallery-fs-nav prev" id="gfs-prev" aria-label="Archivo anterior">&lsaquo;</button>
              <button type="button" class="gallery-fs-nav next" id="gfs-next" aria-label="Archivo siguiente">&rsaquo;</button>
            `
            : ''
        }
      </div>
      <div class="gallery-stage-bar">
        <span><strong>${gm.index + 1} / ${items.length}:</strong> ${escapeHtml(current.titulo)}</span>
        <span class="badge badge-bosque">${escapeHtml(Store.getSeccionGaleriaLabel(current.seccionGaleria))}</span>
      </div>
      ${
        items.length > 1
          ? `
            <div class="gallery-thumbs">
              ${items
                .map((m, idx) => {
                  const isIdb = m.src && m.src.startsWith('idb:');
                  const attr = isIdb ? `data-idb-key="${escapeHtml(m.blobKey)}"` : `src="${escapeHtml(m.src)}"`;
                  return `
                    <button type="button" class="gallery-thumb ${idx === gm.index ? 'active' : ''}" data-gfs-thumb="${idx}" aria-label="${escapeHtml(m.titulo)}">
                      ${
                        m.tipo === 'video'
                          ? `<div class="gallery-thumb-video"><span>▶</span><span>Video</span></div>`
                          : `<img ${attr} alt="${escapeHtml(m.titulo)}">`
                      }
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
          : ''
      }
    `;

    await hydrateIdbMedia(bodyEl);

    bodyEl.querySelectorAll('[data-gfs-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gm.section = btn.getAttribute('data-gfs-sec');
        gm.index = 0;
        renderGalleryFullscreen();
      });
    });

    bodyEl.querySelectorAll('[data-gfs-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gm.index = Number(btn.getAttribute('data-gfs-thumb')) || 0;
        renderGalleryFullscreen();
      });
    });

    const prevBtn = document.getElementById('gfs-prev');
    const nextBtn = document.getElementById('gfs-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        gm.index = (gm.index - 1 + items.length) % items.length;
        renderGalleryFullscreen();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        gm.index = (gm.index + 1) % items.length;
        renderGalleryFullscreen();
      });
    }
  }

  function pruneIncompatibleAddons(ficha) {
    const b = appState.booking;
    if (!b || !Array.isArray(b.selectedAddons) || b.selectedAddons.length === 0) return;
    const selectedIds = new Set((b.cartItems || []).map((c) => c.unidadId));
    if (selectedIds.size === 0) {
      b.selectedAddons = [];
      return;
    }
    const addons = Array.isArray(ficha && ficha.serviciosAdicionales) ? ficha.serviciosAdicionales : [];
    b.selectedAddons = b.selectedAddons.filter((aid) => {
      const ad = addons.find((a) => a.id === aid && a.activo !== false);
      if (!ad) return false;
      const compat = Array.isArray(ad.modalidadesCompatibles) ? ad.modalidadesCompatibles : [];
      return compat.length === 0 || compat.some((uid) => selectedIds.has(uid));
    });
  }

  function updateCartQuantity(ficha, unit, delta) {
    const b = appState.booking;
    const existingIdx = b.cartItems.findIndex((c) => c.unidadId === unit.id);
    if (existingIdx === -1 && delta > 0) {
      b.cartItems.push({
        unidadId: unit.id,
        nombre: unit.nombre,
        tipo: unit.tipo,
        cantidad: 1,
        personas: unit.porPersona ? Math.min(unit.capacidad || 20, Math.max(1, b.unitPaxDraft[unit.id] || 2)) : unit.capacidad,
        bloqueHorario: unit.tipo === 'experiencia' ? b.unitSlotDraft[unit.id] || (unit.bloquesHorarios && unit.bloquesHorarios[0]) || 'Día completo' : null,
        precioUnitario: unit.precioBase
      });
    } else if (existingIdx !== -1) {
      const nextQty = Math.min(unit.stock || 5, (b.cartItems[existingIdx].cantidad || 1) + delta);
      if (nextQty <= 0) {
        b.cartItems.splice(existingIdx, 1);
      } else {
        b.cartItems[existingIdx].cantidad = nextQty;
      }
    }
    pruneIncompatibleAddons(ficha);
  }

  async function renderFichaDetailView() {
    stopCheckoutTimer();
    const b = appState.booking;
    const ficha = await Store.getFichaById(b.fichaId);
    if (!ficha) {
      await closeFichaDetail();
      return;
    }

    const [emps, media, disp, couponsAll, reviewsAll, cupos] = await Promise.all([
      Store.getEmprendedores(),
      Store.getMediaByFicha(ficha.id, false),
      Store.getDisponibilidad(ficha.id),
      Store.getCoupons(),
      Store.getReviews({ fichaId: ficha.id, onlyPublic: true }),
      Store.getCupos(ficha.id)
    ]);

    const emp = emps.find((e) => e.id === ficha.emprendedorId);
    const opMode = global.BioTourFormalizacion
      ? global.BioTourFormalizacion.getOperatingMode(emp)
      : { esEmpresa: true, canUseBookings: true };
    if (!opMode.canUseBookings && Array.isArray(b.cartItems) && b.cartItems.length > 0) {
      b.cartItems = [];
      b.selectedAddons = [];
    }
    const coupons = couponsAll.filter((c) => c.activo && (c.alcance === 'global' || c.fichaId === ficha.id));
    const policy = Store.getCancellationPolicyInfo(ficha.politicaCancelacion);

    const galleryItems =
      media.length > 0
        ? media
        : [
            {
              id: 'cover-fallback',
              tipo: 'imagen',
              seccionGaleria: 'instalaciones',
              titulo: ficha.titulo,
              src: ficha.imagenPortada,
              blobKey: null
            }
          ];

    const mainItem = galleryItems[0];
    const sideItems = galleryItems.slice(1, 5);
    const renderBentoMedia = (m) => {
      const isIdb = m.src && m.src.startsWith('idb:');
      const attr = isIdb ? `data-idb-key="${escapeHtml(m.blobKey)}"` : `src="${escapeHtml(m.src)}"`;
      if (m.tipo === 'video') {
        return `
          <video muted preload="metadata" ${attr}></video>
          <div class="bento-video-overlay">
            <span class="bento-play-icon">▶</span>
            <span>Ver video</span>
          </div>
        `;
      }
      return `<img ${attr} alt="${escapeHtml(m.titulo)}">`;
    };

    const units = Array.isArray(ficha.unidades) ? ficha.unidades.filter((u) => u.activo !== false) : [];
    const alojamientos = units.filter((u) => u.tipo === 'alojamiento');
    const experiencias = units.filter((u) => u.tipo === 'experiencia');
    const hasFechas = Boolean(b.fechaInicio && b.fechaFin && b.fechaFin > b.fechaInicio);
    const nochesSel = hasFechas ? Store.daysBetween(b.fechaInicio, b.fechaFin) : 0;
    const addonsAll = Array.isArray(ficha.serviciosAdicionales)
      ? ficha.serviciosAdicionales.filter((a) => a.activo !== false)
      : [];
    const selectedUnitIds = new Set((b.cartItems || []).map((c) => c.unidadId));
    // Patrón anexo: los servicios/experiencias y adicionales solo se ofrecen cuando el
    // huésped ya eligió una cabaña (como "¿quieres agregar postre?" tras pedir el plato).
    const tieneCabanaEnCarrito = (b.cartItems || []).some((c) => c.tipo === 'alojamiento');
    // Sub-paso de la ficha: 'select' (calendario + cabañas) → 'anexo' (¿sumar algo?).
    const hayAnexos = experiencias.length > 0 || compatAddons.length > 0;
    // Si pierdo la cabaña o no hay anexos, el paso 'anexo' no tiene sentido: vuelve a 'select'.
    if (b.fichaStep === 'anexo' && (!tieneCabanaEnCarrito || !hayAnexos)) b.fichaStep = 'select';
    // El paso 'carrito' (checkout embebido) requiere algo en el carrito,
    // salvo en la confirmación final (step 3), donde el carrito ya se vació tras crear la reserva.
    const reservaConfirmada = b.step === 3 && b.createdReserva;
    if (b.fichaStep === 'carrito' && !reservaConfirmada && (!Array.isArray(b.cartItems) || b.cartItems.length === 0)) b.fichaStep = 'select';
    const fichaStep = b.fichaStep === 'anexo' ? 'anexo' : (b.fichaStep === 'carrito' ? 'carrito' : 'select');
    // Solo los adicionales compatibles con las modalidades del carrito (los no disponibles no se muestran).
    const compatAddons = addonsAll.filter((ad) => {
      const compat = Array.isArray(ad.modalidadesCompatibles) ? ad.modalidadesCompatibles : [];
      return selectedUnitIds.size > 0 && (compat.length === 0 || compat.some((uid) => selectedUnitIds.has(uid)));
    });
    const avgPublic = reviewsAll.length > 0
      ? reviewsAll.reduce((acc, r) => acc + (Number(r.calificacion) || 0), 0) / reviewsAll.length
      : null;
    const ratingInfo = Store.getRatingRangeInfo(avgPublic, reviewsAll.length);

    // El botón "Calificar" solo aparece si el viajero realmente participó: debe tener
    // una reserva Completada para esta ficha, dentro de la ventana de evaluación y sin reseña previa.
    let canRateThisFicha = false;
    if (appState.currentUser) {
      const [misReservas, misReviews] = await Promise.all([
        Store.getReservas({ clienteEmail: appState.currentUser.email }),
        Store.getReviews()
      ]);
      const ventanaResenaDias = (Store.REFUND_SLAS && Store.REFUND_SLAS.ventanaEvaluacionDias) || 30;
      canRateThisFicha = misReservas.some((r) => {
        if (r.fichaId !== ficha.id || r.estado !== 'Completada') return false;
        const finIso = r.fechaFin || r.fechaInicio;
        if (!finIso) return false;
        const diasDesdeFin = Math.round((Date.now() - new Date(finIso + 'T23:59:59').getTime()) / 86400000);
        if (diasDesdeFin < 0 || diasDesdeFin > ventanaResenaDias) return false;
        return !misReviews.some((rv) => rv.reservaId === r.id);
      });
    }

    const stickyHtml = await buildFichaCartSummaryHtml(ficha, emp);

    // Checkout embebido en la ficha (paso 'carrito'): mismo componente que la antigua página de carrito.
    let checkoutHtml = '';
    if (fichaStep === 'carrito') {
      if (!b.step || b.step < 1 || b.step > 3) b.step = 1;
      checkoutHtml = await buildPropertyCartAndCheckoutHtml(ficha, emp, disp, coupons, policy);
    }

    // ¿Un alojamiento está libre en TODO el rango de fechas elegido?
    function alojLibreEnRango(u) {
      if (!hasFechas) return null; // sin fechas: desconocido
      return Store.datesBetweenPublic
        ? Store.datesBetweenPublic(b.fechaInicio, b.fechaFin).every((d) => cupos(u, d) > 0)
        : cupos(u, b.fechaInicio) > 0;
    }

    // ¿Hace falta ofrecer combinaciones? Sí cuando hay fechas y grupo, pero NINGUNA
    // cabaña que acomode al grupo por sí sola está libre en el rango.
    const grupoFicha = Math.max(1, Number(b.grupoPersonas) || 2);
    const hayCabanaDirecta =
      hasFechas &&
      alojamientos.some((u) => (Number(u.capacidad) || 1) >= grupoFicha && alojLibreEnRango(u) === true);
    const mostrarCombos = hasFechas && alojamientos.length > 0 && !hayCabanaDirecta;

    // Precio REAL por alojamiento (con temporada), para que el "total aprox." coincida
    // con el carrito y con los combos. Se calcula una vez por render.
    const preciosAloj = {};
    if (hasFechas) {
      await Promise.all(
        alojamientos.map(async (u) => {
          preciosAloj[u.id] = await Store.cotizarAlojamiento(ficha.id, [u.id], b.fechaInicio, b.fechaFin);
        })
      );
    }

    // Pinta una fila de unidad (alojamiento o experiencia) con botón inteligente.
    function renderUnitRow(u) {
      const cartEntry = b.cartItems.find((c) => c.unidadId === u.id);
      const qty = cartEntry ? cartEntry.cantidad : 0;
      const isExp = u.tipo === 'experiencia';
      let slotVal = (cartEntry && cartEntry.bloqueHorario) || b.unitSlotDraft[u.id] || (u.bloquesHorarios && u.bloquesHorarios[0]) || '';
      if (!cartEntry && isExp && b.fechaInicio && slotVal && cupos(u, b.fechaInicio, slotVal) === 0) {
        slotVal = (u.bloquesHorarios || []).find((sl) => cupos(u, b.fechaInicio, sl) > 0) || slotVal;
        b.unitSlotDraft[u.id] = slotVal;
      }
      const paxVal = (cartEntry && cartEntry.personas) || b.unitPaxDraft[u.id] || 2;

      // --- Estado de disponibilidad para ALOJAMIENTOS (botón inteligente) ---
      const libreRango = !isExp ? alojLibreEnRango(u) : null;
      const precioTotalAprox = !isExp && hasFechas ? (preciosAloj[u.id] != null ? preciosAloj[u.id] : u.precioBase * nochesSel) : 0;
      // ¿Cabe el grupo en esta cabaña?
      const grupo = Math.max(1, Number(b.grupoPersonas) || 2);
      const cabe = !isExp ? (Number(u.capacidad) || 1) >= grupo : true;

      // Bloque de precio / estado bajo el título (solo alojamientos)
      let estadoHtml = '';
      if (!isExp) {
        if (!cabe) {
          // No acomoda al grupo: no es una opción válida, aunque esté libre.
          estadoHtml = `<div class="unit-status unit-status-neutral" data-unit-small="${escapeHtml(u.id)}">
              👥 No alcanza para ${grupo} personas (hasta ${u.capacidad}).
              <span class="unit-busy-actions" data-combo-actions="${escapeHtml(u.id)}"></span>
            </div>`;
        } else if (!hasFechas) {
          estadoHtml = `<div class="unit-status unit-status-neutral">Elige fechas para ver el precio total y la disponibilidad.</div>`;
        } else if (libreRango) {
          estadoHtml = `<div class="unit-status unit-status-ok">✅ Libre · ${nochesSel} noche(s) · <strong>${formatCLP(precioTotalAprox)}</strong> total aprox.</div>`;
        } else {
          estadoHtml = `<div class="unit-status unit-status-busy" data-unit-busy="${escapeHtml(u.id)}">
              ⚠️ Ocupado en esas fechas.
              <span class="unit-busy-actions" data-busy-actions="${escapeHtml(u.id)}">Buscando alternativas…</span>
            </div>`;
        }
      }

      // --- Botón / control derecho ---
      let controlsHtml;
      if (!opMode.canUseBookings) {
        controlsHtml = `<div class="unit-controls"><span class="badge badge-cielo">${escapeHtml(t('onlyInquiry'))}</span></div>`;
      } else if (qty > 0) {
        controlsHtml = `<div class="unit-controls">
            <div class="unit-qty-stepper">
              <button type="button" data-unit-dec="${escapeHtml(u.id)}" aria-label="Disminuir">&minus;</button>
              <span>${qty}</span>
              <button type="button" data-unit-inc="${escapeHtml(u.id)}" aria-label="Aumentar">+</button>
            </div>
          </div>`;
      } else if (!isExp && !cabe) {
        // No acomoda al grupo → no se puede agregar.
        controlsHtml = `<div class="unit-controls">
            <button type="button" class="btn btn-sm" disabled style="opacity:.55; cursor:not-allowed;">No alcanza</button>
          </div>`;
      } else if (!isExp && !hasFechas) {
        // Alojamiento sin fechas → invitar a elegirlas
        controlsHtml = `<div class="unit-controls">
            <button type="button" class="btn btn-outline btn-sm" data-unit-check-dates="${escapeHtml(u.id)}">Ver disponibilidad</button>
          </div>`;
      } else if (!isExp && hasFechas && !libreRango) {
        // Alojamiento ocupado → el botón no agrega; las alternativas van en estadoHtml
        controlsHtml = `<div class="unit-controls">
            <button type="button" class="btn btn-sm" disabled style="opacity:.55; cursor:not-allowed;">No disponible</button>
          </div>`;
      } else {
        // Libre (o experiencia) → agregar
        controlsHtml = `<div class="unit-controls">
            <button type="button" class="btn btn-primary btn-sm" data-unit-add="${escapeHtml(u.id)}">+ Agregar</button>
          </div>`;
      }

      return `
        <div class="unit-row ${qty > 0 ? 'in-cart' : ''}">
          <div class="unit-info">
            <div class="unit-title-line">
              <strong>${escapeHtml(u.nombre)}</strong>
              <span class="badge ${isExp ? 'badge-cielo' : 'badge-bosque'}">${isExp ? 'Experiencia' : 'Hospedaje'}</span>
              <span class="badge badge-comuna">Hasta ${u.capacidad} pers.</span>
            </div>
            ${u.descripcion ? `<div class="field-hint">${escapeHtml(u.descripcion)}</div>` : ''}
            <div style="margin-top:4px; font-weight:700; color:var(--verde-musgo);">
              ${formatCLP(u.precioBase)} ${u.porPersona ? '/ persona' : isExp ? '/ servicio' : '/ noche'}
            </div>
            ${estadoHtml}
            ${
              opMode.canUseBookings && isExp && ((Array.isArray(u.bloquesHorarios) && u.bloquesHorarios.length > 0) || u.porPersona)
                ? `<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                    ${
                      u.porPersona
                        ? `<label style="font-size:0.84rem; display:inline-flex; align-items:center; gap:4px;">
                            Personas:
                            <input type="number" min="1" max="${u.capacidad}" value="${paxVal}" data-unit-pax="${escapeHtml(u.id)}" style="width:68px; min-height:38px; padding:4px 6px; border-radius:8px; border:1px solid #b8c29c;">
                          </label>`
                        : ''
                    }
                  </div>`
                : ''
            }
            ${
              opMode.canUseBookings && isExp && Array.isArray(u.bloquesHorarios) && u.bloquesHorarios.length > 0
                ? `<div class="rsv-horas" role="group" aria-label="Horario ${escapeHtml(u.nombre)}">
                    ${u.bloquesHorarios
                      .map((sl) => {
                        const h = parseSlotToInputs(sl);
                        const n = b.fechaInicio ? cupos(u, b.fechaInicio, sl) : Store.cuposDe(u, sl);
                        const que = u.porPersona ? (n === 1 ? 'cupo' : 'cupos') : (n === 1 ? 'disponible' : 'disponibles');
                        const texto = !b.fechaInicio ? `${n} ${que}` : n === 0 ? 'Agotado' : `${n === 1 ? 'Queda' : 'Quedan'} ${n} ${que}`;
                        return `<button type="button" class="rsv-hora ${slotVal === sl ? 'activa' : ''}" data-unit-slot="${escapeHtml(u.id)}" data-slot="${escapeHtml(sl)}" aria-pressed="${slotVal === sl}" ${n === 0 ? 'disabled' : ''}>
                          <b>${escapeHtml(h.inicio ? `${h.inicio}–${h.fin}` : sl)}</b>
                          <small>${escapeHtml(h.inicio ? h.nombre : '')}</small>
                          <small>${texto}</small>
                        </button>`;
                      })
                      .join('')}
                  </div>`
                : ''
            }
          </div>
          ${controlsHtml}
        </div>
      `;
    }

    // En vitrina (sin reservas online) el cliente consulta directo por WhatsApp al emprendedor.
    const esVitrina = !opMode.canUseBookings;
    const waEmpDigits = String((emp && (emp.whatsapp || emp.telefono)) || '56982004410').replace(/\D/g, '');
    const waEmpMsg = encodeURIComponent(`Hola, vi ${ficha.titulo} en BioTour y me gustaría consultar disponibilidad y tarifas.`);

    // HTML de la lista de cabañas (combos + unidades + botón Continuar). Va en la
    // columna DERECHA durante el paso 'select', reemplazando al antiguo carrito.
    const cabanasListHtml = alojamientos.length > 0
      ? `
        <div class="cabanas-pick-head">
          <h3>🏠 Elige tu cabaña</h3>
          <span class="field-hint">${hasFechas ? `${nochesSel} noche(s) · para ${grupoFicha} pers.` : 'Elige fechas para ver precios.'}</span>
        </div>
        ${mostrarCombos && !esVitrina ? `<div id="ficha-combos" class="combos-box"><div class="combos-loading">Buscando opciones para ${grupoFicha} personas…</div></div>` : ''}
        <div class="units-list">
          ${alojamientos.map((u) => renderUnitRow(u)).join('')}
        </div>
        ${
          esVitrina
            ? `<a href="https://wa.me/${escapeHtml(waEmpDigits)}?text=${waEmpMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block" style="margin-top:12px;">
                ${whatsappIconSvg()} Consultar por WhatsApp
              </a>
              <p class="field-hint" style="margin-top:8px;">Este emprendimiento gestiona sus reservas directamente. Escríbele para consultar disponibilidad y tarifas.</p>`
            : tieneCabanaEnCarrito
              ? `<div class="step-nav step-nav-end" style="margin-top:12px;">
                  <button type="button" class="btn btn-primary btn-block" id="ficha-goto-anexo">${hayAnexos ? 'Continuar &rarr;' : 'Ir al carrito &rarr;'}</button>
                </div>`
              : `<p class="field-hint" style="margin-top:10px;">Elige una cabaña para continuar con tu reserva.</p>`
        }`
      : '';

    // Paso "anexo": se muestra en la columna derecha, manteniendo el calendario a la izquierda.
    const anexoHtml = (opMode.canUseBookings && tieneCabanaEnCarrito && hayAnexos)
      ? `
        <div class="annex-box">
          <div class="step-nav step-nav-top">
            <button type="button" class="btn btn-outline btn-sm" id="ficha-anexo-back">&larr; Volver a las cabañas</button>
          </div>
          <div class="annex-head">
            <h3>✨ ¿Quieres sumar algo a tu estadía?</h3>
            <span class="field-hint">Complementos opcionales para tu reserva. Agrégalos ahora o resérvalos después.</span>
          </div>
          ${
            experiencias.length > 0
              ? `<div class="units-list" style="margin-bottom:${compatAddons.length > 0 ? '12px' : '0'};">
                  ${experiencias.map((u) => renderUnitRow(u)).join('')}
                </div>`
              : ''
          }
          ${
            compatAddons.length > 0
              ? `<div class="addons-list">
                  ${compatAddons
                    .map((ad) => {
                      const checked = (b.selectedAddons || []).includes(ad.id);
                      return `
                        <label class="addon-check-row ${checked ? 'selected' : ''}">
                          <input type="checkbox" data-addon-toggle="${escapeHtml(ad.id)}" ${checked ? 'checked' : ''}>
                          <div class="addon-check-info">
                            <strong>${escapeHtml(ad.nombre)}</strong>
                            ${ad.descripcion ? `<div class="field-hint">${escapeHtml(ad.descripcion)}</div>` : ''}
                          </div>
                          <strong class="addon-check-price">+ ${formatCLP(ad.precio)}${ad.porPersona ? ' / pers.' : ''}</strong>
                        </label>
                      `;
                    })
                    .join('')}
                </div>`
              : ''
          }
          <div class="step-nav step-nav-end" style="margin-top:14px;">
            <button type="button" class="btn btn-outline" id="ficha-anexo-back2">&larr; Volver</button>
            <button type="button" class="btn btn-primary" id="ficha-anexo-cart">Continuar al carrito &rarr;</button>
          </div>
        </div>`
      : '';

    const container = document.getElementById('view-ficha-detalle');
    container.innerHTML = `
      <div class="ficha-detail-topbar">
        <div class="container ficha-detail-topbar-inner">
          <button type="button" class="btn btn-outline btn-sm" id="btn-back-to-catalog">${escapeHtml(t('backToCatalog'))}</button>
          <span class="ficha-breadcrumb">Provincia de Biobío · ${escapeHtml(ficha.comuna)} · ${escapeHtml(ficha.titulo)}</span>
          <button type="button" class="btn btn-outline btn-sm" id="btn-copy-ficha-link" style="margin-left:auto;">🔗 Copiar enlace</button>
        </div>
      </div>

      <div class="container ficha-detail-wrap">
        <div class="ficha-detail-hero-head">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge badge-comuna">${escapeHtml(ficha.comuna)}</span>
            <span class="badge badge-ok">✓ Recinto verificado BioTour</span>
            <span class="badge badge-bosque">${escapeHtml(policy.nombre)}</span>
            ${
              ratingInfo.sinEvaluaciones
                ? `<span class="badge badge-cielo">Nuevo en BioTour</span><span class="field-hint" style="font-size:0.86rem;">Sin evaluaciones todavía</span>`
                : `<span class="star-pill star-pill-${escapeHtml(ratingInfo.bandKey || 'excelente')}">★ ${escapeHtml(ratingInfo.promedioTexto)} · ${escapeHtml(ratingInfo.etiqueta)} · ${ratingInfo.total} ${ratingInfo.total === 1 ? 'evaluación' : 'evaluaciones'}</span>`
            }
          </div>
          <h1>${escapeHtml(ficha.titulo)}</h1>
          <p class="section-subtitle" style="font-size:1.04rem;">${escapeHtml(ficha.subtitulo)}</p>
        </div>

        <div class="bento-gallery ${sideItems.length > 0 ? 'has-side' : ''}">
          <button type="button" class="bento-main" data-open-gallery-idx="0" aria-label="Abrir galería en ${escapeHtml(mainItem.titulo)}">
            ${renderBentoMedia(mainItem)}
          </button>
          ${
            sideItems.length > 0
              ? `<div class="bento-side side-count-${sideItems.length}">
                  ${sideItems
                    .map(
                      (m, idx) => `
                      <button type="button" class="bento-tile" data-open-gallery-idx="${idx + 1}" aria-label="Ver ${escapeHtml(m.titulo)}">
                        ${renderBentoMedia(m)}
                      </button>
                    `
                    )
                    .join('')}
                </div>`
              : ''
          }
          <button type="button" class="bento-open-all-btn" id="btn-open-full-gallery">
            Ver galería (${galleryItems.length})
          </button>
        </div>

        <div class="ficha-detail-layout">
          <div class="ficha-detail-main">
            <!-- S3: Secciones separadas — Alojamientos (por noche) vs Servicios/Experiencias (por bloque) -->
            ${
              alojamientos.length > 0
                ? `<section class="units-section" style="margin-bottom:10px;">
                    <div class="units-section-head">
                      <h3>🏠 Alojamientos</h3>
                      <span class="field-hint">${hasFechas ? `${nochesSel} noche(s) seleccionada(s)` : 'Elige tus fechas para ver disponibilidad.'}</span>
                    </div>
                    <div class="dates-bar" id="ficha-dates-bar">
                      <div class="dates-bar-cal-head">
                        <strong>📅 Elige tus fechas</strong>
                        ${hasFechas ? `<button type="button" class="btn btn-outline btn-xs" id="ficha-dates-clear">Limpiar</button>` : ''}
                      </div>
                      <div class="dates-bar-body">
                        <div class="dates-bar-cal">
                          <div id="ficha-calendario"></div>
                          <p class="dates-bar-legend">
                            <span class="legend-dot legend-free"></span> Disponible
                            <span class="legend-dot legend-busy"></span> No disponible
                            <span class="legend-dot legend-checkout"></span> Solo salida
                          </p>
                        </div>
                        <div class="dates-bar-aside">
                          <div class="dates-picker-panel">
                            <div class="dates-picker-field">
                              <label for="ficha-in-inicio">Ingreso</label>
                              <input type="date" id="ficha-in-inicio" value="${escapeHtml(b.fechaInicio || '')}" min="${escapeHtml(isoOffset(0))}">
                            </div>
                            <div class="dates-picker-field">
                              <label for="ficha-in-fin">Salida</label>
                              <input type="date" id="ficha-in-fin" value="${escapeHtml(b.fechaFin || '')}" min="${escapeHtml(b.fechaInicio || isoOffset(0))}">
                            </div>
                            <div class="dates-picker-field">
                              <label for="ficha-in-pax">¿Cuántas personas?</label>
                              <div class="pax-stepper">
                                <button type="button" id="ficha-pax-dec" aria-label="Menos personas">&minus;</button>
                                <input type="number" id="ficha-in-pax" min="1" max="30" value="${Math.max(1, Number(b.grupoPersonas) || 2)}">
                                <button type="button" id="ficha-pax-inc" aria-label="Más personas">+</button>
                              </div>
                            </div>
                          </div>
                          <div id="ficha-dates-aviso"></div>
                        </div>
                      </div>
                    </div>
                  </section>`
                : ''
            }

            <!-- Secciones informativas en pestañas (evita el scroll largo) -->
            <div class="info-tabs" id="ficha-info-tabs">
              <div class="info-tabs-bar" role="tablist" aria-label="Información del emprendimiento">
                <button type="button" class="info-tab is-active" role="tab" aria-selected="true" data-info-tab="sobre">Sobre el lugar</button>
                <button type="button" class="info-tab" role="tab" aria-selected="false" data-info-tab="eval">Evaluaciones${reviewsAll.length > 0 ? ` (${reviewsAll.length})` : ''}</button>
                ${ficha.googleReviews && Number(ficha.googleReviews.totalResenas || 0) > 0 ? `<button type="button" class="info-tab" role="tab" aria-selected="false" data-info-tab="google">Google</button>` : ''}
              </div>

            <div class="info-tabpane is-active" data-info-pane="sobre">
            <div class="panel-card" style="margin-bottom:0;">
              <h3>Sobre este emprendimiento</h3>
              <p style="margin:0 0 12px;">${escapeHtml(ficha.descripcion)}</p>
              <div class="policy-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                  <strong>Política de Cancelación: ${escapeHtml(policy.nombre)}</strong>
                  <span class="badge badge-bosque">Visible antes de reservar</span>
                </div>
                <div class="field-hint" style="margin-bottom:4px;">${escapeHtml(policy.descripcion || policy.resumen)}</div>
                <details class="policy-details">
                  <summary>Ver detalle de tramos de reembolso y plazos</summary>
                  <div class="policy-tramos-grid" style="margin-top:8px;">
                    ${(policy.tramos || [])
                      .map(
                        (tr) => `
                        <div class="policy-tramo-card pct-${tr.pct}">
                          <div class="policy-tramo-head">
                            <span>${escapeHtml(tr.plazo)}</span>
                            <strong>${tr.pct}%</strong>
                          </div>
                          <div class="policy-bar-track"><div class="policy-bar-fill pct-${tr.pct}" style="width:${Math.max(8, tr.pct)}%;"></div></div>
                          <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(tr.detalle)}</div>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                  <div class="field-hint" style="margin-top:8px; font-size:0.8rem;">
                    Plazos de reembolso BioTour: respuesta en máx. <strong>${Store.REFUND_SLAS.respuestaCancelacionHoras} horas corridas</strong> · devolución por transferencia bancaria en máx. <strong>${Store.REFUND_SLAS.reembolsoDiasHabiles} días hábiles</strong> con envío de comprobante.
                  </div>
                </details>
              </div>
              <h4 style="margin:14px 0 4px;">Lo que ofrece este lugar</h4>
              <p class="field-hint" style="margin:0 0 8px; font-size:0.82rem;">Servicios y accesibilidad incluidos (informativo). Para reservar, usa las secciones de arriba.</p>
              <div class="service-tags">
                ${(ficha.servicios || []).map((s) => `<span class="service-tag">${escapeHtml(s)}</span>`).join('')}
                ${(ficha.accesibilidad || []).map((a) => `<span class="service-tag">${escapeHtml(a)}</span>`).join('')}
              </div>
            </div>
            </div><!-- /pane sobre -->

            <div class="info-tabpane" data-info-pane="eval">
            <!-- S4 + S7: Evaluaciones verificadas BioTour -->
            <div class="panel-card" style="margin-bottom:0;">
              <div class="item-card-head" style="margin-bottom:12px;">
                <h3 style="margin:0;">Evaluaciones verificadas BioTour</h3>
                ${canRateThisFicha ? `<button type="button" class="btn btn-outline btn-sm" id="btn-open-rate-from-ficha">${(ficha.modalidades || []).includes('alojamiento') ? 'Calificar estadía' : 'Calificar experiencia'}</button>` : ''}
              </div>
              ${
                ratingInfo.sinEvaluaciones
                  ? `<div class="reviews-hero-summary" style="grid-template-columns:1fr;"><span class="badge badge-cielo">Nuevo en BioTour</span><span class="field-hint">Aún sin evaluaciones verificadas. Sé el primero en calificar tras tu estadía.</span></div>`
                  : (() => {
                      const starCounts = [5, 4, 3, 2, 1].map((s) => {
                        const c = reviewsAll.filter((rv) => Number(rv.calificacion) === s).length;
                        const pct = reviewsAll.length > 0 ? Math.round((c / reviewsAll.length) * 100) : 0;
                        return { s, c, pct };
                      });
                      return `
                        <div class="reviews-hero-summary">
                          <div class="reviews-hero-left">
                            <div class="reviews-hero-score">
                              <span class="reviews-hero-star" aria-hidden="true">&#9733;</span>
                              <span>${escapeHtml(ratingInfo.promedioTexto)}</span>
                            </div>
                            <span class="reviews-hero-label">${escapeHtml(ratingInfo.etiqueta)}</span>
                            <span class="field-hint" style="font-size:0.82rem;"><strong>${reviewsAll.length}</strong> ${reviewsAll.length === 1 ? 'evaluación verificada' : 'evaluaciones verificadas'}</span>
                          </div>
                          <div class="reviews-bars-list" aria-label="Distribución de calificaciones">
                            ${starCounts
                              .map(
                                (row) => `
                                <div class="reviews-bar-row">
                                  <span>${row.s} ★</span>
                                  <div class="reviews-bar-track"><div class="reviews-bar-fill" style="width:${row.pct}%;"></div></div>
                                  <span style="text-align:right;">${row.c}</span>
                                </div>
                              `
                              )
                              .join('')}
                          </div>
                        </div>
                      `;
                    })()
              }
              ${
                reviewsAll.length === 0
                  ? ''
                  : (() => {
                      const getInitials = (name) =>
                        String(name || 'V')
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0] || '')
                          .join('')
                          .toUpperCase();
                      const renderCleanReview = (rv) => {
                        const critObj = rv.criteriosEspecificos || {};
                        const critChips = Store.CRITERIOS_ESPECIFICOS.filter((c) => critObj[c.key])
                          .map((c) => `<span class="service-tag" style="font-size:0.75rem;">${escapeHtml(c.titulo)}: ${critObj[c.key]}★</span>`)
                          .join('');
                        return `
                          <article class="review-card-clean">
                            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                              <div class="review-author-row">
                                <span class="review-avatar" aria-hidden="true">${escapeHtml(getInitials(rv.clienteNombre))}</span>
                                <div>
                                  <strong style="display:block; line-height:1.2;">${escapeHtml(rv.clienteNombre)}</strong>
                                  <span class="field-hint" style="font-size:0.76rem;">Estadía verificada</span>
                                </div>
                              </div>
                              <span class="star-rating" aria-label="${rv.calificacion} de 5 estrellas">${'★'.repeat(rv.calificacion)}<span class="star-empty">${'☆'.repeat(5 - rv.calificacion)}</span></span>
                            </div>
                            ${rv.comentario ? `<p style="margin:8px 0 0; font-size:0.94rem; line-height:1.55; color:var(--texto);">${escapeHtml(rv.comentario)}</p>` : ''}
                            ${
                              critChips
                                ? `<details class="review-criteria-details">
                                    <summary>Ver detalle por criterio</summary>
                                    <div class="service-tags" style="margin-top:6px;">${critChips}</div>
                                  </details>`
                                : ''
                            }
                            ${
                              rv.respuestaEmprendedor && rv.respuestaEmprendedor.texto
                                ? `<div class="provider-reply-box" style="margin-top:8px;">
                                    <strong>Respuesta del anfitrión:</strong>
                                    <p style="margin:2px 0 0; font-size:0.88rem;">${escapeHtml(rv.respuestaEmprendedor.texto)}</p>
                                  </div>`
                                : ''
                            }
                          </article>
                        `;
                      };
                      const topReviews = reviewsAll.slice(0, 3);
                      const extraReviews = reviewsAll.slice(3);
                      return `
                        <div>${topReviews.map(renderCleanReview).join('')}</div>
                        ${
                          extraReviews.length > 0
                            ? `<details style="margin-top:12px;">
                                <summary class="btn btn-outline btn-sm" style="display:inline-flex; cursor:pointer;">Ver las ${extraReviews.length} evaluaciones restantes (Total: ${reviewsAll.length})</summary>
                                <div style="margin-top:8px;">${extraReviews.map(renderCleanReview).join('')}</div>
                              </details>`
                            : ''
                        }
                      `;
                    })()
              }
            </div>
            </div><!-- /pane eval -->

            <div class="info-tabpane" data-info-pane="google">
            ${
              ficha.googleReviews && ficha.googleReviews.conectado && ficha.googleReviews.promedio != null && !ficha.googleReviews.pendienteVerificacion
                ? `<div class="panel-card google-reviews-card" style="margin-bottom:0;">
                    <div class="item-card-head" style="margin-bottom:10px; align-items:center;">
                      <div class="google-header-brand">
                        <span class="google-g-badge" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.28 14.29A7.21 7.21 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>
                        </span>
                        <div>
                          <h3 style="margin:0; font-size:1.05rem;">Reseñas en Google</h3>
                          <span class="field-hint" style="font-size:0.8rem;">Referencia externa · ${Number(ficha.googleReviews.totalResenas || 0)} opiniones en Google</span>
                        </div>
                      </div>
                      <span class="google-score-pill">&#9733; ${Number(ficha.googleReviews.promedio || 0).toFixed(1).replace('.', ',')} / 5,0</span>
                    </div>
                    ${
                      Array.isArray(ficha.googleReviews.resenasDestacadas) && ficha.googleReviews.resenasDestacadas.length > 0
                        ? `<div class="item-list" style="margin-bottom:10px;">
                            ${ficha.googleReviews.resenasDestacadas
                              .map(
                                (gr) => `
                                <div class="review-card" style="background:var(--surface-subtle);">
                                  <div style="display:flex; justify-content:space-between; gap:8px;">
                                    <strong>${escapeHtml(gr.autor)}</strong>
                                    <span class="star-rating">${'★'.repeat(Number(gr.calificacion) || 5)}</span>
                                  </div>
                                  <p style="margin:4px 0 0; font-size:0.9rem;">${escapeHtml(gr.texto)}</p>
                                </div>
                              `
                              )
                              .join('')}
                          </div>`
                        : ''
                    }
                    <p class="field-hint" style="margin:6px 0 0; font-size:0.82rem;">La ubicación exacta y cómo llegar se comparten al confirmar tu reserva.</p>
                  </div>`
                : '<p class="field-hint">Este emprendimiento aún no tiene reseñas de Google vinculadas.</p>'
            }
            </div><!-- /pane google -->
            </div><!-- /info-tabs -->
          </div>

          <aside class="booking-sticky-col" aria-label="Selección y reserva">
            ${
              fichaStep === 'carrito'
                ? `<div class="booking-sticky-card ficha-checkout-card" id="sticky-booking-card">${checkoutHtml}</div>`
                : fichaStep === 'anexo' && anexoHtml
                  ? `<div class="booking-sticky-card annex-sticky-card">${anexoHtml}</div>`
                  : cabanasListHtml
                    ? `<div class="booking-sticky-card cabanas-pick-card">${cabanasListHtml}</div>`
                    : `<div class="booking-sticky-card" id="sticky-booking-card">${stickyHtml}</div>`
            }
            ${renderDirectContactBlockHtml(ficha.id)}
          </aside>
        </div>
      </div>
    `;

    await hydrateIdbMedia(container);

    document.getElementById('btn-back-to-catalog').addEventListener('click', () => closeFichaDetail());
    const copyLinkBtn = document.getElementById('btn-copy-ficha-link');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        const shareUrl = window.location.href;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('Enlace del emprendimiento copiado.');
        } catch (_) {
          showToast('Copia el enlace directamente desde la barra del navegador.');
        }
      });
    }

    container.querySelectorAll('[data-open-gallery-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-open-gallery-idx')) || 0;
        openGalleryFullscreen(ficha.id, idx, 'todas');
      });
    });

    document.getElementById('btn-open-full-gallery').addEventListener('click', () => {
      openGalleryFullscreen(ficha.id, 0, 'todas');
    });

    // --- Navegación por pasos de la ficha: select → anexo → carrito (checkout embebido) ---
    const goAnexo = () => { b.fichaStep = 'anexo'; renderFichaDetailView().then(() => window.scrollTo({ top: 0, behavior: 'smooth' })); };
    const backToSelect = () => { b.fichaStep = 'select'; renderFichaDetailView().then(() => window.scrollTo({ top: 0, behavior: 'smooth' })); };
    const goCarrito = () => { b.fichaStep = 'carrito'; b.step = 1; renderFichaDetailView().then(() => window.scrollTo({ top: 0, behavior: 'smooth' })); };
    const btnGotoAnexo = document.getElementById('ficha-goto-anexo');
    if (btnGotoAnexo) btnGotoAnexo.addEventListener('click', () => {
      // Con anexos → paso anexo; sin anexos → directo al checkout embebido.
      const hayAnexosAhora = (ficha.unidades || []).some((u) => u.tipo === 'experiencia') ||
        (Array.isArray(ficha.serviciosAdicionales) && ficha.serviciosAdicionales.some((a) => a.activo !== false));
      if (hayAnexosAhora) goAnexo(); else goCarrito();
    });
    const btnAnexoBack = document.getElementById('ficha-anexo-back');
    if (btnAnexoBack) btnAnexoBack.addEventListener('click', backToSelect);
    const btnAnexoBack2 = document.getElementById('ficha-anexo-back2');
    if (btnAnexoBack2) btnAnexoBack2.addEventListener('click', backToSelect);
    const btnAnexoCart = document.getElementById('ficha-anexo-cart');
    if (btnAnexoCart) btnAnexoCart.addEventListener('click', goCarrito);

    // --- Checkout embebido en la ficha (paso 'carrito') ---
    if (fichaStep === 'carrito') {
      bindStickyBookingEvents(container, ficha, emp, disp, renderFichaDetailView, cupos);
    }

    // --- Pestañas de secciones informativas (Sobre / Evaluaciones / Google) ---
    const infoTabs = document.getElementById('ficha-info-tabs');
    if (infoTabs) {
      const tabBtns = infoTabs.querySelectorAll('[data-info-tab]');
      const panes = infoTabs.querySelectorAll('[data-info-pane]');
      tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-info-tab');
          tabBtns.forEach((b2) => {
            const on = b2 === btn;
            b2.classList.toggle('is-active', on);
            b2.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          panes.forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-info-pane') === key));
        });
      });
    }

    // Multi-unit handlers
    container.querySelectorAll('[data-unit-slot]').forEach((sel) => {
      sel.addEventListener('click', () => {
        const uid = sel.getAttribute('data-unit-slot');
        b.unitSlotDraft[uid] = sel.getAttribute('data-slot');
        const entry = b.cartItems.find((c) => c.unidadId === uid);
        if (entry) entry.bloqueHorario = b.unitSlotDraft[uid];
        renderFichaDetailView();
      });
    });

    container.querySelectorAll('[data-unit-pax]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const uid = inp.getAttribute('data-unit-pax');
        const uDef = units.find((u) => u.id === uid);
        const maxCap = uDef ? Math.max(1, Number(uDef.capacidad) || 20) : 20;
        const val = Math.min(maxCap, Math.max(1, Number(inp.value) || 2));
        inp.value = String(val);
        b.unitPaxDraft[uid] = val;
        const entry = b.cartItems.find((c) => c.unidadId === uid);
        if (entry) {
          entry.personas = val;
          renderFichaDetailView();
        }
      });
    });

    const handleQtyChange = async (uid, delta) => {
      const unit = units.find((u) => u.id === uid);
      if (!unit) return;
      if (delta > 0) await Store.trackUnitClick(ficha.id);
      updateCartQuantity(ficha, unit, delta);
      b.step = 1;
      await renderFichaDetailView();
    };

    container.querySelectorAll('[data-unit-add]').forEach((btn) => {
      btn.addEventListener('click', () => handleQtyChange(btn.getAttribute('data-unit-add'), 1));
    });
    container.querySelectorAll('[data-unit-inc]').forEach((btn) => {
      btn.addEventListener('click', () => handleQtyChange(btn.getAttribute('data-unit-inc'), 1));
    });
    container.querySelectorAll('[data-unit-dec]').forEach((btn) => {
      btn.addEventListener('click', () => handleQtyChange(btn.getAttribute('data-unit-dec'), -1));
    });

    // --- Calendario visual de la sección Alojamientos (marca y bloquea días ocupados) ---
    const calHost = document.getElementById('ficha-calendario');
    if (calHost && window.BioTourCalendario) {
      // Un día está "ocupado" si NINGÚN alojamiento del recinto tiene cupo ese día.
      const ocupadaFicha = (fecha) => {
        if (alojamientos.length === 0) return false;
        return !alojamientos.some((u) => cupos(u, fecha) > 0);
      };
      if (!b.calVistaFicha || b.calVistaFicha.fichaId !== ficha.id) {
        b.calVistaFicha = { fichaId: ficha.id, mes: (b.fechaInicio || isoOffset(0)).slice(0, 7), completo: true };
      }
      const avisoHost = document.getElementById('ficha-dates-aviso');
      window.BioTourCalendario.montar(calHost, {
        rango: true,
        inicio: b.fechaInicio || '',
        fin: b.fechaFin || '',
        ocupada: ocupadaFicha,
        vista: b.calVistaFicha,
        onElegir: (ini, fin) => {
          b.fechaInicio = ini;
          b.fechaFin = fin;
          renderFichaDetailView();
        },
        onEstado: (est) => {
          if (!avisoHost) return;
          // Aviso solo cuando estás eligiendo salida y un día ocupado corta la estadía.
          if (est.eligiendoSalida && est.tope) {
            const toTope = Store.datesBetweenPublic(est.inicio, est.tope);
            const nochesPosibles = Math.max(1, toTope.length); // noches entre llegada y el tope
            const salidaMax = est.tope; // puedes salir como máximo el día ocupado (checkout)
            avisoHost.innerHTML = `
              <div class="dates-aviso-card">
                <div class="dates-aviso-title">⚠️ Tope el ${formatDateLabel(est.tope)}</div>
                <p class="dates-aviso-text">
                  Salida máx. <strong>${formatDateLabel(salidaMax)}</strong> (${nochesPosibles} noche${nochesPosibles === 1 ? '' : 's'}). Esa noche no hay cupo.
                </p>
                ${
                  est.proximaLibre
                    ? `<button type="button" class="link-inline" data-aviso-desde="${escapeHtml(est.proximaLibre)}">¿Más noches? Empieza el ${formatDateLabel(est.proximaLibre)} →</button>`
                    : ''
                }
              </div>`;
            const btnDesde = avisoHost.querySelector('[data-aviso-desde]');
            if (btnDesde) {
              btnDesde.addEventListener('click', () => {
                b.fechaInicio = btnDesde.getAttribute('data-aviso-desde');
                b.fechaFin = '';
                renderFichaDetailView();
              });
            }
          } else {
            avisoHost.innerHTML = '';
          }
        }
      });
    }
    const btnClearDates = document.getElementById('ficha-dates-clear');
    if (btnClearDates) {
      btnClearDates.addEventListener('click', () => {
        b.fechaInicio = '';
        b.fechaFin = '';
        renderFichaDetailView();
      });
    }

    // --- Panel lateral: inputs de fecha + personas, sincronizados con el calendario ---
    const inpInicio = document.getElementById('ficha-in-inicio');
    const inpFin = document.getElementById('ficha-in-fin');
    const inpPax = document.getElementById('ficha-in-pax');
    if (inpInicio) {
      inpInicio.addEventListener('change', () => {
        const v = inpInicio.value;
        if (!v) { b.fechaInicio = ''; b.fechaFin = ''; return renderFichaDetailView(); }
        b.fechaInicio = v;
        if (b.fechaFin && b.fechaFin <= v) b.fechaFin = ''; // salida inválida → se limpia
        b.calVistaFicha = { ...(b.calVistaFicha || {}), mes: v.slice(0, 7) };
        renderFichaDetailView();
      });
    }
    if (inpFin) {
      inpFin.addEventListener('change', () => {
        const v = inpFin.value;
        if (!v) { b.fechaFin = ''; return renderFichaDetailView(); }
        if (!b.fechaInicio) { b.fechaInicio = v; b.fechaFin = ''; return renderFichaDetailView(); }
        if (v <= b.fechaInicio) { showToast('La salida debe ser posterior a la llegada.'); inpFin.value = b.fechaFin || ''; return; }
        b.fechaFin = v;
        renderFichaDetailView();
      });
    }
    const setPax = (val) => {
      const n = Math.min(30, Math.max(1, Number(val) || 2));
      b.grupoPersonas = n;
      renderFichaDetailView();
    };
    if (inpPax) inpPax.addEventListener('change', () => setPax(inpPax.value));
    const paxDec = document.getElementById('ficha-pax-dec');
    const paxInc = document.getElementById('ficha-pax-inc');
    if (paxDec) paxDec.addEventListener('click', () => setPax((Number(b.grupoPersonas) || 2) - 1));
    if (paxInc) paxInc.addEventListener('click', () => setPax((Number(b.grupoPersonas) || 2) + 1));

    // --- Bloque de combinaciones por capacidad (cuando no hay una cabaña directa libre) ---
    const combosHost = document.getElementById('ficha-combos');
    if (combosHost) {
      (async () => {
        const grupo = Math.max(1, Number(b.grupoPersonas) || 2);
        const opciones = await Store.combinacionesPara(ficha.id, b.fechaInicio, b.fechaFin, grupo, { maxOpciones: 3 });
        if (!opciones.length) {
          // Nada acomoda al grupo en estas fechas: ofrecer cambiar fecha o reducir grupo.
          combosHost.innerHTML = `
            <div class="combos-head">
              <strong>Sin opción para ${grupo} personas en estas fechas</strong>
              <span class="field-hint">No hay cabañas (solas ni combinadas) que acomoden a ${grupo} personas en el rango elegido. Prueba otras fechas o ajusta el grupo.</span>
            </div>`;
          return;
        }
        const nochesTxt = opciones[0].noches;
        const cards = opciones
          .map((op, idx) => {
            const nombres = op.unidades.map((x) => escapeHtml(x.nombre)).join(' + ');
            const etiqueta =
              op.tipo === 'sola'
                ? `Una sola cabaña · hasta ${op.capacidadTotal} pers.`
                : `${op.unidades.length} cabañas juntas · hasta ${op.capacidadTotal} pers.`;
            const best = idx === 0 ? `<span class="combo-badge-best">🥇 Mejor precio</span>` : '';
            return `
              <div class="combo-card ${idx === 0 ? 'is-best' : ''}">
                <div class="combo-card-info">
                  <div class="combo-card-title">${nombres} ${best}</div>
                  <div class="combo-card-tag">${etiqueta}</div>
                  <div class="combo-card-price"><strong>${formatCLP(op.precioTotal)}</strong> total · ${nochesTxt} noche(s)</div>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-combo-add="${idx}">+ Agregar</button>
              </div>`;
          })
          .join('');
        combosHost.innerHTML = `
          <div class="combos-head">
            <strong>Opciones para ${grupo} personas</strong>
            <span class="field-hint">No hay una sola cabaña del tamaño justo libre en estas fechas. Estas combinaciones sí los acomodan, ordenadas por precio total:</span>
          </div>
          <div class="combos-grid">${cards}</div>`;
        combosHost.querySelectorAll('[data-combo-add]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const op = opciones[Number(btn.getAttribute('data-combo-add'))];
            if (!op) return;
            await Store.trackUnitClick(ficha.id);
            op.unidades.forEach((parte) => {
              const unitDef = (ficha.unidades || []).find((x) => x.id === parte.id);
              if (unitDef) updateCartQuantity(ficha, unitDef, 1);
            });
            b.step = 1;
            showToast('Agregamos la opción a tu carrito.');
            renderFichaDetailView();
          });
        });
      })();
    }

    // --- "Ver disponibilidad": lleva al usuario al calendario ---
    container.querySelectorAll('[data-unit-check-dates]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bar = document.getElementById('ficha-dates-bar');
        if (bar) {
          bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
          bar.classList.add('dates-bar-pulse');
          setTimeout(() => bar.classList.remove('dates-bar-pulse'), 1600);
        }
      });
    });

    // --- Alojamiento ocupado: busca y pinta alternativas (sin callejón sin salida) ---
    container.querySelectorAll('[data-busy-actions]').forEach(async (span) => {
      const uid = span.getAttribute('data-busy-actions');
      const unit = (ficha.unidades || []).find((u) => u.id === uid);
      if (!unit) return;
      const noches = b.fechaInicio && b.fechaFin ? Store.daysBetween(b.fechaInicio, b.fechaFin) : 1;
      const [proxima, alterna] = await Promise.all([
        Store.proximaFechaLibre(ficha.id, uid, b.fechaInicio, noches),
        Store.unidadAlternativaLibre(ficha.id, uid, b.fechaInicio, b.fechaFin, unit.capacidad || 1, 'alojamiento')
      ]);
      const partes = [];
      if (proxima) {
        partes.push(
          `<button type="button" class="link-inline" data-use-dates="${escapeHtml(proxima.fechaInicio)}|${escapeHtml(proxima.fechaFin)}">📅 Libre ${formatDateLabel(proxima.fechaInicio)} → ${formatDateLabel(proxima.fechaFin)} · usar estas fechas</button>`
        );
      }
      if (alterna) {
        partes.push(
          `<button type="button" class="link-inline" data-goto-unit="${escapeHtml(alterna.id)}">🏠 ${escapeHtml(alterna.nombre)} sí está libre</button>`
        );
      }
      partes.push(
        `<button type="button" class="link-inline" data-notify-unit="${escapeHtml(uid)}">🔔 Avísame cuando se libere</button>`
      );
      span.innerHTML = `<span class="unit-alt-list">${partes.join('')}</span>`;

      // Handlers de las alternativas recién pintadas
      span.querySelectorAll('[data-use-dates]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [ini, fin] = btn.getAttribute('data-use-dates').split('|');
          b.fechaInicio = ini;
          b.fechaFin = fin;
          renderFichaDetailView();
        });
      });
      span.querySelectorAll('[data-goto-unit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const bar = document.getElementById('ficha-dates-bar');
          if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
          showToast(`${alterna.nombre} está libre en esas fechas. Agrégala desde la lista.`);
        });
      });
      span.querySelectorAll('[data-notify-unit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          btn.disabled = true;
          btn.textContent = '✅ Te avisaremos si se libera';
          showToast('Listo: te avisaremos por correo si se libera esta cabaña en tus fechas.');
        });
      });
    });

    container.querySelectorAll('[data-addon-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const aid = chk.getAttribute('data-addon-toggle');
        if (!Array.isArray(b.selectedAddons)) b.selectedAddons = [];
        if (chk.checked) {
          if (!b.selectedAddons.includes(aid)) b.selectedAddons.push(aid);
        } else {
          b.selectedAddons = b.selectedAddons.filter((x) => x !== aid);
        }
        renderFichaDetailView();
      });
    });

    const btnRateFromFicha = document.getElementById('btn-open-rate-from-ficha');
    if (btnRateFromFicha) {
      btnRateFromFicha.addEventListener('click', () => {
        if (!appState.currentUser) {
          openAuthModal('login', 'Inicia sesión como Viajero con tu reserva confirmada para calificar.');
        } else {
          openMisReservasModal();
        }
      });
    }

    bindFichaCartSummaryEvents(container, ficha);
    bindDirectContactButtons(container);
    updateFloatingCartButton(ficha, emp);
  }

  async function updateFloatingCartButton(fichaArg, empArg) {
    const wrap = document.getElementById('header-cart');
    if (!wrap) return;
    const setExpanded = (v) => {
      const t = document.getElementById('header-cart-btn');
      if (t) t.setAttribute('aria-expanded', v ? 'true' : 'false');
    };
    // El carrito se muestra en todo el contexto de viajero (catálogo, ficha y página de carrito),
    // incluso vacío (badge 0). Se oculta sólo en paneles de emprendedor/admin.
    const isClientContext =
      appState.activeRole === 'cliente' ||
      document.getElementById('view-ficha-detalle').classList.contains('active') ||
      document.getElementById('view-carrito').classList.contains('active');
    if (!isClientContext) {
      wrap.hidden = true;
      wrap.classList.remove('open');
      setExpanded(false);
      return;
    }

    const b = appState.booking;
    const badgeEl = document.getElementById('header-cart-badge');
    const dd = document.getElementById('header-cart-dropdown');

    // ¿Hay un carrito con items en un emprendimiento con reservas online?
    let ficha = null;
    let pricing = null;
    let itemCount = 0;
    let hasItems = false;
    if (b && b.fichaId && Array.isArray(b.cartItems) && b.cartItems.length > 0) {
      ficha = fichaArg || (await Store.getFichaById(b.fichaId));
      if (ficha) {
        const emps = empArg ? [empArg] : await Store.getEmprendedores();
        const emp = empArg || emps.find((e) => e.id === ficha.emprendedorId);
        const opMode = global.BioTourFormalizacion ? global.BioTourFormalizacion.getOperatingMode(emp) : { canUseBookings: true };
        if (opMode.canUseBookings) {
          pricing = Store.calculateCartPricing(ficha, b.cartItems, b.fechaInicio, b.fechaFin, b.selectedAddons || []);
          itemCount = b.cartItems.reduce((acc, it) => acc + (Number(it.cantidad) || 1), 0) + (b.selectedAddons ? b.selectedAddons.length : 0);
          hasItems = true;
        }
      }
    }

    if (badgeEl) badgeEl.textContent = hasItems ? itemCount : 0;

    if (dd) {
      if (hasItems) {
        // Items del carrito con botón de quitar (unidades y servicios adicionales).
        const unidadesHtml = (pricing.items || [])
          .map(
            (it) => `
              <div class="hc-item">
                <div class="hc-item-info">
                  <span class="hc-item-name">${it.cantidad}× ${escapeHtml(it.nombre)}</span>
                  <span class="hc-item-sub">${it.tipo === 'alojamiento' ? `${it.noches} noche(s)` : escapeHtml(it.bloqueHorario || 'Experiencia')}</span>
                </div>
                <span class="hc-item-price">${formatCLP(it.subtotal)}</span>
                <button type="button" class="hc-item-x" data-hc-remove-unit="${escapeHtml(it.unidadId)}" aria-label="Quitar ${escapeHtml(it.nombre)}">&times;</button>
              </div>`
          )
          .join('');
        const addonsHtml = (pricing.serviciosAdicionales || [])
          .map(
            (ad) => `
              <div class="hc-item hc-item-addon">
                <div class="hc-item-info">
                  <span class="hc-item-name">+ ${escapeHtml(ad.nombre)}</span>
                  <span class="hc-item-sub">${ad.porPersona ? `${ad.cantidad} pers.` : 'Servicio adicional'}</span>
                </div>
                <span class="hc-item-price">${formatCLP(ad.subtotal)}</span>
                <button type="button" class="hc-item-x" data-hc-remove-addon="${escapeHtml(ad.id)}" aria-label="Quitar ${escapeHtml(ad.nombre)}">&times;</button>
              </div>`
          )
          .join('');
        dd.innerHTML = `
          <div class="hc-head">
            <strong>Tu carrito</strong>
            <span class="hc-sub">${escapeHtml(ficha.titulo)} · ${escapeHtml(ficha.comuna)}</span>
          </div>
          <div class="hc-items">${unidadesHtml}${addonsHtml}</div>
          <div class="hc-total"><span>Total</span><strong>${formatCLP(pricing.precioBruto || 0)}</strong></div>
          <button type="button" class="btn btn-primary hc-pay" id="header-cart-pay">Ir al carrito &rarr;</button>
        `;
        // Quitar una unidad o un adicional directamente desde el carrito desplegable.
        const refrescarTrasQuitar = () => {
          const fichaActiva = document.getElementById('view-ficha-detalle').classList.contains('active');
          const carritoActivo = document.getElementById('view-carrito').classList.contains('active');
          if (fichaActiva) renderFichaDetailView();
          else if (carritoActivo) renderCarritoPage();
          else updateFloatingCartButton();
        };
        dd.querySelectorAll('[data-hc-remove-unit]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const uid = btn.getAttribute('data-hc-remove-unit');
            b.cartItems = (b.cartItems || []).filter((c) => c.unidadId !== uid);
            pruneIncompatibleAddons(ficha);
            refrescarTrasQuitar();
          });
        });
        dd.querySelectorAll('[data-hc-remove-addon]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const aid = btn.getAttribute('data-hc-remove-addon');
            b.selectedAddons = (b.selectedAddons || []).filter((x) => x !== aid);
            refrescarTrasQuitar();
          });
        });
        const payBtn = document.getElementById('header-cart-pay');
        if (payBtn) {
          payBtn.addEventListener('click', async () => {
            wrap.classList.remove('open');
            setExpanded(false);
            // Lleva a la ficha del emprendimiento con el checkout embebido (calendario + reserva),
            // en vez de a una página de carrito aparte.
            b.fichaStep = 'carrito';
            b.step = 1;
            await openFichaDetail(b.fichaId);
          });
        }
      } else {
        dd.innerHTML = `
          <div class="hc-head"><strong>Tu carrito</strong></div>
          <div class="header-cart-empty">Tu carrito está vacío.<br>Agrega hospedajes o experiencias para reservar.</div>
          <button type="button" class="btn btn-outline hc-pay" id="header-cart-explore">Explorar destinos</button>
        `;
        const exBtn = document.getElementById('header-cart-explore');
        if (exBtn) {
          exBtn.addEventListener('click', async () => {
            wrap.classList.remove('open');
            setExpanded(false);
            await goToCatalog();
            const catEl = document.getElementById('catalogo-experiencias');
            if (catEl) catEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      }
    }
    wrap.hidden = false;
  }

  // Navega al catálogo (vista cliente) sin perder el carrito. Opcional: fija la modalidad.
  async function goToCatalog(modalidad) {
    if (modalidad) appState.filters.modalidad = modalidad;
    appState.filters.fromAssistant = false;
    appState.activeRole = 'cliente';
    document.querySelectorAll('.role-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('view-cliente').classList.add('active');
    await renderClientCatalog();
    updateFloatingCartButton();
  }

  // Compatibilidad: el antiguo pop-up de checkout ahora es la página de carrito.
  async function openBookingCartModal() {
    await openCarritoPage();
  }

  // Resumen compacto del carrito que se muestra en la ficha (el checkout completo vive en la página de carrito).
  async function buildFichaCartSummaryHtml(ficha, emp) {
    const Formalizacion = global.BioTourFormalizacion;
    const opMode = Formalizacion ? Formalizacion.getOperatingMode(emp) : { esEmpresa: true, canUseBookings: true };

    if (!opMode.canUseBookings) {
      const waMsg = encodeURIComponent(`Hola, vi ${ficha.titulo} en BioTour y me gustaría consultar disponibilidad y tarifas.`);
      const waDigits = String((emp && (emp.whatsapp || emp.telefono)) || '56982004410').replace(/\D/g, '');
      return `
        <div class="vitrina-only-card">
          <span class="badge badge-cielo" style="margin-bottom:8px;">${escapeHtml(t('vitrinaBadge'))}</span>
          <h3 style="margin:4px 0 8px;">${escapeHtml(t('vitrinaHeading'))}</h3>
          <p class="field-hint" style="margin:0 0 12px;">${escapeHtml(opMode.legalNotice)}</p>
          <a href="https://wa.me/${escapeHtml(waDigits)}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" style="width:100%;">
            ${escapeHtml(t('askWhatsApp'))}
          </a>
        </div>
      `;
    }

    const b = appState.booking;
    const cartPricing = Store.calculateCartPricing(ficha, b.cartItems, b.fechaInicio, b.fechaFin, b.selectedAddons || []);
    const itemCount = (b.cartItems || []).reduce((acc, it) => acc + (Number(it.cantidad) || 1), 0) + ((b.selectedAddons || []).length);

    if (!cartPricing.items.length) {
      return `
        <div>
          <h3 style="margin:0 0 8px;">Carrito del Emprendimiento</h3>
          <p class="field-hint" style="margin:0;">Agrega una o más unidades (y servicios adicionales) para iniciar tu reserva. Luego podrás revisar y pagar en la página de carrito.</p>
        </div>
      `;
    }

    return `
      <div>
        <h3 style="margin:0 0 8px;">Carrito del Emprendimiento</h3>
        <div class="cart-items-list">
          ${cartPricing.items
            .map(
              (it) => `
              <div class="cart-item-row">
                <div>
                  <strong>${it.cantidad}× ${escapeHtml(it.nombre)}</strong>
                  <div class="field-hint">${it.tipo === 'alojamiento' ? `${it.noches} noche(s)` : escapeHtml(it.bloqueHorario || 'Experiencia')}</div>
                </div>
                <strong>${formatCLP(it.subtotal)}</strong>
              </div>
            `
            )
            .join('')}
          ${(cartPricing.serviciosAdicionales || [])
            .map(
              (ad) => `
              <div class="cart-item-row" style="background:#f5f9f2;">
                <div><strong>+ ${escapeHtml(ad.nombre)}</strong></div>
                <strong>${formatCLP(ad.subtotal)}</strong>
              </div>
            `
            )
            .join('')}
        </div>
        <div class="payment-split-box">
          <div class="payment-split-row" style="border:0;">
            <span>Total estimado (${itemCount} ${itemCount === 1 ? 'servicio' : 'servicios'})</span>
            <strong style="color:var(--verde-musgo);">${formatCLP(cartPricing.precioBruto || 0)}</strong>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="btn-goto-carrito">Ir al carrito &rarr;</button>
      </div>
    `;
  }

  function bindFichaCartSummaryEvents(container, _ficha) {
    const gotoBtn = container.querySelector('#btn-goto-carrito');
    if (gotoBtn) gotoBtn.addEventListener('click', () => openCarritoPage());
  }

  // Navegación a la página de carrito (reemplaza el antiguo pop-up de checkout).
  async function openCarritoPage() {
    const b = appState.booking;
    if (!b || !b.fichaId || !Array.isArray(b.cartItems) || b.cartItems.length === 0) {
      showToast('Agrega al menos un hospedaje o experiencia al carrito primero.', true);
      return;
    }
    // Hay unidades nuevas en el carrito: la reserva anterior ya terminó.
    b.createdReserva = null;
    b.step = 1;
    document.querySelectorAll('.role-view').forEach((v) => v.classList.remove('active'));
    document.getElementById('view-carrito').classList.add('active');
    await renderCarritoPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function renderCarritoPage() {
    const view = document.getElementById('view-carrito');
    if (!view) return;
    // Mantiene el contador del menú al día al quitar o agregar unidades
    updateFloatingCartButton();
    const b = appState.booking;
    const emptyHtml = `
      <div class="container" style="padding:36px 0;">
        <div class="panel-card" style="text-align:center; max-width:560px; margin:0 auto;">
          <h2 style="margin-top:0;">Tu carrito está vacío</h2>
          <p class="field-hint">Explora destinos y agrega hospedajes o experiencias para iniciar tu reserva.</p>
          <button type="button" class="btn btn-primary" id="btn-carrito-explorar">Explorar destinos</button>
        </div>
      </div>`;
    const reservaLista = Boolean(b && b.step === 3 && b.createdReserva);
    if (!b || !b.fichaId || !Array.isArray(b.cartItems) || (b.cartItems.length === 0 && !reservaLista)) {
      view.innerHTML = emptyHtml;
      const ex = document.getElementById('btn-carrito-explorar');
      if (ex) ex.addEventListener('click', () => switchRole('cliente'));
      return;
    }
    const ficha = await Store.getFichaById(b.fichaId);
    if (!ficha) {
      view.innerHTML = emptyHtml;
      const ex = document.getElementById('btn-carrito-explorar');
      if (ex) ex.addEventListener('click', () => switchRole('cliente'));
      return;
    }
    const [emps, disp, couponsAll, cupos] = await Promise.all([
      Store.getEmprendedores(),
      Store.getDisponibilidad(ficha.id),
      Store.getCoupons(),
      Store.getCupos(ficha.id)
    ]);
    const emp = emps.find((e) => e.id === ficha.emprendedorId);
    const coupons = couponsAll.filter((c) => c.activo && (c.alcance === 'global' || c.fichaId === ficha.id));
    const policy = Store.getCancellationPolicyInfo(ficha.politicaCancelacion);
    const checkoutHtml = await buildPropertyCartAndCheckoutHtml(ficha, emp, disp, coupons, policy);
    view.innerHTML = `
      <div class="container carrito-page">
        <button type="button" class="btn btn-outline btn-sm" id="btn-carrito-back">&larr; Volver al emprendimiento</button>
        <h1 class="carrito-page-title">${escapeHtml(ficha.titulo)}</h1>
        <p class="field-hint carrito-page-sub">${escapeHtml(ficha.comuna)} · ${escapeHtml(emp ? emp.nombreComercial : '')}</p>
        <div class="carrito-page-card">
          <div class="booking-sticky-card" id="sticky-booking-card">${checkoutHtml}</div>
        </div>
      </div>
    `;
    const back = document.getElementById('btn-carrito-back');
    if (back) back.addEventListener('click', () => openFichaDetail(b.fichaId));
    bindStickyBookingEvents(view, ficha, emp, disp, renderCarritoPage, cupos);
  }

  async function buildPropertyCartAndCheckoutHtml(ficha, emp, _disp, coupons, policy) {
    const Formalizacion = global.BioTourFormalizacion;
    const Payments = global.BioTourPayments;
    const opMode = Formalizacion ? Formalizacion.getOperatingMode(emp) : { esEmpresa: true, canUseBookings: true };

    if (!opMode.canUseBookings) {
      const waMsg = encodeURIComponent(`Hola, vi ${ficha.titulo} en BioTour y me gustaría consultar disponibilidad y tarifas.`);
      const waDigits = String((emp && (emp.whatsapp || emp.telefono)) || '56982004410').replace(/\D/g, '');
      return `
        <div class="vitrina-only-card">
          <span class="badge badge-cielo" style="margin-bottom:8px;">${escapeHtml(t('vitrinaBadge'))}</span>
          <h3 style="margin:4px 0 8px;">${escapeHtml(t('vitrinaHeading'))}</h3>
          <p class="field-hint" style="margin:0 0 12px;">${escapeHtml(opMode.legalNotice)}</p>
          <a href="https://wa.me/${escapeHtml(waDigits)}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" style="width:100%;">
            ${escapeHtml(t('askWhatsApp'))}
          </a>
        </div>
      `;
    }

    const b = appState.booking;
    if (!b.metodoPago) b.metodoPago = 'kushki';
    const cartPricing = Store.calculateCartPricing(ficha, b.cartItems, b.fechaInicio, b.fechaFin, b.selectedAddons || []);

    if (cartPricing.precioBruto <= 0) {
      b.cuponResult = null;
    } else if (b.cuponResult && b.cuponCodigo) {
      b.cuponResult = await Store.validateCoupon(
        b.cuponCodigo,
        ficha.id,
        cartPricing.alojamientoSubtotal > 0 ? cartPricing.alojamientoSubtotal : cartPricing.precioBruto,
        cartPricing.noches,
        b.clienteEmail,
        cartPricing.alojamientoSubtotal > 0 ? 'alojamiento' : 'evento_dia'
      );
    }

    const descuento = b.cuponResult && b.cuponResult.valid ? b.cuponResult.descuento : 0;
    const montoNeto = Math.max(0, cartPricing.precioBruto - descuento);
    const payBreak = Payments
      ? Payments.calculatePaymentBreakdown(montoNeto, b.metodoPago)
      : { montoNeto, iva: Math.round(montoNeto * 0.19), comisionPasarela: Math.round(montoNeto * 0.02), montoTotal: Math.round(montoNeto * 1.21), etiquetaValidacion: 'Validación inmediata en línea' };
    const total = payBreak.montoTotal;
    const hasAloj = cartPricing.items.some((i) => i.tipo === 'alojamiento');
    const isTransferencia = b.metodoPago === 'transferencia';
    const empBanco = (emp && emp.banco) || {};

    const fichaHasAloj = Array.isArray(ficha.modalidades) && ficha.modalidades.includes('alojamiento');

    if (b.step === 1) {
      return `
        <div>
          <div class="step-nav step-nav-top">
            <button type="button" class="btn btn-outline btn-sm" id="btn-checkout-back">&larr; Volver</button>
          </div>
          <h3 style="margin:0 0 8px;">Carrito</h3>
          <input type="hidden" id="bk-inicio" value="${escapeHtml(b.fechaInicio)}">
          ${hasAloj || (b.cartItems.length === 0 && fichaHasAloj) ? `<input type="hidden" id="bk-fin" value="${escapeHtml(b.fechaFin)}">` : ''}

          ${
            cartPricing.items.length === 0
              ? ''
              : `<div class="cart-items-list">
                  ${cartPricing.items
                    .map(
                      (it) => `
                      <div class="cart-item-row">
                        <div>
                          <strong>${it.cantidad}× ${escapeHtml(it.nombre)}</strong>
                          <div class="field-hint">${it.tipo === 'alojamiento' ? `${it.noches} noche(s)` : escapeHtml(it.bloqueHorario || 'Experiencia')}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                          <strong>${formatCLP(it.subtotal)}</strong>
                          <button type="button" class="btn btn-outline btn-xs" data-cart-remove="${escapeHtml(it.unidadId)}" aria-label="Quitar">&times;</button>
                        </div>
                      </div>
                    `
                    )
                    .join('')}
                  ${(cartPricing.serviciosAdicionales || [])
                    .map(
                      (ad) => `
                      <div class="cart-item-row" style="background:#f5f9f2;">
                        <div>
                          <strong>+ ${escapeHtml(ad.nombre)}</strong>
                          <div class="field-hint">${ad.porPersona ? `${ad.cantidad} pers.` : 'Servicio adicional'}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                          <strong>${formatCLP(ad.subtotal)}</strong>
                          <button type="button" class="btn btn-outline btn-xs" data-addon-remove="${escapeHtml(ad.id)}" aria-label="Quitar">&times;</button>
                        </div>
                      </div>
                    `
                    )
                    .join('')}
                </div>`
          }

          <div style="padding:10px 0; margin-bottom:10px; border-top:1px solid var(--borde);">
            <strong style="font-size:0.88rem; display:block; margin-bottom:6px;">Cupón de descuento (solo Hospedaje)</strong>
            <div style="display:flex; gap:6px;">
              <input type="text" id="bk-cupon" placeholder="Ingresa tu código" value="${escapeHtml(b.cuponCodigo)}" style="flex:1; min-width:0; min-height:42px; padding:6px 10px; border-radius:8px; border:1.5px solid #b8c29c;">
              <button type="button" class="btn btn-forest btn-sm" id="btn-apply-coupon" style="min-height:42px;">Aplicar</button>
            </div>
            ${
              b.cuponResult
                ? `<div style="margin-top:6px; font-weight:700; font-size:0.85rem; color:${b.cuponResult.valid ? 'var(--exito)' : 'var(--peligro)'};">${escapeHtml(b.cuponResult.message)}</div>`
                : ''
            }
          </div>

          <div class="payment-split-box">
            ${
              descuento > 0
                ? `<div class="payment-split-row">
                    <span>Precio base</span>
                    <strong>${formatCLP(cartPricing.precioBruto)} CLP</strong>
                  </div>
                  <div class="payment-split-row" style="color:var(--exito);">
                    <span>Descuento aplicado</span>
                    <strong>- ${formatCLP(descuento)}</strong>
                  </div>`
                : ''
            }
            <div class="payment-split-row">
              <span>Subtotal</span>
              <strong>${formatCLP(payBreak.montoNeto)} CLP</strong>
            </div>
            <div class="payment-split-row">
              <span>IVA (19%)</span>
              <strong>${formatCLP(payBreak.iva)} CLP</strong>
            </div>
            ${
              payBreak.comisionPasarela > 0
                ? `<div class="payment-split-row">
                    <span>Comisión de la pasarela (2%)</span>
                    <strong>${formatCLP(payBreak.comisionPasarela)} CLP</strong>
                  </div>`
                : ''
            }
            <div class="payment-split-row" style="border-top:1px solid var(--borde); padding-top:6px; margin-top:4px;">
              <span><strong>Total a pagar en línea</strong></span>
              <strong style="color:var(--verde-musgo);">${formatCLP(total)} CLP</strong>
            </div>
            <div class="field-hint" style="margin-top:4px;">El pago se realiza en línea al confirmar, directo al emprendedor.</div>
          </div>

          <button type="button" class="btn btn-primary btn-block" id="btn-goto-step2" ${cartPricing.items.length === 0 ? 'disabled' : ''}>
            ${escapeHtml(t('btnCheckout'))}
          </button>
        </div>
      `;
    }

    if (b.step === 2) {
      return `
        <div>
          <h3 style="margin:0 0 8px;">${isTransferencia ? 'Pago por transferencia bancaria' : 'Pago en línea'}</h3>

          <div class="payment-split-box">
            <div class="payment-split-row">
              <span>Subtotal</span>
              <strong>${formatCLP(payBreak.montoNeto)} CLP</strong>
            </div>
            <div class="payment-split-row">
              <span>IVA (19%)</span>
              <strong>${formatCLP(payBreak.iva)} CLP</strong>
            </div>
            ${
              payBreak.comisionPasarela > 0
                ? `<div class="payment-split-row">
                    <span>Comisión de la pasarela (2%)</span>
                    <strong>${formatCLP(payBreak.comisionPasarela)} CLP</strong>
                  </div>`
                : `<div class="payment-split-row" style="color:var(--exito);">
                    <span>Comisión por transferencia</span>
                    <strong>$0 CLP (0%)</strong>
                  </div>`
            }
            <div class="payment-split-row" style="border-top:1px solid var(--borde); padding-top:6px; margin-top:4px;">
              <span><strong>Total a pagar (100%):</strong></span>
              <strong style="font-size:1.15rem; color:var(--verde-musgo);">${formatCLP(total)} CLP</strong>
            </div>
            <div class="field-hint" style="margin-top:4px;">Política de Cancelación: <strong>${escapeHtml(policy.nombre)}</strong> — ${escapeHtml(policy.resumen)}${payBreak.comisionPasarela > 0 ? ' Si cancelas tú, la comisión de la pasarela (2%) no se devuelve.' : ''}</div>
          </div>

          <div class="notice" style="border:1px solid var(--borde); border-radius:10px; padding:12px 14px; margin-bottom:12px;">
            <strong style="display:block; margin-bottom:2px;">${
              isTransferencia
                ? 'Transferencia directa al emprendedor (0% comisión)'
                : pasarelaConectada(b.metodoPago)
                  ? 'Pago en línea (directo al emprendedor)'
                  : 'Pago de prueba: no se cobrará dinero'
            }</strong>
            <p class="field-hint" style="margin:0;">${
              isTransferencia
                ? `Transfiere el 100% a la cuenta de <strong>${escapeHtml(emp.nombreComercial)}</strong> y adjunta tu comprobante. Tus fechas se retienen mientras el emprendedor valida el abono (máx. día hábil siguiente).`
                : pasarelaConectada(b.metodoPago)
                  ? `El cobro se realiza con tarjeta o débito y va directo a la cuenta de <strong>${escapeHtml(emp.nombreComercial)}</strong>. BioTour no recibe ni administra estos fondos.`
                  : `Al presionar Pagar, tu reserva queda registrada y confirmada con <strong>${escapeHtml(emp.nombreComercial)}</strong>.`
            }</p>
          </div>

          <form id="form-pago-online">
            <div class="field">
              <label for="bk-nombre">Nombre completo *</label>
              <input type="text" id="bk-nombre" required value="${escapeHtml(b.clienteNombre)}">
            </div>
            <div class="field">
              <label for="bk-email">Correo electrónico *</label>
              <input type="email" id="bk-email" required value="${escapeHtml(b.clienteEmail)}">
            </div>
            <div class="field">
              <label for="bk-fono">Teléfono / WhatsApp *</label>
              <input type="tel" id="bk-fono" required value="${escapeHtml(b.clienteTelefono)}">
            </div>
            <div class="field">
              <label for="bk-notas">Comentarios (opcional)</label>
              <input type="text" id="bk-notas" value="${escapeHtml(b.notas)}" placeholder="Ej: Llegamos a las 16:00">
            </div>

            <div style="margin-top:12px;">
              <strong style="display:block; margin-bottom:6px; font-size:0.9rem;">Elige tu medio de pago</strong>
              <div class="pay-logos-row" role="group" aria-label="Medio de pago" style="grid-template-columns:repeat(3, 1fr);">
                <button type="button" class="btn-pay-logo" data-pay-gateway="transferencia" aria-label="Transferencia bancaria (0% comisión)" aria-pressed="${isTransferencia}" style="font-weight:700; font-size:0.84rem; color:var(--verde-bosque); padding:8px 6px; line-height:1.2;">
                  🏦 Transferencia<br><span style="font-size:0.74rem; color:var(--exito);">0% comisión</span>
                </button>
                <button type="button" class="btn-pay-logo" data-pay-gateway="mercadopago" aria-label="Mercado Pago" aria-pressed="${b.metodoPago === 'mercadopago'}">
                  <img src="assets/pay/mercadopago.webp" alt="Mercado Pago" loading="lazy">
                </button>
                <button type="button" class="btn-pay-logo" data-pay-gateway="kushki" aria-label="Kushki" aria-pressed="${b.metodoPago === 'kushki'}">
                  <img src="assets/pay/kushki.png" alt="Kushki" loading="lazy">
                </button>
              </div>
            </div>

            ${
              isTransferencia
                ? `<div class="summary-box" style="margin-top:12px; padding:12px 14px; font-size:0.88rem; background:#f7faf4; border:1px solid #cdd8be;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
                      <strong style="color:var(--verde-musgo);">Datos bancarios del emprendedor</strong>
                      <button type="button" class="btn btn-outline btn-xs" id="btn-copy-bank-data">Copiar datos</button>
                    </div>
                    <div class="summary-row"><span>Banco</span><strong>${escapeHtml(empBanco.institucion || 'BancoEstado')}</strong></div>
                    <div class="summary-row"><span>Tipo y N° cuenta</span><strong>${escapeHtml(empBanco.tipoCuenta || 'Cuenta Vista')} · ${escapeHtml(empBanco.numero || 'Por confirmar')}</strong></div>
                    <div class="summary-row"><span>Titular / RUT</span><strong>${escapeHtml(empBanco.titular || emp.titular || emp.nombreComercial)} (${escapeHtml(empBanco.rut || '—')})</strong></div>
                    <div class="summary-row"><span>Correo comprobante</span><strong>${escapeHtml(empBanco.correoComprobante || emp.email || '—')}</strong></div>
                    <div class="field" style="margin:10px 0 0;">
                      <label for="bk-voucher-file"><strong>Adjuntar comprobante de transferencia *</strong></label>
                      <input type="file" id="bk-voucher-file" accept="image/jpeg,image/png,image/webp,application/pdf" required>
                      <div class="field-hint" style="margin-top:4px;">Imagen (JPG, PNG, WebP) o PDF · Máx. 5 MB. Solo el emprendedor podrá ver y validar este archivo.</div>
                    </div>
                  </div>`
                : ''
            }

            <label class="terms-check-row" style="margin-top:12px;">
              <input type="checkbox" id="bk-accept-terms" ${b.aceptoTerminos ? 'checked' : ''} required>
              <span>
                Acepto los <button type="button" class="link-btn" id="btn-open-terms-inline">Términos y Condiciones</button> y la Política de Cancelación (${escapeHtml(policy.nombre)}).
              </span>
            </label>

            <div>
              <p class="field-hint" id="pay-terms-hint" style="margin:8px 0 0; ${b.aceptoTerminos ? 'display:none;' : ''}">Acepta los Términos y Condiciones para poder continuar.</p>
              <button type="button" class="btn btn-primary btn-block" id="btn-pagar" data-texto="${isTransferencia ? `Enviar comprobante (${formatCLP(total)})` : `Pagar ${formatCLP(total)}`}" style="margin-top:10px;" ${b.aceptoTerminos ? '' : 'disabled'}>${isTransferencia ? `Enviar comprobante (${formatCLP(total)})` : `Pagar ${formatCLP(total)}`}</button>
              ${!isTransferencia && esEntornoLocal() ? '<button type="button" class="link-btn" id="btn-simular-rechazo" style="margin-top:8px;">Probar un pago rechazado</button>' : ''}
            </div>

            <div style="margin-top:12px;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-back-step1">Volver al carrito</button>
            </div>
          </form>
        </div>
      `;
    }

    if (b.step === 3 && b.createdReserva) {
      const r = b.createdReserva;
      const isPendingTransfer = r.metodoPago === 'transferencia' && r.estado !== 'Reservado';
      return `
        <div>
          <h3 style="margin:0 0 8px;">${isPendingTransfer ? 'Comprobante enviado' : 'Reserva confirmada'}</h3>
          <div style="text-align:center; padding:6px 0 12px;">
            <span class="badge ${isPendingTransfer ? 'badge-warn' : 'badge-ok'}" style="padding:7px 14px;">${
              isPendingTransfer
                ? 'Pendiente de validación por el emprendedor'
                : r.pagoSimulado
                  ? 'Pago de prueba registrado'
                  : 'Pago recibido'
            }</span>
            <h3 style="font-size:1.6rem; margin:12px 0 6px;">${escapeHtml(r.codigo)}</h3>
            <p style="margin:0; font-size:0.92rem;">
              ${
                isPendingTransfer
                  ? `<strong>${escapeHtml(emp.nombreComercial)}</strong> recibió tu comprobante y lo revisará desde su panel. Tus fechas quedaron bloqueadas preventivamente mientras confirma el abono.`
                  : `<strong>${escapeHtml(emp.nombreComercial)}</strong> ya tiene tu reserva y las fechas quedaron bloqueadas en su calendario.`
              }
            </p>
          </div>
          <div class="summary-box" style="padding:12px 14px; font-size:0.9rem;">
            <div class="summary-row"><span>Recinto</span><strong>${escapeHtml(ficha.titulo)}</strong></div>
            <div class="summary-row"><span>Unidades</span><strong>${escapeHtml(r.tarifaTipo)}</strong></div>
            <div class="summary-row"><span>Fechas</span><strong>${formatCompactDateRange(r.fechaInicio, r.fechaFin)}</strong></div>
            <div class="summary-row"><span>Medio de pago</span><strong>${r.metodoPago === 'transferencia' ? 'Transferencia bancaria (0%)' : escapeHtml(r.metodoPago || 'Pasarela')}</strong></div>
            <div class="summary-row"><span>Saldo al llegar</span><strong>$0 (Pago 100% al reservar)</strong></div>
            <div class="summary-row total"><span>Total reserva</span><span>${formatCLP(r.totalTransferir)} CLP</span></div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" class="btn btn-forest btn-block" id="btn-close-done">Volver al catálogo</button>
            <button type="button" class="btn btn-outline btn-block" id="btn-view-my-bookings-after">Ver mis reservas</button>
          </div>
        </div>
      `;
    }

    return '';
  }

  function bindStickyBookingEvents(container, ficha, _emp, disp, rerender, cupos) {
    const b = appState.booking;
    const reRender = rerender || renderCarritoPage;
    const embebidoEnFicha = reRender === renderFichaDetailView;
    const card = container.querySelector('#sticky-booking-card');
    if (!card) return;

    // "Volver" del checkout: en la ficha vuelve al paso anexo/select; si no, a la ficha.
    const btnCheckoutBack = document.getElementById('btn-checkout-back');
    if (btnCheckoutBack) btnCheckoutBack.addEventListener('click', () => {
      const tieneCab = (b.cartItems || []).some((c) => c.tipo === 'alojamiento');
      const hayAnexos = (ficha.unidades || []).some((u) => u.tipo === 'experiencia') ||
        (Array.isArray(ficha.serviciosAdicionales) && ficha.serviciosAdicionales.some((a) => a.activo !== false));
      b.fichaStep = (tieneCab && hayAnexos) ? 'anexo' : 'select';
      if (embebidoEnFicha) {
        reRender().then(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      } else {
        openFichaDetail(ficha.id);
      }
    });

    if (b.step === 1) {
      const syncDates = () => {
        const ini = document.getElementById('bk-inicio');
        const fin = document.getElementById('bk-fin');
        const cup = document.getElementById('bk-cupon');
        if (ini) b.fechaInicio = ini.value;
        if (fin) b.fechaFin = fin.value;
        if (cup) b.cuponCodigo = cup.value.trim().toUpperCase();
      };

      ['bk-inicio', 'bk-fin'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => { syncDates(); reRender(); });
      });

      card.querySelectorAll('[data-cart-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const uid = btn.getAttribute('data-cart-remove');
          b.cartItems = b.cartItems.filter((c) => c.unidadId !== uid);
          pruneIncompatibleAddons(ficha);
          reRender();
        });
      });

      // Quitar un servicio adicional del carrito.
      card.querySelectorAll('[data-addon-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const aid = btn.getAttribute('data-addon-remove');
          b.selectedAddons = (b.selectedAddons || []).filter((x) => x !== aid);
          reRender();
        });
      });

      // Calendario: un día está ocupado si no queda cupo para lo que hay en el carrito.
      const unidades = (ficha.unidades || []).filter((u) => u.activa !== false && u.activo !== false);
      const rango = b.cartItems.length
        ? b.cartItems.some((c) => c.tipo === 'alojamiento')
        : Array.isArray(ficha.modalidades) && ficha.modalidades.includes('alojamiento');
      const hayPara = (u, fecha, pide) =>
        (u.tipo === 'experiencia' && u.bloquesHorarios && u.bloquesHorarios.length ? u.bloquesHorarios : [null])
          .some((sl) => cupos(u, fecha, sl) >= pide);
      const ocupada = (fecha) => {
        if (b.cartItems.length) {
          return b.cartItems.some((c) => {
            const u = unidades.find((x) => x.id === c.unidadId);
            return u && !hayPara(u, fecha, u.porPersona ? (c.personas || 1) * (c.cantidad || 1) : c.cantidad || 1);
          });
        }
        const candidatas = unidades.filter((u) => (u.tipo === 'alojamiento') === rango);
        return candidatas.length > 0 && !candidatas.some((u) => hayPara(u, fecha, 1));
      };
      if (!b.calVista || b.calVista.fichaId !== ficha.id) b.calVista = { fichaId: ficha.id };
      // El calendario solo se monta si existe el contenedor (la página de carrito ya no lo muestra).
      const bkCalHost = container.querySelector('#bk-calendario');
      if (cupos && bkCalHost && window.BioTourCalendario) window.BioTourCalendario.montar(bkCalHost, {
        rango,
        inicio: b.fechaInicio,
        fin: rango ? b.fechaFin : '',
        ocupada,
        vista: b.calVista,
        onElegir: (ini, fin) => {
          b.fechaInicio = ini;
          b.fechaFin = fin;
          reRender();
        }
      });

      const applyCouponNow = async (code) => {
        syncDates();
        if (code != null) b.cuponCodigo = code;
        const pNow = Store.calculateCartPricing(ficha, b.cartItems, b.fechaInicio, b.fechaFin, b.selectedAddons || []);
        b.cuponResult = await Store.validateCoupon(
          b.cuponCodigo,
          ficha.id,
          pNow.alojamientoSubtotal > 0 ? pNow.alojamientoSubtotal : pNow.precioBruto,
          pNow.noches,
          b.clienteEmail,
          pNow.alojamientoSubtotal > 0 ? 'alojamiento' : 'evento_dia'
        );
        reRender();
      };

      card.querySelectorAll('[data-try-coupon]').forEach((btn) => {
        btn.addEventListener('click', () => applyCouponNow(btn.getAttribute('data-try-coupon')));
      });

      const applyBtn = document.getElementById('btn-apply-coupon');
      if (applyBtn) applyBtn.addEventListener('click', () => applyCouponNow(null));

      const nextBtn = document.getElementById('btn-goto-step2');
      if (nextBtn) {
        nextBtn.addEventListener('click', async () => {
          syncDates();
          if (b.cartItems.length === 0) {
            showToast('Agrega al menos una unidad a tu carrito.', true);
            return;
          }
          if (!b.fechaInicio) {
            showToast('Selecciona la fecha de ingreso.', true);
            return;
          }
          const hasAloj = b.cartItems.some((c) => c.tipo === 'alojamiento');
          for (const c of b.cartItems) {
            const u = (ficha.unidades || []).find((x) => x.id === c.unidadId);
            if (!u) continue;
            const pide = u.porPersona ? (c.personas || 1) * (c.cantidad || 1) : c.cantidad || 1;
            const quedan = cupos ? cupos(u, b.fechaInicio, c.bloqueHorario) : pide;
            if (pide > quedan) {
              showToast(`"${c.nombre}": quedan ${quedan} para esa fecha u horario.`, true);
              return;
            }
          }
          if (hasAloj) {
            // Se permite reservar desde 1 noche: basta con que la salida sea posterior al ingreso.
            if (!b.fechaFin || b.fechaFin <= b.fechaInicio) {
              showToast('La fecha de salida debe ser posterior al ingreso.', true);
              return;
            }
          }

          // S4: Auth-Gate con redirect-back conservando carrito intacto
          if (!appState.currentUser || appState.currentUser.rol !== 'viajero') {
            appState.pendingAuthRedirect = {
              fichaId: ficha.id,
              bookingDraft: JSON.parse(JSON.stringify(b))
            };
            openAuthModal(
              'login',
              'Inicia sesión o regístrate como Viajero para pagar tu reserva. Tu carrito y fechas quedarán intactos.'
            );
            return;
          }

          b.clienteNombre = b.clienteNombre || appState.currentUser.nombre;
          b.clienteEmail = b.clienteEmail || appState.currentUser.email;
          b.clienteTelefono = b.clienteTelefono || appState.currentUser.telefono;
          b.expiraTransferenciaEn = Date.now() + Store.TRANSFER_HOLD_MINUTES * 60 * 1000;
          b.step = 2;
          await reRender();
        });
      }
      return;
    }

    if (b.step === 2) {
      const syncStep2 = () => {
        const n = document.getElementById('bk-nombre');
        const e = document.getElementById('bk-email');
        const f = document.getElementById('bk-fono');
        const nt = document.getElementById('bk-notas');
        const tm = document.getElementById('bk-accept-terms');
        if (n) b.clienteNombre = n.value;
        if (e) b.clienteEmail = e.value;
        if (f) b.clienteTelefono = f.value;
        if (nt) b.notas = nt.value;
        if (tm) b.aceptoTerminos = tm.checked;
      };

      // Al pinchar "Términos y Condiciones" se abre el pop-up con la información completa.
      const termsBtn = document.getElementById('btn-open-terms-inline');
      if (termsBtn) {
        termsBtn.addEventListener('click', (e) => {
          e.preventDefault();
          openTermsModal(ficha.politicaCancelacion, 'viajeros', { onlyTab: 'viajeros' });
        });
      }

      // #4: el botón de pago sólo se habilita si están aceptados los T&C.
      const payButtons = Array.from(container.querySelectorAll('[data-pay-gateway]'));
      const payNow = document.getElementById('btn-pagar');
      const payHint = document.getElementById('pay-terms-hint');
      const syncPayEnabled = () => {
        const ok = Boolean(b.aceptoTerminos);
        payNow.disabled = !ok;
        if (payHint) payHint.style.display = ok ? 'none' : '';
      };
      const termsCheck = document.getElementById('bk-accept-terms');
      if (termsCheck) {
        termsCheck.addEventListener('change', () => {
          b.aceptoTerminos = termsCheck.checked;
          syncPayEnabled();
        });
      }
      syncPayEnabled();

      const backBtn = document.getElementById('btn-back-step1');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          stopCheckoutTimer();
          syncStep2();
          b.step = 1;
          reRender();
        });
      }

      // Los botones eligen el medio y re-renderizan para recalcular comisión (0% transferencia vs 2% pasarela) y mostrar datos bancarios.
      payButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          syncStep2();
          const nextMethod = btn.getAttribute('data-pay-gateway');
          if (b.metodoPago !== nextMethod) {
            b.metodoPago = nextMethod;
            reRender();
          }
        });
      });

      const copyBankBtn = document.getElementById('btn-copy-bank-data');
      if (copyBankBtn && _emp) {
        copyBankBtn.addEventListener('click', async () => {
          const bk = _emp.banco || {};
          const txt = [
            `Emprendimiento: ${_emp.nombreComercial || ''}`,
            `Banco: ${bk.institucion || 'BancoEstado'}`,
            `Cuenta: ${bk.tipoCuenta || 'Cuenta Vista'} ${bk.numero || ''}`,
            `Titular: ${bk.titular || _emp.titular || ''} (${bk.rut || ''})`,
            `Correo: ${bk.correoComprobante || _emp.email || ''}`
          ].join('\n');
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(txt);
            showToast('Datos bancarios copiados.');
          } catch (_) {
            showToast('Copia los datos bancarios directamente desde la ficha.');
          }
        });
      }

      payNow.addEventListener('click', async () => {
        syncStep2();
        if (!document.getElementById('form-pago-online').reportValidity()) return;
        let voucherFile = null;
        if (b.metodoPago === 'transferencia') {
          const fileInput = document.getElementById('bk-voucher-file');
          voucherFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
          if (!voucherFile) {
            showToast('Debes adjuntar el comprobante de transferencia (imagen o PDF).', true);
            if (fileInput) fileInput.focus();
            return;
          }
        }
        payNow.disabled = true; // evita una reserva doble por doble clic
        payNow.textContent = b.metodoPago === 'transferencia' ? 'Enviando comprobante…' : 'Registrando tu reserva…';
        // TODO(pasarela): si pasarelaConectada(b.metodoPago), iniciar aquí el cobro real y llamar a
        // confirmarReservaPagada solo cuando la pasarela confirme el pago.
        if (!(await confirmarReservaPagada(ficha, reRender, voucherFile))) {
          payNow.textContent = payNow.getAttribute('data-texto');
          syncPayEnabled();
        }
      });

      const rechazoBtn = document.getElementById('btn-simular-rechazo');
      if (rechazoBtn) rechazoBtn.addEventListener('click', () => {
        showToast('Pago rechazado (prueba). Tu carrito sigue intacto y no se bloqueó ninguna fecha.', true);
      });

      return;
    }

    if (b.step === 3) {
      const doneBtn = document.getElementById('btn-close-done');
      if (doneBtn) doneBtn.addEventListener('click', closeFichaDetail);

      const myBtn = document.getElementById('btn-view-my-bookings-after');
      if (myBtn) myBtn.addEventListener('click', openMisReservasModal);
    }
  }

  function esEntornoLocal() {
    return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  }

  // Mientras la pasarela no tenga su dirección en BioTourPayments.GATEWAY_CONFIG, el pago es de prueba.
  function pasarelaConectada(metodo) {
    const cfg = (global.BioTourPayments && global.BioTourPayments.GATEWAY_CONFIG) || {};
    return Boolean(metodo === 'mercadopago' ? cfg.mercadoPagoEndpoint : cfg.kushkiEndpoint);
  }

  // Crea la reserva (pagada por pasarela o pendiente de validación por transferencia).
  async function confirmarReservaPagada(ficha, reRender, voucherFile = null) {
    const b = appState.booking;
    try {
      const reserva = await Store.createReserva({
        fichaId: ficha.id,
        items: b.cartItems,
        serviciosAdicionales: b.selectedAddons || [],
        clienteNombre: b.clienteNombre,
        clienteEmail: b.clienteEmail,
        clienteTelefono: b.clienteTelefono,
        fechaInicio: b.fechaInicio,
        fechaFin: b.fechaFin,
        notas: b.notas,
        cuponCodigo: b.cuponResult && b.cuponResult.valid ? b.cuponCodigo : '',
        metodoPago: b.metodoPago,
        pagoSimulado: b.metodoPago !== 'transferencia' && !pasarelaConectada(b.metodoPago),
        cuentaEmail: (appState.currentUser && appState.currentUser.email) || b.clienteEmail,
        aceptoTerminos: b.aceptoTerminos
      }, voucherFile);
      stopCheckoutTimer();
      Object.assign(b, {
        step: 3, createdReserva: reserva, cartItems: [], selectedAddons: [], cuponCodigo: '', cuponResult: null,
        notas: '', aceptoTerminos: false, fechaInicio: '', fechaFin: ''
      });
      await reRender();
      // En celular la confirmación queda bajo las fotos y el calendario: llévalo hasta ella.
      const tarjeta = document.getElementById('sticky-booking-card');
      if (tarjeta) {
        const bajoEncabezado = document.querySelector('.site-header').offsetHeight + 80;
        window.scrollTo({ top: Math.max(0, tarjeta.getBoundingClientRect().top + window.scrollY - bajoEncabezado) });
      }
      await refreshNotificationBadge();
      if (reserva.estado === 'Reservado') sincronizarConGoogle(reserva);
      return true;
    } catch (err) {
      showToast(err.message, true);
      return false;
    }
  }

  /* ========================================================================
     ROL 2: PANEL EMPRENDEDOR (PYME) + FEATURE GATING + VOUCHER 2 + UNIDADES
     ======================================================================== */
  function getRuleTypeBadgeLabel(tipo) {
    const map = { temporada: 'Temporada', personas: 'Personas', bloque_horario: 'Horario', estadia_larga: 'Estadía larga' };
    return map[tipo] || 'Regla';
  }

  function describePriceRule(rule) {
    const c = rule.condicion || {};
    if (rule.tipo === 'temporada') return `${Store.formatMMDDLabel(c.inicioMMDD)} al ${Store.formatMMDDLabel(c.finMMDD)}`;
    if (rule.tipo === 'personas') {
      if (c.exacto != null && c.exacto !== '') return `Exactamente ${c.exacto} personas`;
      if (c.min != null) return `${c.min} o más personas`;
      return 'Según personas';
    }
    if (rule.tipo === 'estadia_larga') return `${c.minNoches || 3} o más noches`;
    if (rule.tipo === 'bloque_horario') return c.bloque || 'Bloque horario';
    return '';
  }

  function renderRuleBuilderFormHtml(prefix, bloquesHorarios) {
    const slots = Array.isArray(bloquesHorarios) && bloquesHorarios.length > 0 ? bloquesHorarios : ['Mañana', 'Tarde', 'Noche'];
    return `
      <div class="rule-builder-box" id="${prefix}-rule-builder">
        <h4 style="margin-bottom:8px;">Nueva regla de precio</h4>
        <div class="form-grid-2">
          <div class="field">
            <label for="${prefix}-r-tipo">Tipo</label>
            <select id="${prefix}-r-tipo">
              <option value="temporada">Temporada</option>
              <option value="personas">Cantidad de personas</option>
              <option value="estadia_larga">Estadía larga</option>
              <option value="bloque_horario">Bloque horario</option>
            </select>
          </div>
          <div class="field">
            <label for="${prefix}-r-nombre">Nombre *</label>
            <input type="text" id="${prefix}-r-nombre" placeholder="Ej: Verano, 3+ noches">
          </div>
        </div>
        <div id="${prefix}-cond-temporada" class="form-grid-2">
          <div class="field"><label for="${prefix}-r-ini">Inicio (MM-DD)</label><input type="text" id="${prefix}-r-ini" value="12-01"></div>
          <div class="field"><label for="${prefix}-r-fin">Término (MM-DD)</label><input type="text" id="${prefix}-r-fin" value="03-15"></div>
        </div>
        <div id="${prefix}-cond-personas" class="form-grid-2" style="display:none;">
          <div class="field">
            <label for="${prefix}-r-pmodo">Condición</label>
            <select id="${prefix}-r-pmodo"><option value="min">Desde X personas</option><option value="exacto">Exacto X personas</option></select>
          </div>
          <div class="field"><label for="${prefix}-r-pcant">Cantidad</label><input type="number" id="${prefix}-r-pcant" value="15" min="1"></div>
        </div>
        <div id="${prefix}-cond-estadia" class="field" style="display:none;">
          <label for="${prefix}-r-minnoches">Mínimo noches</label>
          <input type="number" id="${prefix}-r-minnoches" value="3" min="2">
        </div>
        <div id="${prefix}-cond-bloque" class="field" style="display:none;">
          <label for="${prefix}-r-bloque">Bloque horario</label>
          <select id="${prefix}-r-bloque">${slots.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="${prefix}-r-ajuste">Ajuste</label>
            <select id="${prefix}-r-ajuste"><option value="precio_fijo">Precio fijo (CLP)</option><option value="porcentaje">Porcentaje (%)</option></select>
          </div>
          <div class="field"><label for="${prefix}-r-valor">Valor *</label><input type="number" id="${prefix}-r-valor" value="95000"></div>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-forest btn-sm" id="${prefix}-btn-save-rule">Agregar regla</button>
          <button type="button" class="btn btn-outline btn-sm" id="${prefix}-btn-cancel-rule">Cancelar</button>
        </div>
      </div>
    `;
  }

  function bindRuleBuilderEvents(scopeEl, prefix, onAdd, onCancel) {
    const tipoSel = scopeEl.querySelector(`#${prefix}-r-tipo`);
    if (!tipoSel) return;
    const syncCondPanels = () => {
      const tVal = tipoSel.value;
      scopeEl.querySelector(`#${prefix}-cond-temporada`).style.display = tVal === 'temporada' ? 'grid' : 'none';
      scopeEl.querySelector(`#${prefix}-cond-personas`).style.display = tVal === 'personas' ? 'grid' : 'none';
      scopeEl.querySelector(`#${prefix}-cond-estadia`).style.display = tVal === 'estadia_larga' ? 'flex' : 'none';
      scopeEl.querySelector(`#${prefix}-cond-bloque`).style.display = tVal === 'bloque_horario' ? 'flex' : 'none';
    };
    tipoSel.addEventListener('change', syncCondPanels);
    syncCondPanels();

    scopeEl.querySelector(`#${prefix}-btn-save-rule`).addEventListener('click', () => {
      const tipo = tipoSel.value;
      const nombre = (scopeEl.querySelector(`#${prefix}-r-nombre`).value || '').trim();
      const ajusteTipo = scopeEl.querySelector(`#${prefix}-r-ajuste`).value;
      const valor = Number(scopeEl.querySelector(`#${prefix}-r-valor`).value);
      if (!nombre || isNaN(valor) || valor === 0) {
        showToast('Completa nombre y valor válido.', true);
        return;
      }
      let condicion = {};
      let aplicaA = 'todas';
      if (tipo === 'temporada') {
        condicion = {
          inicioMMDD: scopeEl.querySelector(`#${prefix}-r-ini`).value.trim(),
          finMMDD: scopeEl.querySelector(`#${prefix}-r-fin`).value.trim()
        };
      } else if (tipo === 'personas') {
        const pm = scopeEl.querySelector(`#${prefix}-r-pmodo`).value;
        const pc = Math.max(1, Number(scopeEl.querySelector(`#${prefix}-r-pcant`).value) || 2);
        condicion = pm === 'exacto' ? { exacto: pc } : { min: pc };
      } else if (tipo === 'estadia_larga') {
        condicion = { minNoches: Math.max(2, Number(scopeEl.querySelector(`#${prefix}-r-minnoches`).value) || 3) };
        aplicaA = 'alojamiento';
      } else if (tipo === 'bloque_horario') {
        condicion = { bloque: scopeEl.querySelector(`#${prefix}-r-bloque`).value };
        aplicaA = 'evento_dia';
      }
      onAdd({ id: 'reg-' + Date.now().toString(36), nombre, tipo, activa: true, aplicaA, condicion, ajusteTipo, valor });
    });

    scopeEl.querySelector(`#${prefix}-btn-cancel-rule`).addEventListener('click', onCancel);
  }

  async function openEmpWizardModal() {
    const state = await Store.getState();
    const emps = state.emprendedores;
    const emp = emps.find((e) => e.id === appState.empId) || emps[0];
    const fichas = await Store.getFichas({ includePaused: true });
    const ficha = fichas.find((f) => f.emprendedorId === emp.id) || fichas[0];
    const caps = Store.getEntrepreneurCapabilities(state, emp.id);
    const ob = emp.onboarding || { servicios: ['alojamiento'], metodosFechas: ['cuaderno'] };
    const metodos = Store.normalizeMetodosFechas(ob);
    const rulesCopy = Store.getNormalizedReglasPrecio(ficha).map((r) => ({ ...r, condicion: { ...(r.condicion || {}) } }));

    appState.wizard = {
      step: 1,
      servicios: [...(ob.servicios || ['alojamiento'])],
      metodosFechas: caps.permiteIcal ? [...metodos] : ['cuaderno'],
      tarifaBaja: ficha.tarifaBaja || 75000,
      tarifaDiaPersona: ficha.tarifaDiaPersona || 20000,
      bloquesHorarios: [...(ficha.bloquesHorarios || ['Día completo'])],
      reglasPrecio: rulesCopy,
      showRuleBuilder: false
    };
    renderEmpWizardModal(emp, caps);
    openModal('modal-emp-wizard');
  }

  function renderEmpWizardModal(emp, caps) {
    const w = appState.wizard;
    const body = document.getElementById('emp-wizard-body');
    const stepperHtml = `
      <div class="stepper">
        <div class="step-pill ${w.step === 1 ? 'active' : w.step > 1 ? 'done' : ''}">1. Servicios</div>
        <div class="step-pill ${w.step === 2 ? 'active' : w.step > 2 ? 'done' : ''}">2. Agenda</div>
        <div class="step-pill ${w.step === 3 ? 'active' : ''}">3. Tarifas</div>
      </div>
    `;

    if (w.step === 1) {
      const checks = [
        { key: 'alojamiento', title: 'Cabañas / Hospedaje', desc: 'Activa tarifa por noche y unidades habitacionales.' },
        { key: 'evento_dia', title: 'Experiencias por el día', desc: 'Activa bloques horarios y capacidad grupal.' },
        { key: 'tinajas', title: 'Tinajas / Piscina / Actividades', desc: 'Servicios complementarios por bloque horario.' }
      ];
      body.innerHTML = `
        ${stepperHtml}
        <h3>¿Qué ofreces en ${escapeHtml(emp.nombreComercial)}?</h3>
        ${checks
          .map(
            (c) => `
            <label class="wizard-choice">
              <input type="checkbox" name="wiz-srv" value="${c.key}" ${w.servicios.includes(c.key) ? 'checked' : ''}>
              <div><strong>${c.title}</strong><div class="field-hint">${c.desc}</div></div>
            </label>
          `
          )
          .join('')}
        <button type="button" class="btn btn-primary btn-block" id="wiz-next-1">Continuar al Paso 2</button>
      `;
      document.getElementById('wiz-next-1').addEventListener('click', () => {
        const selected = Array.from(body.querySelectorAll('input[name="wiz-srv"]:checked')).map((i) => i.value);
        if (selected.length === 0) return showToast('Selecciona al menos una opción.', true);
        w.servicios = selected;
        w.step = 2;
        renderEmpWizardModal(emp, caps);
      });
    } else if (w.step === 2) {
      const opts = [
        { key: 'google', title: 'Google Calendar', desc: 'Tus reservas de BioTour se copian solas a tu Google Calendar. Conéctalo después en la pestaña Configuración. Incluido desde Plan 1 — Presencia Digital.', locked: !caps.permiteGoogleCalendar },
        { key: 'cuaderno', title: 'Cuaderno / WhatsApp', desc: 'Bloqueas en 1 toque las reservas recibidas fuera de BioTour.', locked: false },
        { key: 'booking', title: 'Exportación iCal (.ics) — Opción secundaria', desc: 'Enlace .ics opcional para calendarios externos como Booking o Airbnb.', locked: !caps.permiteIcal }
      ];
      body.innerHTML = `
        ${stepperHtml}
        <h3>¿Cómo llevas tus fechas?</h3>
        <div class="notice notice-info" style="font-size:0.86rem;">
          <strong>Google Calendar incluido desde Plan 1 — Presencia Digital:</strong> sincroniza tu disponibilidad y reservas en tiempo real.
        </div>
        ${opts
          .map(
            (o) => `
            <label class="wizard-choice" style="${o.locked ? 'opacity:0.6;' : ''}">
              <input type="checkbox" name="wiz-cal" value="${o.key}" ${w.metodosFechas.includes(o.key) ? 'checked' : ''} ${o.locked ? 'disabled' : ''}>
              <div><strong>${o.title}</strong><div class="field-hint">${o.desc}</div></div>
            </label>
          `
          )
          .join('')}
        <div style="display:flex; gap:10px; margin-top:12px;">
          <button type="button" class="btn btn-outline" id="wiz-back-1">Volver</button>
          <button type="button" class="btn btn-primary" style="flex:1;" id="wiz-next-2">Continuar al Paso 3</button>
        </div>
      `;
      document.getElementById('wiz-back-1').addEventListener('click', () => { w.step = 1; renderEmpWizardModal(emp, caps); });
      document.getElementById('wiz-next-2').addEventListener('click', () => {
        const checked = Array.from(body.querySelectorAll('input[name="wiz-cal"]:checked')).map((i) => i.value);
        w.metodosFechas = checked.length > 0 ? checked : ['cuaderno'];
        w.step = 3;
        renderEmpWizardModal(emp, caps);
      });
    } else {
      body.innerHTML = `
        ${stepperHtml}
        <h3>Tarifas Base y Reglas</h3>
        <div class="form-grid-2">
          <div class="field"><label for="wiz-tarifa-base">Tarifa Hospedaje (CLP)</label><input type="number" id="wiz-tarifa-base" value="${w.tarifaBaja}" min="1000"></div>
          <div class="field"><label for="wiz-tarifa-dia">Tarifa Experiencia (CLP)</label><input type="number" id="wiz-tarifa-dia" value="${w.tarifaDiaPersona}" min="0"></div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <strong>Reglas (${w.reglasPrecio.length})</strong>
          <button type="button" class="btn btn-outline btn-sm" id="wiz-btn-add-rule">+ Agregar regla</button>
        </div>
        ${w.showRuleBuilder ? renderRuleBuilderFormHtml('wiz', w.bloquesHorarios) : ''}
        <div style="display:flex; gap:10px; margin-top:14px;">
          <button type="button" class="btn btn-outline" id="wiz-back-2">Volver</button>
          <button type="button" class="btn btn-forest" style="flex:1;" id="wiz-save">Guardar</button>
        </div>
      `;
      document.getElementById('wiz-btn-add-rule').addEventListener('click', () => {
        w.showRuleBuilder = !w.showRuleBuilder;
        renderEmpWizardModal(emp, caps);
      });
      if (w.showRuleBuilder) {
        bindRuleBuilderEvents(
          body,
          'wiz',
          (r) => { w.reglasPrecio.push(r); w.showRuleBuilder = false; renderEmpWizardModal(emp, caps); },
          () => { w.showRuleBuilder = false; renderEmpWizardModal(emp, caps); }
        );
      }
      document.getElementById('wiz-back-2').addEventListener('click', () => { w.step = 2; renderEmpWizardModal(emp, caps); });
      document.getElementById('wiz-save').addEventListener('click', async () => {
        await Store.saveOnboarding(emp.id, {
          servicios: w.servicios,
          metodosFechas: w.metodosFechas,
          tarifaBaja: Number(document.getElementById('wiz-tarifa-base').value),
          tarifaDiaPersona: Number(document.getElementById('wiz-tarifa-dia').value),
          reglasPrecio: w.reglasPrecio
        });
        closeModal('modal-emp-wizard');
        showToast('Configuración guardada.');
        await renderEmprendedorPanel();
      });
    }
  }

  // Cambios de fecha y devoluciones que esperan una acción del emprendedor.
  function reservasPorResolver(reservas) {
    return {
      reprogramaciones: reservas.filter((r) => ['Pendiente', 'Reservado'].includes(r.estado) && r.reprogramacion && r.reprogramacion.estado === 'solicitada'),
      reembolsos: reservas.filter((r) => r.estado === 'Cancelada' && r.refund && r.refund.estado === 'pendiente')
    };
  }

  // Fecha límite para transferir una devolución (días hábiles, sin contar feriados).
  function limiteReembolso(solicitadaEn) {
    const d = new Date(solicitadaEn);
    let faltan = Store.REFUND_SLAS.reembolsoDiasHabiles;
    while (faltan > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) faltan -= 1;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function classifyEmpReservas(reservas) {
    const todayIso = isoOffset(0);
    const pendientes = [];
    const enCurso = [];
    const proximas = [];
    const historial = [];
    const rechazadas = [];

    reservas.forEach((r) => {
      if (r.estado === 'Pendiente') {
        pendientes.push(r);
      } else if (r.estado === 'Reservado') {
        if (r.fechaInicio <= todayIso && r.fechaFin >= todayIso) enCurso.push(r);
        else if (r.fechaInicio > todayIso) proximas.push(r);
        else historial.push(r);
      } else if (r.estado === 'Completada') {
        historial.push(r);
      } else if (r.estado === 'Cancelada') {
        historial.push(r);
      } else if (r.estado === 'Rechazada') {
        rechazadas.push(r);
      }
    });
    return { todayIso, pendientes, enCurso, proximas, historial, rechazadas };
  }

  function openEmpQuickManualModal(emp, ficha, prefillDate = null, prefillSlot = null, prefillUnitId = null) {
    const titleEl = document.getElementById('emp-quick-modal-title');
    const bodyEl = document.getElementById('emp-quick-modal-body');
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    const targetUnitId = prefillUnitId || (appState.calUnitId && appState.calUnitId !== 'all' ? appState.calUnitId : (units[0] ? units[0].id : null));
    const targetUnit = units.find((u) => u.id === targetUnitId) || null;
    const rawSlots = targetUnit
      ? (Array.isArray(targetUnit.bloquesHorarios) && targetUnit.bloquesHorarios.length > 0 ? targetUnit.bloquesHorarios : ['Día completo'])
      : (Array.isArray(ficha.bloquesHorarios) && ficha.bloquesHorarios.length > 0 ? ficha.bloquesHorarios : ['Día completo']);
    const hasCustomSlots = rawSlots.some((s) => s !== 'Día completo');
    const calendarSlots = hasCustomSlots ? rawSlots.filter((s) => s !== 'Día completo') : ['Día completo'];
    const defaultSlot = calendarSlots.includes(prefillSlot || appState.calSlot) ? prefillSlot || appState.calSlot : calendarSlots[0];
    const cantidadFieldHtml = (u) => {
      if (!u) return '';
      const total = Store.cuposDe(u, null);
      if (total <= 1) return '<input type="hidden" id="quick-manual-qty" value="1">';
      return `<div class="field"><label for="quick-manual-qty">${u.porPersona ? 'Número de personas' : 'Cantidad de unidades'} *</label><input type="number" id="quick-manual-qty" min="1" step="1" required value="1"></div>`;
    };
    const defaultDate = prefillDate || appState.calSelectedDate || isoOffset(2);

    titleEl.textContent = '+ Reserva teléfono / WhatsApp';
    const buildSlotFieldHtml = (unitObj, selSlot) => {
      const slotsRaw = unitObj
        ? (Array.isArray(unitObj.bloquesHorarios) && unitObj.bloquesHorarios.length > 0 ? unitObj.bloquesHorarios : ['Día completo'])
        : (Array.isArray(ficha.bloquesHorarios) && ficha.bloquesHorarios.length > 0 ? ficha.bloquesHorarios : ['Día completo']);
      const hasCustom = slotsRaw.some((s) => s !== 'Día completo');
      if (!hasCustom) return '';
      const opts = slotsRaw.filter((s) => s !== 'Día completo');
      const active = opts.includes(selSlot) ? selSlot : opts[0];
      return `<div class="field"><label for="quick-manual-slot">Bloque horario</label><select id="quick-manual-slot">${opts.map((sl) => `<option value="${escapeHtml(sl)}" ${active === sl ? 'selected' : ''}>${escapeHtml(sl)}</option>`).join('')}</select></div>`;
    };

    bodyEl.innerHTML = `
      <form id="form-emp-quick-manual">
        ${
          units.length > 0
            ? `<div class="field"><label for="quick-manual-unit">Unidad / servicio</label><select id="quick-manual-unit">${units.map((u) => `<option value="${escapeHtml(u.id)}" ${u.id === targetUnitId ? 'selected' : ''}>${escapeHtml(u.nombre)} (${u.tipo === 'experiencia' ? 'Turnos' : `Cupos: ${u.stock || 1}`})</option>`).join('')}</select></div>`
            : ''
        }
        <div class="field"><label for="quick-manual-date">Fecha</label><input type="date" id="quick-manual-date" required min="${isoOffset(0)}" value="${escapeHtml(defaultDate)}"></div>
        <div id="quick-manual-slot-wrap">${buildSlotFieldHtml(targetUnit, defaultSlot)}</div>
        <div id="quick-manual-qty-wrap">${cantidadFieldHtml(targetUnit)}</div>
        <div class="field"><label for="quick-manual-note">Nombre o nota *</label><input type="text" id="quick-manual-note" required placeholder="Ej: Familia Muñoz"></div>
        <button type="submit" class="btn btn-primary btn-block">Anotar reserva</button>
      </form>
    `;
    openModal('modal-emp-quick-action');
    const unitSelectEl = document.getElementById('quick-manual-unit');
    if (unitSelectEl) {
      unitSelectEl.addEventListener('change', () => {
        const nextU = units.find((u) => u.id === unitSelectEl.value) || null;
        const wrap = document.getElementById('quick-manual-slot-wrap');
        if (wrap) wrap.innerHTML = buildSlotFieldHtml(nextU, null);
        document.getElementById('quick-manual-qty-wrap').innerHTML = cantidadFieldHtml(nextU);
      });
    }
    document.getElementById('form-emp-quick-manual').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const slotEl = document.getElementById('quick-manual-slot');
        const unitEl = document.getElementById('quick-manual-unit');
        await Store.registerManualBooking(
          ficha.id,
          document.getElementById('quick-manual-date').value,
          document.getElementById('quick-manual-note').value,
          slotEl ? slotEl.value : 'Día completo',
          unitEl ? unitEl.value : targetUnitId,
          (document.getElementById('quick-manual-qty') || {}).value || 1
        );
        closeModal('modal-emp-quick-action');
        showToast('Reserva anotada.');
        await renderEmprendedorPanel();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  function openEmpBlockQtyModal(ficha, fecha, unitId, libres) {
    const unit = (ficha.unidades || []).find((u) => u.id === unitId);
    if (!unit) return;
    document.getElementById('emp-quick-modal-title').textContent = `Bloquear ${unit.nombre}`;
    document.getElementById('emp-quick-modal-body').innerHTML = `
      <form id="form-emp-block-qty">
        <p class="field-hint" style="margin-top:0;">${escapeHtml(formatCalDateHuman(fecha))} · ${libres} de ${Store.cuposDe(unit, null)} disponibles. Las que no bloquees siguen a la venta.</p>
        <div class="field"><label for="block-qty">¿Cuántas quieres bloquear? *</label><select id="block-qty">${Array.from({ length: libres }, (_, i) => `<option value="${i + 1}">${i + 1}${i + 1 === libres ? (libres === 1 ? ' (la última)' : ' (todas)') : ''}</option>`).join('')}</select></div>
        <div class="field"><label for="block-qty-note">Motivo o nombre (opcional)</label><input type="text" id="block-qty-note" placeholder="Ej: Familia Muñoz, reservó por teléfono"></div>
        <button type="submit" class="btn btn-danger btn-block">Bloquear</button>
      </form>
    `;
    openModal('modal-emp-quick-action');
    document.getElementById('form-emp-block-qty').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const cantidad = document.getElementById('block-qty').value;
        await Store.registerManualBooking(ficha.id, fecha, document.getElementById('block-qty-note').value, null, unitId, cantidad, 'bloqueo');
        closeModal('modal-emp-quick-action');
        showToast(`Bloqueaste ${cantidad} de ${libres} disponibles.`);
        await renderEmprendedorPanel();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  function openEmpQuickBlockDayModal(_emp, ficha) {
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    const activeUnitId = appState.calUnitId && appState.calUnitId !== 'all' ? appState.calUnitId : '';
    document.getElementById('emp-quick-modal-title').textContent = 'Cerrar día completo';
    document.getElementById('emp-quick-modal-body').innerHTML = `
      <form id="form-emp-quick-block-day">
        ${
          units.length > 0
            ? `<div class="field"><label for="quick-block-unit">Aplicar a</label><select id="quick-block-unit"><option value="">Todo el recinto</option>${units.map((u) => `<option value="${escapeHtml(u.id)}" ${u.id === activeUnitId ? 'selected' : ''}>Solo ${escapeHtml(u.nombre)}</option>`).join('')}</select></div>`
            : ''
        }
        <div class="field"><label for="quick-block-date">Fecha</label><input type="date" id="quick-block-date" required min="${isoOffset(0)}" value="${escapeHtml(appState.calSelectedDate || isoOffset(0))}"></div>
        <div class="field"><label for="quick-block-note">Motivo (opcional)</label><input type="text" id="quick-block-note" placeholder="Ej: Mantención o evento privado"></div>
        <button type="submit" class="btn btn-danger btn-block">Cerrar día completo</button>
      </form>
    `;
    openModal('modal-emp-quick-action');
    document.getElementById('form-emp-quick-block-day').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const unitEl = document.getElementById('quick-block-unit');
        await Store.blockFullDay(
          ficha.id,
          document.getElementById('quick-block-date').value,
          document.getElementById('quick-block-note').value || 'Cerrado por emprendedor',
          unitEl && unitEl.value ? unitEl.value : null
        );
        closeModal('modal-emp-quick-action');
        showToast('Día completo cerrado.');
        await renderEmprendedorPanel();
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }

  // --- Integración Google Calendar (backend opcional) ---
  let _gcalReadyPromise = null;
  function gcalReady() {
    if (!global.BioTourGoogleCalendar) return Promise.resolve(false);
    if (!_gcalReadyPromise) _gcalReadyPromise = global.BioTourGoogleCalendar.isAvailable();
    return _gcalReadyPromise;
  }

  // Deja el Google Calendar del emprendedor igual a la reserva: crea o mueve el evento si está
  // confirmada, lo quita si se canceló, y actualiza el feed iCal. No bloquea el flujo.
  async function sincronizarConGoogle(reserva, { avisar = false } = {}) {
    const G = global.BioTourGoogleCalendar;
    const empId = reserva.emprendedorId;
    try {
      if (!G || !(await gcalReady())) return;
      const st = await G.getStatus(empId);
      if (!st || !st.connected) return;
      if (reserva.estado === 'Reservado' || reserva.estado === 'Completada') {
        await G.pushEvent(empId, G.reservaToEvent(reserva), reserva.id);
      } else {
        await G.deleteEvent(empId, reserva.id);
      }
      await publicarIcal(empId, reserva.fichaId);
      if (avisar) showToast('Google Calendar actualizado.');
    } catch (err) {
      if (avisar) showToast('El cambio se guardó, pero no se pudo actualizar Google Calendar: ' + err.message, true);
    }
  }

  async function publicarIcal(empId, fichaId) {
    const G = global.BioTourGoogleCalendar;
    const reservas = await Store.getReservas({ emprendedorId: empId });
    await G.publishIcal(empId, G.buildIcalEvents(reservas, await Store.getDisponibilidadIcal(fichaId)));
  }

  // Muestra el resultado del consentimiento OAuth al volver desde Google.
  function handleGcalReturn() {
    try {
      const params = new URLSearchParams(window.location.search);
      const status = params.get('gcal');
      if (!status) return;
      const messages = {
        connected: ['Google Calendar conectado correctamente.', false],
        denied: ['Conexión cancelada: no se otorgaron permisos.', true],
        error: ['No se pudo completar la conexión con Google.', true],
        token_error: ['Google rechazó el intercambio de credenciales.', true]
      };
      const [msg, isErr] = messages[status] || ['', false];
      if (msg) showToast(msg, isErr);
      appState.empTab = 'configuracion';
      // Limpia la query para que no se repita al recargar.
      params.delete('gcal');
      const clean = window.location.pathname + (params.toString() ? `?${params}` : '') + '#panel';
      window.history.replaceState({}, '', clean);
    } catch (_) { /* no bloquea el arranque */ }
  }

  async function renderEmprendedorPanel() {
    const state = await Store.getState();
    const emps = state.emprendedores;
    const selector = document.getElementById('emp-selector');
    selector.innerHTML = emps
      .map((e) => {
        const c = Store.getEntrepreneurCapabilities(state, e.id);
        return `<option value="${escapeHtml(e.id)}" ${e.id === appState.empId ? 'selected' : ''}>${escapeHtml(e.nombreComercial)} (${escapeHtml(c.plan.nombre)})</option>`;
      })
      .join('');

    const emp = emps.find((e) => e.id === (appState.currentUser && appState.currentUser.rol === 'emprendedor' && appState.currentUser.emprendedorId ? appState.currentUser.emprendedorId : appState.empId)) || emps[0];
    appState.empId = emp.id;
    const caps = Store.getEntrepreneurCapabilities(state, emp.id);
    const opMode = global.BioTourFormalizacion ? global.BioTourFormalizacion.getOperatingMode(emp) : { canUseBookings: true };

    const selWrap = document.getElementById('emp-selector-wrap');
    const nameBadge = document.getElementById('emp-active-name-badge');
    const isAdminViewing = appState.currentUser && appState.currentUser.rol === 'admin';
    if (selWrap) selWrap.style.display = isAdminViewing ? 'block' : 'none';
    if (nameBadge) {
      nameBadge.textContent = `${emp.nombreComercial} · ${caps.plan.codigo}${opMode.canUseBookings ? '' : ' · Vitrina'}`;
      nameBadge.style.display = isAdminViewing ? 'none' : 'inline-flex';
    }

    const fichas = await Store.getFichas({ includePaused: true });
    const ficha = fichas.find((f) => f.emprendedorId === emp.id) || fichas[0];
    const reservasEmp = await Store.getReservas({ emprendedorId: emp.id });

    const porResolver = reservasPorResolver(reservasEmp);
    const pendingResCount = new Set([
      ...reservasEmp.filter((r) => r.estado === 'Pendiente'), ...porResolver.reprogramaciones, ...porResolver.reembolsos
    ]).size;
    const resBadge = document.getElementById('badge-emp-res');
    if (resBadge) {
      resBadge.textContent = String(pendingResCount);
      resBadge.style.display = opMode.canUseBookings && pendingResCount > 0 ? 'inline-flex' : 'none';
    }

    const resTabBtn = document.querySelector('[data-emp-tab="reservas"]');
    if (resTabBtn) resTabBtn.style.display = opMode.canUseBookings ? '' : 'none';
    if (!opMode.canUseBookings && appState.empTab === 'reservas') appState.empTab = 'calendario';

    // Contador de reseñas publicadas sin respuesta del emprendedor
    const revBadge = document.getElementById('badge-emp-rev');
    if (revBadge && ficha) {
      const publicas = await Store.getReviews({ fichaId: ficha.id, onlyPublic: true });
      const sinResponder = publicas.filter((rv) => !(rv.respuestaEmprendedor && rv.respuestaEmprendedor.texto)).length;
      revBadge.textContent = String(sinResponder);
      revBadge.style.display = sinResponder > 0 ? 'inline-flex' : 'none';
    }
    // Aviso en "Mi Plan" cuando la suscripción requiere acción (por vencer, en gracia, suspendida…)
    const planBadge = document.getElementById('badge-emp-plan');
    if (planBadge) {
      const subEmp = (await Store.getSubscriptions()).find((s) => s.emprendedorId === emp.id);
      const est = subEmp ? subEmp.estadoCalculado : caps.estadoSub;
      planBadge.style.display = ['Por vencer', 'En gracia', 'Vencida', 'Suspendida por pago', 'Rechazada'].includes(est) ? 'inline-flex' : 'none';
    }

    if (appState.empTab === 'cupones') appState.empTab = 'marketing';
    document.querySelectorAll('[data-emp-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-emp-tab') === appState.empTab);
    });

    const container = document.getElementById('emp-tab-content');
    if (appState.empTab === 'calendario') {
      await renderEmpCalendarTab(container, emp, ficha, reservasEmp);
    } else if (appState.empTab === 'reservas') {
      await renderEmpReservasTab(container, emp, ficha);
    } else if (appState.empTab === 'oferta') {
      await renderEmpOfertaTab(container, emp, ficha, caps);
    } else if (appState.empTab === 'ficha') {
      await renderEmpFichaMediaTab(container, emp, ficha, caps);
    } else if (appState.empTab === 'resenas') {
      await renderEmpResenasTab(container, emp, ficha, caps);
    } else if (appState.empTab === 'marketing') {
      container.innerHTML = `<div id="emp-sub-section"></div><div id="emp-cartola-section"></div><div id="emp-cup-section"></div>`;
      await renderEmpSuscripcionTab(document.getElementById('emp-sub-section'), emp, caps, 'marketing');
      await renderEmpCartola(document.getElementById('emp-cartola-section'), emp);
      await renderEmpCuponesTab(document.getElementById('emp-cup-section'), emp, ficha, caps);
    } else if (appState.empTab === 'suscripcion') {
      await renderEmpSuscripcionTab(container, emp, caps, 'plan');
    } else if (appState.empTab === 'configuracion') {
      await renderEmpConfiguracionTab(container, emp, ficha, caps);
    }
  }

  function formatCalDateHuman(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T12:00:00');
    if (isNaN(d.getTime())) return isoDate;
    const base = d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'short' });
    const cap = base.charAt(0).toUpperCase() + base.slice(1);
    if (isoDate === isoOffset(0)) return `Hoy · ${cap}`;
    if (isoDate === isoOffset(1)) return `Mañana · ${cap}`;
    return cap;
  }

  function getReservationsForDate(reservasEmp, isoDate) {
    return (reservasEmp || [])
      .filter((r) => {
        if (!r || r.estado === 'Rechazada') return false;
        if (r.modalidad === 'evento_dia') return r.fechaInicio === isoDate;
        const start = r.fechaInicio || '';
        const end = r.fechaFin || start;
        if (!start) return false;
        return (start <= isoDate && isoDate < end) || start === isoDate || end === isoDate;
      })
      .map((r) => {
        let stayRole = r.bloqueHorario || 'Experiencia';
        if (r.modalidad === 'alojamiento') {
          if (r.fechaFin === isoDate && r.fechaInicio < isoDate) stayRole = 'Check-out hoy';
          else if (r.fechaInicio === isoDate) stayRole = `Check-in (${r.noches || 1} noche(s))`;
          else stayRole = 'En estadía';
        }
        return { ...r, stayRole };
      });
  }

  const UNIT_CAL_COLORS = ['#3a6332', '#c25934', '#2b7da3', '#c97a16', '#5e4b8b', '#2d6a4f'];

  function getUnitCalColor(index) {
    return UNIT_CAL_COLORS[index % UNIT_CAL_COLORS.length];
  }

  function filterReservasForUnit(reservas, unit) {
    if (!unit) return reservas;
    return reservas.filter((r) => {
      if (Array.isArray(r.items) && r.items.length > 0) {
        return r.items.some((it) => (it.unidadId || it.unitId) === unit.id || it.nombre === unit.nombre);
      }
      if (r.unidadId) return r.unidadId === unit.id;
      if (unit.tipo === 'experiencia') return r.modalidad === 'evento_dia';
      return r.modalidad === 'alojamiento';
    });
  }

  function getUnitReservedQtyForDate(unitReservas, unit) {
    if (!unit) return unitReservas.length;
    return unitReservas.reduce((acc, r) => {
      if (Array.isArray(r.items) && r.items.length > 0) {
        const match = r.items.find((it) => (it.unidadId || it.unitId) === unit.id || it.nombre === unit.nombre);
        return acc + Math.max(1, Number((match && match.cantidad) || 1));
      }
      return acc + 1;
    }, 0);
  }

  function parseSlotToInputs(slotLabel) {
    const clean = String(slotLabel || '').trim();
    const match = clean.match(/^(.*?)\s*\((\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})\)$/);
    if (match) return { nombre: match[1].trim() || 'Turno', inicio: match[2], fin: match[3] };
    const timeOnly = clean.match(/^(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})$/);
    if (timeOnly) return { nombre: 'Turno', inicio: timeOnly[1], fin: timeOnly[2] };
    return { nombre: clean || 'Turno', inicio: '10:00', fin: '13:00' };
  }

  // Reservas anotadas y cupos de la ficha que se está viendo en el calendario del emprendedor.
  let calAnotaciones = [];
  let calCupos = () => 0;
  // Las empresas con reservas en línea no anotan a mano: solo los negocios en modo Vitrina.
  let calPuedeAnotar = false;

  function renderAnotacionesHtml(lista) {
    return lista
      .map((a) => a.tipo === 'bloqueo'
        ? `<div class="day-slot-simple"><div><span class="badge badge-rechazado">Bloqueadas · ${a.cantidad}</span><span class="day-slot-note">${escapeHtml(a.nota)}</span></div><button type="button" class="btn btn-outline btn-xs" data-anot-del="${escapeHtml(a.id)}">Liberar</button></div>`
        : `<div class="day-slot-simple"><div><span class="badge badge-comuna">Tel/WA · ${a.cantidad}</span><span class="day-slot-note">${escapeHtml(a.nota)}</span></div><button type="button" class="btn btn-outline btn-xs" data-anot-del="${escapeHtml(a.id)}" aria-label="Quitar anotación de ${escapeHtml(a.nota)}">Quitar</button></div>`)
      .join('');
  }

  function getDaySnapshot(isoDate, ficha, disp, reservasEmp, activeUnit = null) {
    const rawSlots = activeUnit
      ? (Array.isArray(activeUnit.bloquesHorarios) && activeUnit.bloquesHorarios.length > 0 ? activeUnit.bloquesHorarios : ['Día completo'])
      : (Array.isArray(ficha.bloquesHorarios) && ficha.bloquesHorarios.length > 0 ? ficha.bloquesHorarios : ['Día completo']);
    const customSlots = rawSlots.filter((s) => s !== 'Día completo');
    const unitIdKey = activeUnit ? activeUnit.id : null;
    const allReservas = filterReservasForUnit(getReservationsForDate(reservasEmp, isoDate), activeUnit);
    const vigentes = allReservas.filter((r) => r.estado === 'Pendiente' || r.estado === 'Reservado');
    // El día de salida la unidad ya queda libre para otro ingreso: se muestra, pero no ocupa.
    const esSalida = (r) => r.modalidad === 'alojamiento' && r.fechaFin === isoDate && r.fechaInicio < isoDate;
    const salidas = vigentes.filter(esSalida);
    const activeReservas = vigentes.filter((r) => !esSalida(r));
    const pendingReservas = activeReservas.filter((r) => r.estado === 'Pendiente');
    const baseKey = Store.makeAvailabilityKey(isoDate, null, unitIdKey);
    // Un cierre de todo el emprendimiento también cierra cada unidad (igual que para el viajero).
    const esManual = (key) => Boolean(disp[key] && disp[key].estado === 'manual');
    const cierreGeneral = Boolean(unitIdKey) && !esManual(baseKey) && esManual(isoDate);
    const wholeDayDisp = cierreGeneral ? disp[isoDate] : disp[baseKey] || null;
    const isWholeDayManual = Boolean(wholeDayDisp && wholeDayDisp.estado === 'manual');
    const fullDayReservas = activeReservas.filter(
      (r) => (activeUnit ? activeUnit.tipo !== 'experiencia' : r.modalidad === 'alojamiento') || !r.bloqueHorario || r.bloqueHorario === 'Día completo'
    );
    const stockTotal = activeUnit ? Math.max(1, Number(activeUnit.stock) || 1) : 1;
    const stockUsado = activeUnit && activeUnit.tipo !== 'experiencia' ? getUnitReservedQtyForDate(fullDayReservas, activeUnit) : fullDayReservas.length;
    const anotaciones = activeUnit ? calAnotaciones.filter((a) => a.unidadId === activeUnit.id && a.fecha === isoDate) : [];
    const anotDia = anotaciones.filter((a) => !a.bloqueHorario);
    const stockLibre = Math.max(0, stockTotal - stockUsado - anotDia.reduce((n, a) => n + a.cantidad, 0));

    const slotStates = customSlots.map((slot) => {
      const key = Store.makeAvailabilityKey(isoDate, slot, unitIdKey);
      const claveGeneral = Store.makeAvailabilityKey(isoDate, slot, null);
      const general = Boolean(unitIdKey) && !disp[key] && esManual(claveGeneral);
      const entry = disp[key] || (general ? disp[claveGeneral] : null);
      const slotReservas = activeReservas.filter((r) => {
        if (Array.isArray(r.items) && r.items.length > 0 && activeUnit) {
          return r.items.some((it) => (it.unitId === activeUnit.id || it.nombre === activeUnit.nombre) && it.bloqueHorario === slot);
        }
        return r.bloqueHorario === slot;
      });
      let status = 'libre';
      if (slotReservas.some((r) => r.estado === 'Pendiente')) status = 'pendiente';
      else if (slotReservas.some((r) => r.estado === 'Reservado')) status = 'ocupado';
      else if (entry && entry.estado === 'pendiente') status = 'pendiente';
      else if (entry && entry.estado === 'ocupado') status = 'ocupado';
      else if ((entry && entry.estado === 'manual') || isWholeDayManual) status = 'manual';
      const anot = anotaciones.filter((a) => a.bloqueHorario === slot);
      const quedan = activeUnit ? calCupos(activeUnit, isoDate, slot) : 0;
      if (status === 'libre' && anot.length > 0 && quedan === 0) status = 'manual';
      return { slot, status, general, dispEntry: entry, blockedByWholeDay: !entry && isWholeDayManual, reservas: slotReservas, anot, quedan };
    });

    const manualCount = (isWholeDayManual ? 1 : 0) + slotStates.filter((s) => s.dispEntry && s.dispEntry.estado === 'manual').length;
    const freeSlotsCount = slotStates.filter((s) => s.status === 'libre').length;

    return {
      isoDate,
      unit: activeUnit,
      customSlots,
      activeReservas,
      salidas,
      pendingReservas,
      fullDayReservas,
      wholeDayDisp,
      isWholeDayManual,
      cierreGeneral,
      anotDia,
      anotCount: anotaciones.length,
      bloqCount: anotaciones.filter((a) => a.tipo === 'bloqueo').length,
      slotStates,
      manualCount,
      freeSlotsCount,
      stockTotal,
      stockUsado,
      stockLibre
    };
  }

  function renderAgendaBookingMiniRow(r) {
    const isPend = r.estado === 'Pendiente';
    const totalRes = r.totalTransferir || 0;
    return `
      <div class="day-booking-item ${isPend ? 'is-pending' : 'is-confirmed'}">
        <div class="day-booking-info">
          <div class="day-booking-top">
            <strong>${escapeHtml(r.clienteNombre)}</strong>
            <span class="badge badge-comuna">${escapeHtml(r.codigo)}</span>
            <span class="badge ${isPend ? 'badge-pendiente' : 'badge-aprobado'}">${isPend ? 'Pendiente de pago' : 'Confirmada'}</span>
          </div>
          <div class="day-booking-meta">
            <span>${escapeHtml(r.stayRole)}</span>
            <span>· <strong>Total pagado (100%): ${formatCLP(totalRes)}</strong></span>
          </div>
        </div>
        <div class="day-booking-actions">
          ${r.voucher1 ? `<button type="button" class="btn btn-outline btn-xs" data-cal-view-v1="${escapeHtml(r.id)}">Comprobante</button>` : ''}
          ${
            isPend
              ? `<button type="button" class="btn btn-primary btn-xs" data-cal-approve="${escapeHtml(r.id)}" data-cal-amount="${totalRes}">✓ Aprobar</button>
                 <button type="button" class="btn btn-danger btn-xs" data-cal-reject="${escapeHtml(r.id)}" data-cal-name="${escapeHtml(r.clienteNombre || '')}" data-cal-code="${escapeHtml(r.codigo || '')}">Rechazar</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderUnitAgendaRowsHtml(snap, ficha, unit = null) {
    const hasCustomSlots = snap.customSlots.length > 0;
    const isExp = unit ? unit.tipo === 'experiencia' : !(Array.isArray(ficha.modalidades) && ficha.modalidades.includes('alojamiento'));
    const showFullDayBand = !isExp || !hasCustomSlots || snap.fullDayReservas.length > 0 || snap.isWholeDayManual;
    const unitAttr = unit ? `data-slot-unit-id="${escapeHtml(unit.id)}"` : '';
    const rows = [];
    const reabrirBtn = snap.cierreGeneral
      ? `<button type="button" class="btn btn-outline btn-xs" data-day-reopen="${escapeHtml(snap.isoDate)}">Reabrir todo el emprendimiento</button>`
      : `<button type="button" class="btn btn-outline btn-xs" data-day-reopen="${escapeHtml(snap.isoDate)}" ${unitAttr}>Reabrir día</button>`;

    // Con varias unidades iguales, "Bloquear" pregunta cuántas cerrar.
    const bloquearBtn = unit && !isExp && snap.stockTotal > 1
      ? `<button type="button" class="btn btn-outline btn-xs" data-block-qty-date="${escapeHtml(snap.isoDate)}" data-block-qty-max="${snap.stockLibre}" ${unitAttr}>Bloquear</button>`
      : '';

    if (showFullDayBand) {
      let bodyHtml = '';
      let bandCls = 'libre';
      const stockInfo = !isExp && snap.stockTotal > 1 ? ` · <strong>${snap.stockLibre}/${snap.stockTotal} disp.</strong>` : '';
      if (snap.fullDayReservas.length > 0) {
        bandCls = snap.fullDayReservas.some((r) => r.estado === 'Pendiente') ? 'pendiente' : (snap.stockLibre > 0 ? 'parcial' : 'ocupado');
        bodyHtml = `<div class="day-booking-stack">${snap.fullDayReservas.map(renderAgendaBookingMiniRow).join('')}</div>${
          snap.stockLibre > 0 && !isExp
            ? `<div class="day-slot-simple" style="margin-top:6px;"><span class="day-slot-free-text">Aún quedan ${snap.stockLibre} de ${snap.stockTotal} disponibles</span><div class="day-slot-mini-actions">${bloquearBtn}${calPuedeAnotar ? `<button type="button" class="btn btn-outline btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="Día completo" ${unitAttr}>+ Tel/WA</button>` : ''}</div></div>`
            : ''
        }`;
      } else if (snap.isWholeDayManual) {
        bandCls = 'manual';
        bodyHtml = `<div class="day-slot-simple"><div><span class="badge badge-rechazado">Cerrado manual</span><span class="day-slot-note">${escapeHtml(snap.wholeDayDisp.nota || '')}</span></div>${reabrirBtn}</div>`;
      } else {
        bodyHtml = `<div class="day-slot-simple"><span class="day-slot-free-text">Disponible${stockInfo}</span><div class="day-slot-mini-actions">${bloquearBtn || `<button type="button" class="btn btn-outline btn-xs" data-slot-toggle-date="${escapeHtml(snap.isoDate)}" data-slot-toggle-name="Día completo" ${unitAttr}>Bloquear</button>`}${calPuedeAnotar ? `<button type="button" class="btn btn-outline btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="Día completo" ${unitAttr}>+ Tel/WA</button>` : ''}</div></div>`;
      }
      if (snap.anotDia.length > 0 && !snap.isWholeDayManual) {
        if (snap.fullDayReservas.length === 0) {
          bandCls = snap.stockLibre > 0 ? 'parcial' : 'manual';
          bodyHtml = snap.stockLibre > 0
            ? `<div class="day-slot-simple"><span class="day-slot-free-text">Quedan ${snap.stockLibre} de ${snap.stockTotal}</span><div class="day-slot-mini-actions">${bloquearBtn}${calPuedeAnotar ? `<button type="button" class="btn btn-outline btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="Día completo" ${unitAttr}>+ Tel/WA</button>` : ''}</div></div>`
            : '';
        }
        bodyHtml = renderAnotacionesHtml(snap.anotDia) + bodyHtml;
      }
      bodyHtml = snap.salidas.map((r) => `<div class="day-slot-note">Sale este día: <strong>${escapeHtml(r.clienteNombre)}</strong> (${escapeHtml(r.codigo)})</div>`).join('') + bodyHtml;
      rows.push(`<div class="day-slot-row status-${bandCls}"><div class="day-slot-time"><strong>${isExp ? 'Día completo' : 'Hospedaje / Por noche'}</strong></div><div class="day-slot-content">${bodyHtml}</div></div>`);
    }

    snap.slotStates.forEach((st) => {
      let bodyHtml = '';
      if (st.reservas.length > 0) {
        bodyHtml = `<div class="day-booking-stack">${st.reservas.map(renderAgendaBookingMiniRow).join('')}</div>`;
      } else if (st.status === 'manual') {
        bodyHtml = `<div class="day-slot-simple"><div><span class="badge badge-rechazado">Bloqueado</span><span class="day-slot-note">${escapeHtml((st.dispEntry && st.dispEntry.nota) || '')}</span></div>${
          st.blockedByWholeDay
            ? reabrirBtn
            : `<button type="button" class="btn btn-outline btn-xs" data-slot-toggle-date="${escapeHtml(snap.isoDate)}" data-slot-toggle-name="${escapeHtml(st.slot)}" ${st.general ? '' : unitAttr}>Liberar</button>`
        }</div>`;
      } else {
        bodyHtml = `<div class="day-slot-simple"><span class="day-slot-free-text">Turno disponible</span><div class="day-slot-mini-actions"><button type="button" class="btn btn-outline btn-xs" data-slot-toggle-date="${escapeHtml(snap.isoDate)}" data-slot-toggle-name="${escapeHtml(st.slot)}" ${unitAttr}>Bloquear</button>${calPuedeAnotar ? `<button type="button" class="btn btn-outline btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="${escapeHtml(st.slot)}" ${unitAttr}>+ Tel/WA</button>` : ''}</div></div>`;
      }
      if (unit && !(st.dispEntry && st.dispEntry.estado === 'manual') && !st.blockedByWholeDay && (st.anot.length > 0 || st.reservas.length > 0)) {
        const libre = st.quedan > 0
          ? `<div class="day-slot-simple"><span class="day-slot-free-text">Quedan ${st.quedan} de ${Store.cuposDe(unit, st.slot)} cupos</span><div class="day-slot-mini-actions">${st.reservas.length === 0 ? `<button type="button" class="btn btn-outline btn-xs" data-slot-toggle-date="${escapeHtml(snap.isoDate)}" data-slot-toggle-name="${escapeHtml(st.slot)}" ${unitAttr}>Bloquear</button>` : ''}${calPuedeAnotar ? `<button type="button" class="btn btn-outline btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="${escapeHtml(st.slot)}" ${unitAttr}>+ Tel/WA</button>` : ''}</div></div>`
          : '<span class="day-slot-free-text">Sin cupos</span>';
        bodyHtml = (st.reservas.length > 0 ? `<div class="day-booking-stack">${st.reservas.map(renderAgendaBookingMiniRow).join('')}</div>` : '') + renderAnotacionesHtml(st.anot) + libre;
      }
      rows.push(`<div class="day-slot-row status-${st.status}"><div class="day-slot-time"><strong>${escapeHtml(st.slot)}</strong></div><div class="day-slot-content">${bodyHtml}</div></div>`);
    });

    return rows.join('');
  }

  function renderDayAgendaPanelHtml(isoDate, ficha, disp, reservasEmp, activeUnit = null) {
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    if (!activeUnit && units.length > 0) {
      const unitBlocks = units
        .map((u, idx) => {
          const uSnap = getDaySnapshot(isoDate, ficha, disp, reservasEmp, u);
          const color = getUnitCalColor(idx);
          const metaBadge = u.tipo === 'experiencia'
            ? `${uSnap.freeSlotsCount}/${Math.max(1, uSnap.customSlots.length)} turnos libres`
            : `${uSnap.stockLibre}/${uSnap.stockTotal} disp.`;
          return `
            <div class="gcal-unit-agenda-group">
              <div class="gcal-unit-agenda-head">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="gcal-unit-dot" style="background:${color};"></span>
                  <strong>${escapeHtml(u.nombre)}</strong>
                  <span class="badge badge-comuna">${escapeHtml(metaBadge)}</span>
                </div>
                <button type="button" class="btn btn-outline btn-xs" data-cal-unit="${escapeHtml(u.id)}">Ver calendario solo de esta unidad</button>
              </div>
              <div class="day-slot-list">${renderUnitAgendaRowsHtml(uSnap, ficha, u)}</div>
            </div>
          `;
        })
        .join('');
      const totalRes = getReservationsForDate(reservasEmp, isoDate).filter((r) => (r.estado === 'Pendiente' || r.estado === 'Reservado') && r.stayRole !== 'Check-out hoy').length;
      return `
        <div class="day-agenda-panel" id="emp-day-agenda">
          <div class="day-agenda-head">
            <div>
              <h4 class="day-agenda-title">${escapeHtml(formatCalDateHuman(isoDate))} — Todas las unidades</h4>
              <p class="day-agenda-summary">${totalRes} reserva(s) activa(s) en ${units.length} unidad(es)</p>
            </div>
            <div class="day-agenda-head-actions">
              ${calPuedeAnotar ? `<button type="button" class="btn btn-primary btn-xs" data-slot-manual-date="${escapeHtml(isoDate)}" data-slot-manual-name="Día completo">+ Anotar tel/WA</button>` : ''}
            </div>
          </div>
          ${unitBlocks}
        </div>
      `;
    }

    const snap = getDaySnapshot(isoDate, ficha, disp, reservasEmp, activeUnit);
    const unitAttr = activeUnit ? `data-slot-unit-id="${escapeHtml(activeUnit.id)}"` : '';
    const dayActionBtn = snap.isWholeDayManual
      ? `<button type="button" class="btn btn-outline btn-xs" data-day-reopen="${escapeHtml(snap.isoDate)}" ${snap.cierreGeneral ? '' : unitAttr}>${snap.cierreGeneral ? 'Reabrir todo el emprendimiento' : 'Reabrir día'}</button>`
      : `<button type="button" class="btn btn-outline btn-xs" data-day-close="${escapeHtml(snap.isoDate)}" ${unitAttr}>Cerrar día completo</button>`;

    return `
      <div class="day-agenda-panel" id="emp-day-agenda">
        <div class="day-agenda-head">
          <div>
            <h4 class="day-agenda-title">${escapeHtml(formatCalDateHuman(snap.isoDate))}${activeUnit ? ` — ${escapeHtml(activeUnit.nombre)}` : ''}</h4>
            <p class="day-agenda-summary">${snap.activeReservas.length} reserva(s) · ${snap.manualCount + snap.bloqCount} bloqueo(s)${snap.anotCount > snap.bloqCount ? ` · ${snap.anotCount - snap.bloqCount} anotada(s)` : ''}${activeUnit && activeUnit.tipo !== 'experiencia' ? ` · Stock ${snap.stockLibre}/${snap.stockTotal}` : ''}</p>
          </div>
          <div class="day-agenda-head-actions">
            ${calPuedeAnotar ? `<button type="button" class="btn btn-primary btn-xs" data-slot-manual-date="${escapeHtml(snap.isoDate)}" data-slot-manual-name="${escapeHtml(snap.customSlots.length > 0 ? snap.customSlots[0] : 'Día completo')}" ${unitAttr}>+ Anotar tel/WA</button>` : ''}
            ${dayActionBtn}
          </div>
        </div>
        <div class="day-slot-list">${renderUnitAgendaRowsHtml(snap, ficha, activeUnit)}</div>
      </div>
    `;
  }

  async function renderEmpCalendarTab(container, emp, ficha, reservasEmpArg) {
    const disp = await Store.getDisponibilidad(ficha.id);
    calAnotaciones = await Store.getAnotaciones(ficha.id);
    calCupos = await Store.getCupos(ficha.id);
    calPuedeAnotar = Boolean(global.BioTourFormalizacion) && !global.BioTourFormalizacion.getOperatingMode(emp).canUseBookings;
    const reservasEmp = reservasEmpArg || (await Store.getReservas({ emprendedorId: emp.id }));
    // Si mientras esperábamos el usuario cambió de pestaña o de emprendimiento, no pisar la vista actual
    if (appState.empTab !== 'calendario' || appState.empId !== emp.id) return;
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    if (appState.calUnitId !== 'all' && !units.some((u) => u.id === appState.calUnitId)) {
      appState.calUnitId = 'all';
    }
    const activeUnit = appState.calUnitId === 'all' ? null : units.find((u) => u.id === appState.calUnitId) || null;
    if (!activeUnit) appState.calShowHorariosEditor = false;

    const year = appState.calYear;
    const month = appState.calMonth;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const monthLabel = firstDay.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });
    const todayIso = isoOffset(0);

    const rawSlots = activeUnit
      ? (Array.isArray(activeUnit.bloquesHorarios) && activeUnit.bloquesHorarios.length > 0 ? activeUnit.bloquesHorarios : ['Día completo'])
      : ['Día completo'];
    const customSlotsOnly = rawSlots.filter((s) => s !== 'Día completo');
    const hasCustomSlots = Boolean(activeUnit && customSlotsOnly.length > 0);
    const calendarSlots = hasCustomSlots ? ['Día completo', ...customSlotsOnly] : ['Día completo'];
    if (!calendarSlots.includes(appState.calSlot)) appState.calSlot = 'Día completo';
    const activeSlot = appState.calSlot;
    const viewMode = appState.calViewMode === 'agenda' ? 'agenda' : 'mes';
    if (!appState.calSelectedDate || appState.calSelectedDate < todayIso) appState.calSelectedDate = todayIso;

    const unitSelectorHtml = units.length > 0
      ? units.length <= 5
        ? `<div class="gcal-units-bar" role="tablist" aria-label="Calendarios por unidad">
            <span class="gcal-units-label">Mis calendarios:</span>
            <button type="button" class="gcal-unit-chip ${!activeUnit ? 'active' : ''}" data-cal-unit="all">
              <span class="gcal-unit-dot" style="background:var(--naranjo);"></span>
              <span>Todas (${units.length})</span>
            </button>
            ${units
              .map((u, idx) => {
                const color = getUnitCalColor(idx);
                const meta = u.tipo === 'experiencia'
                  ? `${(u.bloquesHorarios || []).length || 1} turno(s)`
                  : (u.stock > 1 ? `${u.stock} disp.` : 'Por noche');
                return `
                  <button type="button" class="gcal-unit-chip ${activeUnit && activeUnit.id === u.id ? 'active' : ''}" data-cal-unit="${escapeHtml(u.id)}">
                    <span class="gcal-unit-dot" style="background:${color};"></span>
                    <span>${escapeHtml(u.nombre)}</span>
                    <span class="gcal-unit-meta">· ${escapeHtml(meta)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>`
        : `<div class="gcal-units-bar">
            <span class="gcal-units-label">Unidad / calendario:</span>
            <select id="gcal-unit-select" class="gcal-unit-select">
              <option value="all" ${!activeUnit ? 'selected' : ''}>Todas las unidades (${units.length})</option>
              ${units
                .map((u) => {
                  const meta = u.tipo === 'experiencia'
                    ? `Por turnos (${(u.bloquesHorarios || []).length || 1})`
                    : `Hospedaje · Stock: ${u.stock || 1}`;
                  return `<option value="${escapeHtml(u.id)}" ${activeUnit && activeUnit.id === u.id ? 'selected' : ''}>${escapeHtml(u.nombre)} — ${escapeHtml(meta)}</option>`;
                })
                .join('')}
            </select>
          </div>`
      : '';

    let horariosEditorHtml = '';
    if (activeUnit && appState.calShowHorariosEditor) {
      const currentSlots = Array.isArray(activeUnit.bloquesHorarios) ? activeUnit.bloquesHorarios : [];
      const parsedRows = currentSlots.length > 0
        ? currentSlots.map(parseSlotToInputs)
        : [{ nombre: 'Mañana', inicio: '10:00', fin: '13:00' }];
      horariosEditorHtml = `
        <div class="gcal-horarios-card" id="gcal-horarios-editor">
          <div class="gcal-horarios-head">
            <div>
              <strong>Horarios personalizados — ${escapeHtml(activeUnit.nombre)}</strong>
              <div class="field-hint" style="margin:0;">Define cada turno con su hora de inicio, término y cupos, o déjalo por noche/día completo.</div>
            </div>
            <button type="button" class="btn btn-outline btn-xs" id="btn-close-horarios-editor">Cerrar</button>
          </div>
          <div class="gcal-preset-row">
            <button type="button" class="btn btn-outline btn-xs" data-horario-preset="3turnos">Plantilla 3 turnos (Mañana / Tarde / Noche)</button>
            <button type="button" class="btn btn-outline btn-xs" data-horario-preset="2turnos">Plantilla 2 bloques (11:00–15:00 / 17:00–21:00)</button>
            <button type="button" class="btn btn-outline btn-xs" data-horario-preset="noche">Por noche / Día completo (sin turnos)</button>
          </div>
          <div class="gcal-slot-edit-list" id="gcal-slot-edit-list">
            ${parsedRows
              .map(
                (row, idx) => `
                <div class="gcal-slot-edit-row">
                  <input type="text" class="gcal-slot-name" value="${escapeHtml(row.nombre)}" placeholder="Nombre (ej: Atardecer)">
                  <input type="time" class="gcal-slot-start" value="${escapeHtml(row.inicio)}">
                  <input type="time" class="gcal-slot-end" value="${escapeHtml(row.fin)}">
                  <input type="number" min="1" class="gcal-slot-cupos" aria-label="Cupos" title="Cupos" value="${(activeUnit.cuposHorario && activeUnit.cuposHorario[currentSlots[idx]]) || Store.cuposDe(activeUnit, null)}">
                  <button type="button" class="btn btn-outline btn-xs gcal-slot-del">✕</button>
                </div>
              `
              )
              .join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-add-horario-row">+ Agregar turno</button>
            <button type="button" class="btn btn-forest btn-sm" id="btn-save-horarios">Guardar horarios de esta unidad</button>
          </div>
        </div>
      `;
    }

    let mainBodyHtml = '';
    if (viewMode === 'mes') {
      let cells = '';
      for (let i = 0; i < startWeekday; i++) cells += `<div class="cal-day empty" aria-hidden="true"></div>`;
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isSelected = appState.calSelectedDate === iso;
        const isToday = iso === todayIso;
        let cls = 'libre';
        let tag = 'Libre';
        let countBadge = '';
        let slotBarsHtml = '';
        let miniEventsHtml = '';

        if (!activeUnit && units.length > 0) {
          const pills = [];
          let anyPending = false;
          let anyOccupied = false;
          let anyManual = false;
          let anyAnot = false;
          let totalDayRes = 0;
          units.forEach((u, idx) => {
            const uSnap = getDaySnapshot(iso, ficha, disp, reservasEmp, u);
            totalDayRes += uSnap.activeReservas.length;
            if (uSnap.pendingReservas.length > 0) anyPending = true;
            if (uSnap.activeReservas.length > 0) anyOccupied = true;
            if (uSnap.manualCount > 0) anyManual = true;
            if (uSnap.anotCount > 0) anyAnot = true;
            if (uSnap.activeReservas.length > 0 || uSnap.manualCount > 0 || uSnap.anotCount > 0) {
              const shortName = u.nombre.length > 13 ? `${u.nombre.slice(0, 12)}…` : u.nombre;
              const statusTxt = uSnap.pendingReservas.length > 0
                ? 'Pend.'
                : uSnap.activeReservas.length > 0
                ? `${uSnap.activeReservas.length}r`
                : uSnap.manualCount > 0
                ? 'Bloq.'
                : uSnap.bloqCount === uSnap.anotCount
                ? `Bloq. ${uSnap.stockTotal - uSnap.stockLibre}/${uSnap.stockTotal}`
                : 'Tel/WA';
              pills.push(`<span class="gcal-mini-pill" style="background:${getUnitCalColor(idx)};">${escapeHtml(shortName)} · ${statusTxt}</span>`);
            }
          });
          if (totalDayRes > 0) countBadge = `<span class="cal-count-pill ${anyPending ? 'has-pending' : ''}">${totalDayRes} res.</span>`;
          if (anyPending) { cls = 'pendiente'; tag = 'Pend.'; }
          else if (anyOccupied) { cls = 'parcial'; tag = 'Activo'; }
          else if (anyManual) { cls = 'manual'; tag = 'Bloq.'; }
          else if (anyAnot) { cls = 'parcial'; tag = 'Tel/WA'; }
          if (pills.length > 0) {
            miniEventsHtml = `<span class="gcal-mini-events">${pills.slice(0, 2).join('')}${pills.length > 2 ? `<span class="gcal-mini-pill" style="background:#555;">+${pills.length - 2} más</span>` : ''}</span>`;
          }
        } else {
          const snap = getDaySnapshot(iso, ficha, disp, reservasEmp, activeUnit);
          if (activeSlot === 'Día completo') {
            const totalRes = snap.activeReservas.length;
            const totalPend = snap.pendingReservas.length;
            if (totalRes > 0) countBadge = `<span class="cal-count-pill ${totalPend > 0 ? 'has-pending' : ''}">${totalRes} res.</span>`;
            if (snap.isWholeDayManual && totalRes === 0) { cls = 'manual'; tag = 'Cerrado'; }
            else if (totalPend > 0) { cls = 'pendiente'; tag = 'Pend.'; }
            else if (activeUnit && activeUnit.tipo !== 'experiencia' && snap.stockTotal > 1) {
              if (snap.stockLibre === 0) { cls = 'ocupado'; tag = 'Lleno'; }
              else if (snap.stockLibre < snap.stockTotal) { cls = 'parcial'; tag = `${snap.stockLibre}/${snap.stockTotal} lib.`; }
              else { cls = 'libre'; tag = `${snap.stockTotal}/${snap.stockTotal} lib.`; }
            }
            else if (totalRes > 0 && hasCustomSlots && snap.freeSlotsCount > 0) { cls = 'parcial'; tag = `${snap.freeSlotsCount} libre`; }
            else if (totalRes > 0) { cls = 'ocupado'; tag = 'Reserv.'; }
            else if (snap.anotCount > 0) { cls = hasCustomSlots || snap.stockLibre > 0 ? 'parcial' : 'ocupado'; tag = 'Tel/WA'; }
            if (hasCustomSlots) {
              slotBarsHtml = `<span class="cal-slot-bars" aria-hidden="true">${snap.slotStates.map((st) => `<span class="cal-slot-bar-seg seg-${st.status}"></span>`).join('')}</span>`;
            }
          } else {
            const sm = snap.slotStates.find((s) => s.slot === activeSlot);
            cls = sm ? sm.status : 'libre';
            tag = cls === 'ocupado' ? 'Reserv.' : cls === 'pendiente' ? 'Pend.' : cls === 'manual' ? 'Bloq.' : 'Libre';
          }
        }

        // Los días pasados solo muestran lo que hubo: no se pueden elegir ni modificar.
        const isPast = iso < todayIso;
        if (isPast && cls === 'libre') tag = '';
        cells += `
          <button type="button" class="cal-day ${cls} ${isPast ? 'is-past' : ''} ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}" data-cal-date="${iso}" ${isPast ? 'disabled' : ''}>
            <span class="cal-day-top"><span class="cal-day-num">${d}</span>${countBadge}</span>
            ${miniEventsHtml || `<span class="cal-tag">${tag}</span>`}
            ${slotBarsHtml}
          </button>
        `;
      }
      mainBodyHtml = `
        ${
          hasCustomSlots
            ? `<div class="cal-slot-bar"><span class="cal-slot-label">Turnos de ${escapeHtml(activeUnit.nombre)}:</span><div class="slot-pills-grid">${calendarSlots
                .map((sl) => `<button type="button" class="slot-pill-btn ${activeSlot === sl ? 'active' : ''}" data-cal-slot="${escapeHtml(sl)}">${escapeHtml(sl === 'Día completo' ? 'Todos los turnos' : sl)}</button>`)
                .join('')}</div></div>`
            : ''
        }
        <div class="calendar-grid">
          <div class="cal-dow">Lun</div><div class="cal-dow">Mar</div><div class="cal-dow">Mié</div>
          <div class="cal-dow">Jue</div><div class="cal-dow">Vie</div><div class="cal-dow">Sáb</div><div class="cal-dow">Dom</div>
          ${cells}
        </div>
        ${renderDayAgendaPanelHtml(appState.calSelectedDate, ficha, disp, reservasEmp, activeUnit)}
      `;
    } else {
      const dateSet = new Set([todayIso]);
      for (let off = 0; off <= 45; off += 1) {
        const dIso = isoOffset(off);
        if (!activeUnit && units.length > 0) {
          const hasAny = units.some((u) => {
            const s = getDaySnapshot(dIso, ficha, disp, reservasEmp, u);
            return s.activeReservas.length > 0 || s.manualCount > 0 || s.anotCount > 0;
          });
          if (hasAny) dateSet.add(dIso);
        } else {
          const snapCheck = getDaySnapshot(dIso, ficha, disp, reservasEmp, activeUnit);
          if (snapCheck.activeReservas.length > 0 || snapCheck.manualCount > 0 || snapCheck.anotCount > 0) dateSet.add(dIso);
        }
      }
      const sortedDates = Array.from(dateSet).sort();
      mainBodyHtml = `<div class="agenda-days-stack">${sortedDates.map((dIso) => renderDayAgendaPanelHtml(dIso, ficha, disp, reservasEmp, activeUnit)).join('')}</div>`;
    }

    container.innerHTML = `
      <div class="panel-card" data-tour="emp-calendar">
        <div class="gcal-toolbar">
          <div class="gcal-toolbar-left">
            <button type="button" class="btn btn-outline btn-sm" id="cal-today">Hoy</button>
            ${
              viewMode === 'mes'
                ? `<button type="button" class="btn btn-outline btn-sm" id="cal-prev" aria-label="Mes anterior">&larr;</button>
                   <span class="gcal-month-title">${escapeHtml(monthLabel)}</span>
                   <button type="button" class="btn btn-outline btn-sm" id="cal-next" aria-label="Mes siguiente">&rarr;</button>`
                : `<span class="gcal-month-title">Agenda próxima</span>`
            }
          </div>
          <div class="gcal-toolbar-right">
            ${
              activeUnit
                ? `<button type="button" class="btn btn-outline btn-sm" id="btn-toggle-horarios-editor">${appState.calShowHorariosEditor ? 'Ocultar horarios' : 'Horarios'}</button>`
                : ''
            }
            <button type="button" class="btn btn-outline btn-sm" id="btn-emp-quick-block-day">Cerrar día</button>
            <div class="cal-view-switch" role="tablist">
              <button type="button" class="cal-view-btn ${viewMode === 'mes' ? 'active' : ''}" data-cal-view="mes">Mes</button>
              <button type="button" class="cal-view-btn ${viewMode === 'agenda' ? 'active' : ''}" data-cal-view="agenda">Agenda</button>
            </div>
          </div>
        </div>
        ${unitSelectorHtml}
        ${horariosEditorHtml}
        ${mainBodyHtml}
      </div>
    `;

    document.getElementById('btn-emp-quick-block-day').addEventListener('click', () => openEmpQuickBlockDayModal(emp, ficha));
    const todayBtn = document.getElementById('cal-today');
    if (todayBtn) todayBtn.addEventListener('click', () => { const now = new Date(); appState.calYear = now.getFullYear(); appState.calMonth = now.getMonth(); appState.calSelectedDate = todayIso; renderEmprendedorPanel(); });
    container.querySelectorAll('[data-cal-view]').forEach((b) => b.addEventListener('click', () => { appState.calViewMode = b.getAttribute('data-cal-view'); renderEmprendedorPanel(); }));
    container.querySelectorAll('[data-cal-unit]').forEach((b) => b.addEventListener('click', () => { appState.calUnitId = b.getAttribute('data-cal-unit'); appState.calSlot = 'Día completo'; appState.calShowHorariosEditor = false; renderEmprendedorPanel(); }));
    const unitSel = document.getElementById('gcal-unit-select');
    if (unitSel) unitSel.addEventListener('change', () => { appState.calUnitId = unitSel.value; appState.calSlot = 'Día completo'; appState.calShowHorariosEditor = false; renderEmprendedorPanel(); });
    const toggleHorBtn = document.getElementById('btn-toggle-horarios-editor');
    if (toggleHorBtn) toggleHorBtn.addEventListener('click', () => { appState.calShowHorariosEditor = !appState.calShowHorariosEditor; renderEmprendedorPanel(); });
    const closeHorBtn = document.getElementById('btn-close-horarios-editor');
    if (closeHorBtn) closeHorBtn.addEventListener('click', () => { appState.calShowHorariosEditor = false; renderEmprendedorPanel(); });

    if (activeUnit && appState.calShowHorariosEditor) {
      const listEl = document.getElementById('gcal-slot-edit-list');
      const bindDelButtons = () => {
        listEl.querySelectorAll('.gcal-slot-del').forEach((delBtn) => {
          delBtn.onclick = () => {
            if (listEl.querySelectorAll('.gcal-slot-edit-row').length <= 1) {
              listEl.innerHTML = '';
              return;
            }
            delBtn.closest('.gcal-slot-edit-row').remove();
          };
        });
      };
      bindDelButtons();

      const addRow = (nombre = 'Nuevo turno', inicio = '15:00', fin = '18:00') => {
        const div = document.createElement('div');
        div.className = 'gcal-slot-edit-row';
        div.innerHTML = `
          <input type="text" class="gcal-slot-name" value="${escapeHtml(nombre)}" placeholder="Nombre">
          <input type="time" class="gcal-slot-start" value="${escapeHtml(inicio)}">
          <input type="time" class="gcal-slot-end" value="${escapeHtml(fin)}">
          <input type="number" min="1" class="gcal-slot-cupos" aria-label="Cupos" title="Cupos" value="${Store.cuposDe(activeUnit, null)}">
          <button type="button" class="btn btn-outline btn-xs gcal-slot-del">✕</button>
        `;
        listEl.appendChild(div);
        bindDelButtons();
      };

      const addBtn = document.getElementById('btn-add-horario-row');
      if (addBtn) addBtn.addEventListener('click', () => addRow());

      container.querySelectorAll('[data-horario-preset]').forEach((presetBtn) => {
        presetBtn.addEventListener('click', () => {
          const p = presetBtn.getAttribute('data-horario-preset');
          listEl.innerHTML = '';
          if (p === '3turnos') {
            addRow('Mañana', '10:00', '13:00');
            addRow('Tarde', '15:00', '18:00');
            addRow('Noche', '19:30', '22:00');
          } else if (p === '2turnos') {
            addRow('Almuerzo / Tardeo', '11:00', '15:00');
            addRow('Atardecer / Noche', '17:00', '21:00');
          }
        });
      });

      const saveHorBtn = document.getElementById('btn-save-horarios');
      if (saveHorBtn) {
        saveHorBtn.addEventListener('click', async () => {
          try {
            const rows = Array.from(listEl.querySelectorAll('.gcal-slot-edit-row'));
            const cupos = {};
            const slots = rows
              .map((row) => {
                const n = (row.querySelector('.gcal-slot-name').value || '').trim();
                const s = (row.querySelector('.gcal-slot-start').value || '').trim();
                const e = (row.querySelector('.gcal-slot-end').value || '').trim();
                if (!s || !e) return '';
                const label = n ? `${n} (${s}–${e})` : `${s}–${e}`;
                cupos[label] = row.querySelector('.gcal-slot-cupos').value;
                return label;
              })
              .filter(Boolean);
            await Store.updateUnitHorarios(ficha.id, activeUnit.id, slots, cupos);
            appState.calShowHorariosEditor = false;
            appState.calSlot = 'Día completo';
            showToast(slots.length > 0 ? `Horarios de "${activeUnit.nombre}" guardados.` : `"${activeUnit.nombre}" quedó por noche / día completo.`);
            await renderEmprendedorPanel();
          } catch (err) {
            showToast(err.message, true);
          }
        });
      }
    }

    container.querySelectorAll('[data-cal-slot]').forEach((b) => b.addEventListener('click', () => { appState.calSlot = b.getAttribute('data-cal-slot'); renderEmprendedorPanel(); }));
    const prevBtn = document.getElementById('cal-prev');
    if (prevBtn) prevBtn.addEventListener('click', () => { appState.calMonth -= 1; if (appState.calMonth < 0) { appState.calMonth = 11; appState.calYear -= 1; } renderEmprendedorPanel(); });
    const nextBtn = document.getElementById('cal-next');
    if (nextBtn) nextBtn.addEventListener('click', () => { appState.calMonth += 1; if (appState.calMonth > 11) { appState.calMonth = 0; appState.calYear += 1; } renderEmprendedorPanel(); });
    container.querySelectorAll('[data-cal-date]').forEach((b) => b.addEventListener('click', () => { appState.calSelectedDate = b.getAttribute('data-cal-date'); renderEmprendedorPanel(); }));
    container.querySelectorAll('[data-slot-toggle-date]').forEach((b) => b.addEventListener('click', async () => {
      try {
        await Store.toggleDate(
          ficha.id,
          b.getAttribute('data-slot-toggle-date'),
          'Bloqueado por emprendedor',
          b.getAttribute('data-slot-toggle-name'),
          b.getAttribute('data-slot-unit-id') || null
        );
        showToast('Disponibilidad actualizada.');
        await renderEmprendedorPanel();
      } catch (err) { showToast(err.message, true); }
    }));
    container.querySelectorAll('[data-block-qty-date]').forEach((b) => b.addEventListener('click', () => openEmpBlockQtyModal(ficha, b.getAttribute('data-block-qty-date'), b.getAttribute('data-slot-unit-id'), Number(b.getAttribute('data-block-qty-max')))));
    container.querySelectorAll('[data-anot-del]').forEach((b) => b.addEventListener('click', async () => {
      try { const quitada = await Store.removeAnotacion(b.getAttribute('data-anot-del')); showToast(quitada.tipo === 'bloqueo' ? 'Unidades liberadas.' : 'Anotación quitada.'); await renderEmprendedorPanel(); } catch (err) { showToast(err.message, true); }
    }));
    container.querySelectorAll('[data-slot-manual-date]').forEach((b) => b.addEventListener('click', () => openEmpQuickManualModal(emp, ficha, b.getAttribute('data-slot-manual-date'), b.getAttribute('data-slot-manual-name'), b.getAttribute('data-slot-unit-id') || null)));
    container.querySelectorAll('[data-day-close]').forEach((b) => b.addEventListener('click', async () => { try { await Store.blockFullDay(ficha.id, b.getAttribute('data-day-close'), 'Día cerrado completo', b.getAttribute('data-slot-unit-id') || null); showToast('Día cerrado.'); await renderEmprendedorPanel(); } catch (err) { showToast(err.message, true); } }));
    container.querySelectorAll('[data-day-reopen]').forEach((b) => b.addEventListener('click', async () => { try { await Store.reopenFullDay(ficha.id, b.getAttribute('data-day-reopen'), b.getAttribute('data-slot-unit-id') || null); showToast('Día reabierto.'); await renderEmprendedorPanel(); } catch (err) { showToast(err.message, true); } }));
    container.querySelectorAll('[data-cal-view-v1]').forEach((b) => b.addEventListener('click', () => { const r = reservasEmp.find((x) => x.id === b.getAttribute('data-cal-view-v1')); if (r && r.voucher1) openFilePreview(`Comprobante — ${r.codigo}`, r.voucher1); }));
    container.querySelectorAll('[data-cal-approve]').forEach((b) => b.addEventListener('click', async () => { try { const updated = await Store.approveVoucher1(b.getAttribute('data-cal-approve'), b.getAttribute('data-cal-amount')); showToast('Pago aprobado -> Reservado.'); sincronizarConGoogle(updated, { avisar: true }); await renderEmprendedorPanel(); } catch (err) { showToast(err.message, true); } }));
    container.querySelectorAll('[data-cal-reject]').forEach((b) => b.addEventListener('click', async () => {
      const motivo = await showRejectReservaDialog({ clienteNombre: b.getAttribute('data-cal-name'), codigo: b.getAttribute('data-cal-code') });
      if (motivo === null) return;
      try {
        await Store.rejectReserva(b.getAttribute('data-cal-reject'), motivo);
        showToast('Reserva rechazada. Se avisó al viajero con el motivo.');
        await renderEmprendedorPanel();
      } catch (err) { showToast(err.message, true); }
    }));
  }

  async function renderEmpReservasTab(container, emp) {
    const reservas = await Store.getReservas({ emprendedorId: emp.id });
    const cls = classifyEmpReservas(reservas);
    const tabs = [
      { key: 'pendientes', label: 'Pendientes de pago', list: cls.pendientes },
      { key: 'proximas', label: 'Próximas', list: cls.proximas },
      { key: 'en_curso', label: 'En curso hoy', list: cls.enCurso },
      { key: 'historial', label: 'Historial', list: cls.historial },
      { key: 'rechazadas', label: 'Rechazadas', list: cls.rechazadas }
    ];
    if (!tabs.some((tItem) => tItem.key === appState.empResFilter)) {
      // Abre donde hay algo que ver: primero lo que espera una acción.
      appState.empResFilter = (['pendientes', 'en_curso', 'proximas'].map((k) => tabs.find((tItem) => tItem.key === k)).find((tItem) => tItem && tItem.list.length > 0) || tabs[0]).key;
    }

    const { reprogramaciones, reembolsos } = reservasPorResolver(reservas);
    const bandejaDe = (r) => (tabs.find((tItem) => tItem.list.includes(r)) || tabs[0]).key;
    const limite = reembolsos.map((r) => limiteReembolso(r.refund.solicitadaEn)).sort()[0];
    const vencido = limite && limite < isoOffset(0);
    const avisosHtml = [
      reprogramaciones.length
        ? `<div class="emp-aviso"><span><strong>${reprogramaciones.length}</strong> solicitud(es) de cambio de fecha por responder.</span><button type="button" class="btn btn-outline btn-xs" data-emp-ir-a="${bandejaDe(reprogramaciones[0])}">Ver solicitudes</button></div>`
        : '',
      reembolsos.length
        ? `<div class="emp-aviso${vencido ? ' vencido' : ''}"><span><strong>${reembolsos.length}</strong> devolución(es) por transferir. ${vencido ? 'El plazo de la primera venció el' : 'La primera vence el'} ${formatDateLabel(limite)}.</span><button type="button" class="btn btn-outline btn-xs" data-emp-ir-a="historial">Ver devoluciones</button></div>`
        : ''
    ].join('');

    container.innerHTML = `
      <div class="panel-card" data-tour="emp-reservas">
        ${avisosHtml}
        <div class="emp-res-toolbar">
          <div class="emp-subtabs">
            ${tabs.map((tItem) => `<button type="button" class="emp-subtab-pill ${appState.empResFilter === tItem.key ? 'active' : ''}" data-emp-res-filter="${tItem.key}">${escapeHtml(tItem.label)} (${tItem.list.length})</button>`).join('')}
          </div>
          <input type="search" id="emp-res-search-input" class="emp-res-search-input" value="${escapeHtml(appState.empResSearch)}" placeholder="Buscar por nombre, código BT-... o fecha">
        </div>
        <div id="emp-reservas-list-wrap"></div>
      </div>
    `;

    const renderList = () => {
      const wrap = document.getElementById('emp-reservas-list-wrap');
      const tabObj = tabs.find((x) => x.key === appState.empResFilter) || tabs[0];
      const q = (appState.empResSearch || '').trim().toLowerCase();
      const filtered = tabObj.list.filter((r) => !q || (r.clienteNombre || '').toLowerCase().includes(q) || (r.codigo || '').toLowerCase().includes(q));

      if (filtered.length === 0) {
        const emptyMsgs = {
          pendientes: 'No tienes pagos por revisar. Las reservas pagadas en línea se confirman solas y aparecen en "Próximas".',
          proximas: 'No tienes reservas confirmadas próximas. Las reservas aprobadas con fecha futura se mostrarán aquí.',
          en_curso: 'Nadie tiene llegada o salida hoy. Las estadías y experiencias de la jornada aparecen en esta bandeja.',
          historial: 'Aún no hay reservas completadas o canceladas en tu historial.',
          rechazadas: 'No has rechazado reservas. Las solicitudes que rechaces quedarán registradas aquí con su motivo.'
        };
        const base = emptyMsgs[tabObj.key] || 'No hay reservas en esta bandeja.';
        wrap.innerHTML = q
          ? `<div class="emp-empty-state">Sin coincidencias para «${escapeHtml(q)}» en esta bandeja.</div>`
          : `<div class="emp-empty-state">${escapeHtml(base)}</div>`;
        return;
      }

      const resultCountHtml = q
        ? `<p class="field-hint" style="margin:0 0 10px;">${filtered.length} resultado(s) para «${escapeHtml(q)}».</p>`
        : '';

      wrap.innerHTML = `${resultCountHtml}<div class="item-list">
        ${filtered
          .map((r) => {
            const totalRes = r.totalTransferir || 0;
            const waDigits = String(r.clienteTelefono || '').replace(/\D/g, '');
            return `
              <article class="res-card ${r.porVencer24h ? 'item-card-alert' : ''}">
                <div class="item-card-head">
                  <div>
                    <div class="res-guest-line">
                      <strong class="res-guest-name">${escapeHtml(r.clienteNombre)}</strong>
                      <span class="res-code">${escapeHtml(r.codigo)}</span>
                    </div>
                    <div class="res-meta">
                      <span>${formatCompactDateRange(r.fechaInicio, r.fechaFin)}</span>
                      <span>· ${escapeHtml(r.tarifaTipo)}</span>
                      ${r.clienteTelefono ? `<span>· ${escapeHtml(r.clienteTelefono)}</span>` : ''}
                    </div>
                  </div>
                  <span class="badge ${r.estado === 'Reservado' || r.estado === 'Completada' ? 'badge-ok' : r.estado === 'Pendiente' ? 'badge-warn' : 'badge-danger'}">${escapeHtml(r.estado)}</span>
                </div>

                <div class="res-amount-row">
                  <span class="res-amount-direct">Pago total (100%): ${formatCLP(totalRes)} CLP</span>
                  <span class="res-amount-sub">${r.pagoSimulado ? 'Pago de prueba, sin dinero real' : 'Sin saldo pendiente al llegar'}</span>
                </div>

                ${r.reprogramacion && r.reprogramacion.estado === 'solicitada'
                  ? `<div class="notice" style="margin:8px 0; background:var(--crema-suave); border:1px solid var(--borde); border-radius:10px; padding:10px 12px;">
                      <strong>Solicitud de reprogramación</strong> — ${escapeHtml(r.clienteNombre)} propone mover del <strong>${formatDateLabel(r.reprogramacion.fechaActualInicio || r.fechaInicio)}</strong> al <strong>${formatDateLabel(r.reprogramacion.fechaPropuesta)}</strong>.${r.reprogramacion.motivo ? ` Motivo: ${escapeHtml(r.reprogramacion.motivo)}` : ''}
                    </div>`
                  : ''}

                <div class="res-actions">
                  <button type="button" class="btn btn-outline btn-sm" data-view-v1="${escapeHtml(r.id)}">Ver comprobante</button>
                  ${waDigits ? `<a href="https://wa.me/${waDigits}?text=${encodeURIComponent('Hola ' + (r.clienteNombre || '') + ', te escribo por tu reserva ' + (r.codigo || '') + ' en BioTour.')}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Escribir al viajero</a>` : ''}
                  ${
                    r.estado === 'Pendiente'
                      ? `<div class="res-monto-field">
                          <label for="monto-${escapeHtml(r.id)}">Pago recibido ($)</label>
                          <input type="number" id="monto-${escapeHtml(r.id)}" value="${totalRes}" min="0" step="100">
                        </div>
                        <button type="button" class="btn btn-forest btn-sm" data-approve-res="${escapeHtml(r.id)}">✓ Aprobar pago</button>
                        <button type="button" class="btn btn-danger btn-sm" data-reject-res="${escapeHtml(r.id)}">Rechazar</button>`
                      : r.estado === 'Reservado' && !r.voucher2Recibido && (r.fechaFin || r.fechaInicio) <= isoOffset(0)
                      ? `<button type="button" class="btn btn-primary btn-sm" data-confirm-v2="${escapeHtml(r.id)}">Marcar estadía / experiencia completada</button>`
                      : ''
                  }
                  ${r.reprogramacion && r.reprogramacion.estado === 'solicitada'
                    ? `<button type="button" class="btn btn-forest btn-sm" data-resch-accept="${escapeHtml(r.id)}">Aceptar cambio al ${formatDateLabel(r.reprogramacion.fechaPropuesta)}</button>
                       <button type="button" class="btn btn-danger btn-sm" data-resch-reject="${escapeHtml(r.id)}">Rechazar cambio</button>`
                    : ''}
                  ${r.estado === 'Reservado' ? `<button type="button" class="btn btn-danger btn-sm" data-provider-cancel="${escapeHtml(r.id)}">Cancelar (devolver 100%)</button>` : ''}
                  ${r.estado === 'Cancelada' && r.refund && r.refund.estado === 'pendiente' ? `<button type="button" class="btn btn-primary btn-sm" data-refund-done="${escapeHtml(r.id)}">Registrar reembolso (${formatCLP(r.refund.monto)})</button>` : ''}
                  ${r.estado === 'Cancelada' && r.refund ? `<span class="badge ${r.refund.estado === 'procesado' ? 'badge-ok' : r.refund.estado === 'pendiente' ? 'badge-warn' : 'badge-danger'}">${r.refund.estado === 'procesado' ? '✓ Reembolsado' : r.refund.estado === 'pendiente' ? `Reembolso ${r.refund.pct}% pendiente` : 'Sin devolución'}${r.canceladaPor === 'viajero' ? ' · canceló el viajero' : r.canceladaPor === 'prestador' ? ' · cancelaste tú' : ''}</span>` : ''}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>`;

      wrap.querySelectorAll('[data-view-v1]').forEach((btn) => btn.addEventListener('click', () => {
        const res = reservas.find((r) => r.id === btn.getAttribute('data-view-v1'));
        if (res && res.voucher1) openFilePreview(`Voucher 1 — ${res.codigo}`, res.voucher1);
      }));
      wrap.querySelectorAll('[data-approve-res]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-approve-res');
        const mEl = document.getElementById('monto-' + id);
        try {
          const updated = await Store.approveVoucher1(id, mEl ? mEl.value : 0);
          showToast('Pago aprobado -> Reserva confirmada.');
          sincronizarConGoogle(updated, { avisar: true });
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-confirm-v2]').forEach((btn) => btn.addEventListener('click', async () => {
        try {
          await Store.confirmVoucher2(btn.getAttribute('data-confirm-v2'));
          showToast('Estadía / experiencia marcada como completada.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-reject-res]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-reject-res');
        const motivo = await showRejectReservaDialog(reservas.find((r) => r.id === id));
        if (motivo === null) return;
        try {
          await Store.rejectReserva(id, motivo);
          showToast('Reserva rechazada. Se avisó al viajero con el motivo.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-provider-cancel]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-provider-cancel');
        const res = reservas.find((r) => r.id === id);
        const base = Store.montoPagado(res);
        const conComision = res && Number(res.recargoPasarela) > 0 ? ', incluida la comisión de la pasarela' : '';
        if (!(await showConfirmDialog(`¿Cancelar esta reserva confirmada? El viajero tiene derecho a la devolución del 100% (${formatCLP(base)}${conComision}), que deberás transferir en máximo 3 días hábiles.`, { okLabel: 'Sí, cancelar', danger: true }))) return;
        try {
          const { reserva } = await Store.cancelReservaByProvider(id, 'Cancelación por el prestador');
          sincronizarConGoogle(reserva, { avisar: true });
          showToast('Reserva cancelada. Devolución del 100% pendiente de transferir.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-refund-done]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-refund-done');
        const nota = await showPromptDialog('Registra el reembolso (referencia de la transferencia o comprobante):', 'Transferencia de reembolso realizada');
        if (nota === null) return;
        try {
          await Store.markRefundProcessed(id, nota);
          showToast('Reembolso registrado. Se notificó al viajero.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-resch-accept]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-resch-accept');
        const res = reservas.find((r) => r.id === id);
        const prop = res && res.reprogramacion ? res.reprogramacion.fechaPropuesta : '';
        if (!(await showConfirmDialog(`¿Aceptar la reprogramación? La reserva se moverá al ${prop} y se liberará la fecha anterior. Se avisará al viajero.`, { okLabel: 'Sí, aceptar' }))) return;
        try {
          const updated = await Store.resolveReschedule(id, true);
          showToast('Reprogramación aceptada. Fechas actualizadas.');
          sincronizarConGoogle(updated, { avisar: true });
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
      wrap.querySelectorAll('[data-resch-reject]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-resch-reject');
        const motivo = await showPromptDialog('Motivo para el viajero (opcional):', 'No tengo disponibilidad en esa fecha');
        if (motivo === null) return;
        try {
          await Store.resolveReschedule(id, false, motivo);
          showToast('Reprogramación rechazada. Se avisó al viajero.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      }));
    };

    renderList();
    container.querySelectorAll('[data-emp-ir-a]').forEach((btn) => btn.addEventListener('click', () => {
      container.querySelector(`[data-emp-res-filter="${btn.getAttribute('data-emp-ir-a')}"]`).click();
    }));
    container.querySelectorAll('[data-emp-res-filter]').forEach((btn) => btn.addEventListener('click', () => {
      appState.empResFilter = btn.getAttribute('data-emp-res-filter');
      container.querySelectorAll('[data-emp-res-filter]').forEach((b) => b.classList.toggle('active', b === btn));
      renderList();
    }));
    document.getElementById('emp-res-search-input').addEventListener('input', (e) => {
      appState.empResSearch = e.target.value;
      renderList();
    });
  }

  async function renderEmpOfertaTab(container, emp, ficha, caps) {
    const units = Array.isArray(ficha.unidades) ? ficha.unidades : [];
    const addons = Array.isArray(ficha.serviciosAdicionales) ? ficha.serviciosAdicionales : [];
    const mods = Array.isArray(ficha.modalidades) ? ficha.modalidades : ['alojamiento'];
    const hasAloj = mods.includes('alojamiento');
    const hasExp = mods.includes('evento_dia');

    container.innerHTML = `
      <section class="panel-section-flat" data-tour="emp-ficha">
        <h3>Tipo de oferta</h3>
        <form id="form-emp-offer-modes">
          <div class="offer-mode-toggle-row" style="margin-bottom:12px;">
            <label class="offer-mode-card">
              <input type="checkbox" id="offer-mode-aloj" ${hasAloj ? 'checked' : ''}>
              <span>Hospedajes</span>
            </label>
            <label class="offer-mode-card">
              <input type="checkbox" id="offer-mode-exp" ${hasExp ? 'checked' : ''}>
              <span>Experiencias y servicios</span>
            </label>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:flex-end;">
            <button type="submit" class="btn btn-forest btn-sm">Guardar tipo de oferta</button>
          </div>
        </form>
      </section>

      <section style="margin-bottom:24px;">
        <div class="item-card-head" style="margin-bottom:12px;">
          <h3 style="margin-bottom:0;">Modalidades de servicio (${units.length}/${caps.maxUnidades >= 99 ? 'Ilimitadas' : caps.maxUnidades})</h3>
          <span class="badge badge-bosque">${escapeHtml(caps.plan.nombre)}</span>
        </div>

        <div class="offer-units-grid">
          ${units
            .map((u) => {
              const isExp = u.tipo === 'experiencia';
              const isActive = u.activo !== false;
              const slotsCount = Array.isArray(u.bloquesHorarios) ? u.bloquesHorarios.length : 0;
              return `
                <div class="item-card" style="padding:14px; ${!isActive ? 'opacity:0.72; background:#f7f7f5;' : ''}">
                  <div class="item-card-head">
                    <div>
                      <strong>${escapeHtml(u.nombre)}</strong>
                      <span class="badge ${isExp ? 'badge-cielo' : 'badge-bosque'}" style="margin-left:6px;">${isExp ? 'Experiencia / servicio' : 'Hospedaje'}</span>
                      <span class="badge ${isActive ? 'badge-ok' : 'badge-warn'}" style="margin-left:4px;">${isActive ? 'Activa' : 'Desactivada'}</span>
                      <div class="field-hint" style="margin-top:4px;">
                        ${formatCLP(u.precioBase)} ${u.porPersona ? '/ persona' : isExp ? '/ servicio' : '/ noche'} · Hasta ${u.capacidad} pers. · ${isExp ? `${slotsCount || 1} turno(s)` : `${u.stock || 1} disponible(s)`}
                      </div>
                    </div>
                  </div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                    <button type="button" class="btn btn-outline btn-xs" data-edit-unit="${escapeHtml(u.id)}">Editar</button>
                    <button type="button" class="btn btn-outline btn-xs" data-toggle-unit="${escapeHtml(u.id)}">${isActive ? 'Desactivar' : 'Activar'}</button>
                    <button type="button" class="btn btn-outline btn-xs" data-offer-edit-horarios="${escapeHtml(u.id)}">Calendario y horarios</button>
                    <button type="button" class="btn btn-danger btn-xs" data-del-unit="${escapeHtml(u.id)}">Quitar</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <div class="panel-card" style="margin-bottom:24px;">
        <h3 style="margin-bottom:12px;" id="unit-form-title">Crear o editar modalidad de servicio</h3>
        ${
          units.length >= caps.maxUnidades
            ? `<div class="plan-gate-card" style="margin-bottom:12px;">
                <div><strong>Límite de nuevas modalidades alcanzado (${units.length}/${caps.maxUnidades})</strong><div class="field-hint">Aún puedes editar tus modalidades existentes haciendo clic en "Editar". Para agregar más, mejora tu plan.</div></div>
                <button type="button" class="btn btn-primary btn-sm" id="btn-unit-go-sub">Ver planes</button>
              </div>`
            : ''
        }
        <form id="form-add-unit" class="form-grid-3" style="align-items:end; ${units.length >= caps.maxUnidades ? 'display:none;' : ''}">
          <input type="hidden" id="un-edit-id" value="">
          <div class="field"><label for="un-nombre">Nombre modalidad *</label><input type="text" id="un-nombre" required placeholder="Ej: Cabaña 6 personas o Circuito Canopy 500m"></div>
          <div class="field"><label for="un-tipo">Tipo</label><select id="un-tipo"><option value="alojamiento">Hospedaje (por noche)</option><option value="experiencia">Experiencia o servicio (por turno/día)</option></select></div>
          <div class="field"><label for="un-precio">Tarifa base (CLP) *</label><input type="number" id="un-precio" required value="75000" min="1000"></div>
          <div class="field"><label for="un-cap">Capacidad personas</label><input type="number" id="un-cap" value="4" min="1"></div>
          <div class="field"><label for="un-stock">Cantidad / cupos disponibles</label><input type="number" id="un-stock" value="1" min="1"></div>
          <div class="field"><label for="un-desc">Descripción breve</label><input type="text" id="un-desc" placeholder="Características principales"></div>
          <div style="grid-column: 1 / -1; display:flex; gap:8px; flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary" id="btn-submit-unit">+ Guardar modalidad</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-cancel-edit-unit" style="display:none;">Cancelar edición</button>
          </div>
        </form>
      </div>

      <!-- S9: Servicios adicionales / complementarios compatibles por modalidad -->
      <section class="panel-section-flat">
        <div class="item-card-head" style="margin-bottom:12px;">
          <h3 style="margin-bottom:0;">Servicios adicionales (${addons.length})</h3>
        </div>
        ${
          addons.length === 0
            ? '<div class="notice">Aún no has creado servicios adicionales opcionales.</div>'
            : `<div class="offer-units-grid" style="margin-bottom:14px;">
                ${addons
                  .map((ad) => {
                    const isAct = ad.activo !== false;
                    const compatNames = (ad.modalidadesCompatibles || [])
                      .map((uid) => {
                        const u = units.find((x) => x.id === uid);
                        return u ? u.nombre : null;
                      })
                      .filter(Boolean);
                    return `
                      <div class="item-card" style="padding:14px; ${!isAct ? 'opacity:0.72; background:#f7f7f5;' : ''}">
                        <div class="item-card-head">
                          <div>
                            <strong>${escapeHtml(ad.nombre)}</strong>
                            <span class="badge ${isAct ? 'badge-ok' : 'badge-warn'}" style="margin-left:6px;">${isAct ? 'Activo' : 'Desactivado'}</span>
                            <div class="field-hint" style="margin-top:4px;">
                              + ${formatCLP(ad.precio)}${ad.porPersona ? ' / persona' : ' / reserva'} ${ad.descripcion ? '· ' + escapeHtml(ad.descripcion) : ''}
                            </div>
                            <div class="field-hint" style="margin-top:4px; font-size:0.8rem;">
                              <strong>Compatible con:</strong> ${compatNames.length > 0 ? escapeHtml(compatNames.join(', ')) : 'Todas las modalidades'}
                            </div>
                          </div>
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                          <button type="button" class="btn btn-outline btn-xs" data-edit-addon="${escapeHtml(ad.id)}">Editar</button>
                          <button type="button" class="btn btn-outline btn-xs" data-toggle-addon="${escapeHtml(ad.id)}">${isAct ? 'Desactivar' : 'Activar'}</button>
                          <button type="button" class="btn btn-danger btn-xs" data-del-addon="${escapeHtml(ad.id)}">Eliminar</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }

        <div class="panel-card">
          <h4 style="margin:0 0 10px;" id="addon-form-title">Crear o editar servicio adicional</h4>
          <form id="form-save-addon">
            <input type="hidden" id="add-edit-id" value="">
            <div class="form-grid-3">
              <div class="field"><label for="add-nombre">Nombre del servicio adicional *</label><input type="text" id="add-nombre" required placeholder="Ej: Desayuno campestre o Tinaja privada"></div>
              <div class="field"><label for="add-precio">Valor adicional (CLP) *</label><input type="number" id="add-precio" required value="15000" min="0"></div>
              <div class="field">
                <label for="add-cobro">Modalidad de cobro</label>
                <select id="add-cobro">
                  <option value="reserva">Por reserva (valor fijo)</option>
                  <option value="persona">Por persona</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="add-desc">Descripción breve</label>
              <input type="text" id="add-desc" placeholder="Ej: Incluye pan amasado, huevos de campo y café">
            </div>
            <div class="field">
              <label>Compatible con modalidades específicas (opcional; sin marcar aplica a todas)</label>
              <div class="toggle-checks-row" style="margin:0;">
                ${units
                  .map(
                    (u) => `<label><input type="checkbox" name="add-compat" value="${escapeHtml(u.id)}"> ${escapeHtml(u.nombre)} <span class="field-hint">(${u.tipo === 'experiencia' ? 'Experiencia' : 'Hospedaje'})</span></label>`
                  )
                  .join('')}
              </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="submit" class="btn btn-forest btn-sm" id="btn-submit-addon">+ Guardar servicio adicional</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-cancel-edit-addon" style="display:none;">Cancelar edición</button>
            </div>
          </form>
        </div>
      </section>
    `;

    document.getElementById('form-emp-offer-modes').addEventListener('submit', async (e) => {
      e.preventDefault();
      const nextMods = [];
      if (document.getElementById('offer-mode-aloj').checked) nextMods.push('alojamiento');
      if (document.getElementById('offer-mode-exp').checked) nextMods.push('evento_dia');
      if (nextMods.length === 0) {
        showToast('Selecciona al menos Hospedajes o Experiencias y servicios.', true);
        return;
      }
      const pctEl = document.getElementById('offer-pct-exp');
      await Store.saveFicha({
        id: ficha.id,
        modalidades: nextMods,
        porcentajeAnticipoExperiencia: pctEl ? Number(pctEl.value) : ficha.porcentajeAnticipoExperiencia
      });
      showToast('Tipo de oferta actualizado.');
      await renderEmprendedorPanel();
    });

    container.querySelectorAll('[data-offer-edit-horarios]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.calUnitId = btn.getAttribute('data-offer-edit-horarios');
        appState.calShowHorariosEditor = true;
        appState.empTab = 'calendario';
        renderEmprendedorPanel();
      });
    });

    container.querySelectorAll('[data-toggle-unit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await Store.toggleUnitActive(ficha.id, btn.getAttribute('data-toggle-unit'));
          showToast('Estado de modalidad actualizado.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    });

    const cancelEditUnitBtn = document.getElementById('btn-cancel-edit-unit');
    const addUnitForm = document.getElementById('form-add-unit');
    const atUnitLimit = units.length >= caps.maxUnidades;
    container.querySelectorAll('[data-edit-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const u = units.find((x) => x.id === btn.getAttribute('data-edit-unit'));
        if (!u || !document.getElementById('un-edit-id')) return;
        if (addUnitForm) addUnitForm.style.display = '';
        document.getElementById('un-edit-id').value = u.id;
        document.getElementById('un-nombre').value = u.nombre;
        document.getElementById('un-tipo').value = u.tipo || 'alojamiento';
        document.getElementById('un-precio').value = u.precioBase;
        document.getElementById('un-cap').value = u.capacidad;
        document.getElementById('un-stock').value = u.stock || 1;
        document.getElementById('un-desc').value = u.descripcion || '';
        document.getElementById('unit-form-title').textContent = `Editando modalidad: ${u.nombre}`;
        document.getElementById('btn-submit-unit').textContent = 'Guardar cambios';
        if (cancelEditUnitBtn) cancelEditUnitBtn.style.display = 'inline-flex';
        document.getElementById('un-nombre').focus();
      });
    });
    if (cancelEditUnitBtn) {
      cancelEditUnitBtn.addEventListener('click', () => {
        document.getElementById('un-edit-id').value = '';
        if (addUnitForm) {
          addUnitForm.reset();
          if (atUnitLimit) addUnitForm.style.display = 'none';
        }
        document.getElementById('unit-form-title').textContent = 'Crear o editar modalidad de servicio';
        document.getElementById('btn-submit-unit').textContent = '+ Guardar modalidad';
        cancelEditUnitBtn.style.display = 'none';
      });
    }

    if (addUnitForm) {
      addUnitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const editId = document.getElementById('un-edit-id').value;
          const tipo = document.getElementById('un-tipo').value;
          const existingUnit = editId ? units.find((x) => x.id === editId) : null;
          const preservedSlots =
            tipo === 'experiencia'
              ? existingUnit && Array.isArray(existingUnit.bloquesHorarios) && existingUnit.bloquesHorarios.length > 0
                ? existingUnit.bloquesHorarios
                : ['Mañana (10:00–13:00)', 'Tarde (15:00–18:00)']
              : [];
          await Store.saveUnit(ficha.id, emp.id, {
            id: editId || null,
            nombre: document.getElementById('un-nombre').value,
            tipo,
            precioBase: document.getElementById('un-precio').value,
            capacidad: document.getElementById('un-cap').value,
            stock: document.getElementById('un-stock').value,
            descripcion: document.getElementById('un-desc').value,
            porPersona: tipo === 'experiencia',
            bloquesHorarios: preservedSlots
          });
          showToast(editId ? 'Modalidad actualizada.' : 'Modalidad agregada a tu oferta.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }

    const goSubBtn = document.getElementById('btn-unit-go-sub');
    if (goSubBtn) goSubBtn.addEventListener('click', () => { appState.empTab = 'suscripcion'; renderEmprendedorPanel(); });

    container.querySelectorAll('[data-del-unit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await showConfirmDialog('¿Eliminar esta modalidad de tu oferta?', { okLabel: 'Sí, eliminar', danger: true });
        if (!ok) return;
        try {
          await Store.deleteUnit(ficha.id, btn.getAttribute('data-del-unit'));
          showToast('Modalidad quitada.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    });

    // Additional services CRUD handlers (S9)
    const cancelAddonBtn = document.getElementById('btn-cancel-edit-addon');
    container.querySelectorAll('[data-edit-addon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ad = addons.find((x) => x.id === btn.getAttribute('data-edit-addon'));
        if (!ad) return;
        document.getElementById('add-edit-id').value = ad.id;
        document.getElementById('add-nombre').value = ad.nombre;
        document.getElementById('add-precio').value = ad.precio;
        document.getElementById('add-cobro').value = ad.porPersona ? 'persona' : 'reserva';
        document.getElementById('add-desc').value = ad.descripcion || '';
        const compatSet = new Set(ad.modalidadesCompatibles || []);
        container.querySelectorAll('input[name="add-compat"]').forEach((chk) => {
          chk.checked = compatSet.size === 0 || compatSet.has(chk.value);
        });
        document.getElementById('addon-form-title').textContent = `Editando servicio adicional: ${ad.nombre}`;
        document.getElementById('btn-submit-addon').textContent = 'Guardar cambios';
        if (cancelAddonBtn) cancelAddonBtn.style.display = 'inline-flex';
        document.getElementById('add-nombre').focus();
      });
    });
    if (cancelAddonBtn) {
      cancelAddonBtn.addEventListener('click', () => {
        document.getElementById('add-edit-id').value = '';
        document.getElementById('form-save-addon').reset();
        document.getElementById('addon-form-title').textContent = 'Crear o editar servicio adicional';
        document.getElementById('btn-submit-addon').textContent = '+ Guardar servicio adicional';
        cancelAddonBtn.style.display = 'none';
      });
    }

    document.getElementById('form-save-addon').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const editId = document.getElementById('add-edit-id').value;
        const compat = Array.from(container.querySelectorAll('input[name="add-compat"]:checked')).map((i) => i.value);
        await Store.saveAdditionalService(ficha.id, {
          id: editId || null,
          nombre: document.getElementById('add-nombre').value,
          precio: document.getElementById('add-precio').value,
          porPersona: document.getElementById('add-cobro').value === 'persona',
          descripcion: document.getElementById('add-desc').value,
          modalidadesCompatibles: compat
        });
        showToast(editId ? 'Servicio adicional actualizado.' : 'Servicio adicional creado.');
        renderEmprendedorPanel();
      } catch (err) { showToast(err.message, true); }
    });

    container.querySelectorAll('[data-toggle-addon]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await Store.toggleAdditionalServiceActive(ficha.id, btn.getAttribute('data-toggle-addon'));
        showToast('Estado del servicio adicional actualizado.');
        renderEmprendedorPanel();
      });
    });

    container.querySelectorAll('[data-del-addon]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await showConfirmDialog('¿Eliminar este servicio adicional?', { okLabel: 'Sí, eliminar', danger: true });
        if (!ok) return;
        await Store.deleteAdditionalService(ficha.id, btn.getAttribute('data-del-addon'));
        showToast('Servicio adicional eliminado.');
        renderEmprendedorPanel();
      });
    });
  }

  async function renderEmpFichaMediaTab(container, emp, ficha, caps) {
    const mediaList = await Store.getMediaByFicha(ficha.id, true);
    const photoCount = mediaList.filter((m) => m.tipo !== 'video').length;
    const videoCount = mediaList.filter((m) => m.tipo === 'video').length;
    const selectedSection = Store.normalizeSeccionGaleriaKey(appState.empMediaSection);
    const acceptMedia = caps.maxVideos > 0 ? 'image/*,video/mp4,video/webm' : 'image/*';

    container.innerHTML = `
      <div class="panel-card" data-tour="emp-ficha">
        <div class="item-card-head">
          <div>
            <h3 style="margin-bottom:4px;">Galería de fotos y videos</h3>
            <p class="field-hint" style="margin:0;">
              ${escapeHtml(caps.plan.nombre)}: Fotos ${photoCount}/${caps.maxFotos} · Videos ${videoCount}/${caps.maxVideos} · Moderación máx. 24 h.
            </p>
          </div>
          ${caps.maxVideos === 0 ? `<span class="badge badge-warn">Videos según plan</span>` : ''}
        </div>

        <div style="margin:12px 0;">
          <label style="font-weight:700; font-size:0.9rem; display:block;">Categoría de galería:</label>
          <div class="section-pills-row">
            ${Store.SECCIONES_GALERIA.map(
              (sec) => `<button type="button" class="section-pill-btn ${selectedSection === sec.key ? 'active' : ''}" data-emp-sec="${sec.key}">${escapeHtml(sec.label)}</button>`
            ).join('')}
          </div>
        </div>

        <form id="form-upload-media" class="form-grid-3" style="align-items:end;">
          <div class="field" style="margin-bottom:0;"><label for="media-title">Título *</label><input type="text" id="media-title" required placeholder="Ej: Cabaña 4 personas"></div>
          <div class="field" style="margin-bottom:0;"><label for="media-file">${caps.maxVideos > 0 ? 'Foto o Video' : 'Foto (JPG/PNG/WebP)'}</label><input type="file" id="media-file" accept="${acceptMedia}" required></div>
          <button type="submit" class="btn btn-primary">Subir archivo</button>
        </form>

        <div class="panel-section-flat" style="margin-top:16px;">
          <h4>Archivos publicados y en revisión (${mediaList.length})</h4>
          <div class="media-grid">
            ${mediaList
              .map((m) => {
                const isIdb = m.src && m.src.startsWith('idb:');
                const attr = isIdb ? `data-idb-key="${escapeHtml(m.blobKey)}"` : `src="${escapeHtml(m.src)}"`;
                const statusBadge =
                  m.estado === 'aprobado'
                    ? '<span class="badge badge-ok">Publicado</span>'
                    : m.estado === 'pendiente'
                    ? '<span class="badge badge-warn">Pendiente (24 h)</span>'
                    : '<span class="badge badge-danger">Rechazado</span>';
                return `
                  <div class="media-tile">
                    <div class="media-tile-preview">
                      ${m.tipo === 'video' ? `<video controls preload="metadata" ${attr}></video>` : `<img ${attr} alt="${escapeHtml(m.titulo)}">`}
                    </div>
                    <div class="media-tile-body">
                      <strong style="font-size:0.9rem;">${escapeHtml(m.titulo)}</strong>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        ${statusBadge}
                        <span class="badge badge-bosque">${escapeHtml(Store.getSeccionGaleriaLabel(m.seccionGaleria))}</span>
                      </div>
                      <button type="button" class="btn btn-danger btn-xs" style="margin-top:auto;" data-emp-del-media="${escapeHtml(m.id)}">Eliminar</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    await hydrateIdbMedia(container);

    container.querySelectorAll('[data-emp-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.empMediaSection = btn.getAttribute('data-emp-sec');
        container.querySelectorAll('[data-emp-sec]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('form-upload-media').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('media-file').files[0];
      try {
        await Store.uploadMediaFile(file, {
          fichaId: ficha.id,
          emprendedorId: emp.id,
          emprendedorNombre: emp.nombreComercial,
          titulo: document.getElementById('media-title').value,
          seccionGaleria: appState.empMediaSection || 'alojamiento'
        });
        showToast('Archivo subido. BioTour tiene 24 h para validarlo.');
        await refreshNotificationBadge();
        renderEmprendedorPanel();
      } catch (err) { showToast(err.message, true); }
    });

    container.querySelectorAll('[data-emp-del-media]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await showConfirmDialog('¿Eliminar este archivo de tu galería?', { okLabel: 'Sí, eliminar', danger: true });
        if (!ok) return;
        await Store.deleteMedia(btn.getAttribute('data-emp-del-media'), `Emprendedor (${emp.nombreComercial})`);
        showToast('Archivo eliminado de la galería.');
        await refreshNotificationBadge();
        renderEmprendedorPanel();
      });
    });
  }

  // Tarjeta de Google Calendar e iCal (pestaña Configuración).
  async function renderEmpGoogleSection(container, emp, ficha, caps) {
    container.innerHTML = '<div class="panel-tab-loading" role="status">Consultando Google Calendar…</div>';
    const reservasEmp = await Store.getReservas({ emprendedorId: emp.id });
    const gcalBackendReady = await gcalReady();
    let gcalRealStatus = null;
    if (gcalBackendReady) {
      try { gcalRealStatus = await global.BioTourGoogleCalendar.getStatus(emp.id); } catch (_) { gcalRealStatus = null; }
    }
    // Si mientras esperábamos se cambió de pestaña, la sección ya no está en pantalla.
    if (!container.isConnected) return;
    const todayIso = isoOffset(0);
    const icalUrl = (gcalRealStatus && gcalRealStatus.icalUrl) || `https://biotour.cl/ical/${emp.id}.ics`;
    const gcal = (gcalBackendReady && gcalRealStatus)
      ? {
          conectado: Boolean(gcalRealStatus.connected),
          cuentaEmail: gcalRealStatus.email || emp.correo || '',
          calendarId: gcalRealStatus.calendarId || 'primary',
          syncBidireccional: false,
          ultimaSincronizacion: gcalRealStatus.lastSync || null,
          _real: true
        }
      : (emp.googleCalendar || { conectado: false, cuentaEmail: emp.correo || '', calendarId: 'primary', syncBidireccional: true, ultimaSincronizacion: null });
    container.innerHTML = `
      <div class="panel-card gcal-connect-card" style="margin-top:14px;">
        <div class="item-card-head" style="margin-bottom:8px;">
          <div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <h3 style="margin:0;">Sincronización con Google Calendar</h3>
              <span class="badge ${gcal.conectado && gcal._real ? 'badge-ok' : 'badge-warn'}">${gcal.conectado ? (gcal._real ? '✓ Conectado (BioTour → Google)' : 'Demostración (sin cuenta real)') : 'Sin conectar'}</span>
              <span class="badge badge-bosque">Incluido en ${escapeHtml(caps.plan.nombre)}</span>
            </div>
            <p class="field-hint" style="margin:4px 0 0;">
              ${
                gcal.conectado
                  ? `Cuenta vinculada: <strong>${escapeHtml(gcal.cuentaEmail || emp.correo)}</strong> · Calendario: <code>${escapeHtml(gcal.calendarId || 'primary')}</code>${gcal.ultimaSincronizacion ? ` · Última sincronización: ${formatDateTime(gcal.ultimaSincronizacion)}` : ''}`
                  : 'Conecta tu cuenta y tus reservas de BioTour aparecerán solas en tu Google Calendar.'
              }
            </p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${
              gcal.conectado
                ? `<button type="button" class="btn btn-forest btn-sm" id="btn-gcal-sync-now">Sincronizar ahora</button>
                   <button type="button" class="btn btn-outline btn-sm" id="btn-gcal-disconnect">Desconectar</button>`
                : ''
            }
          </div>
        </div>
        ${
          !gcal.conectado
            ? `<form id="form-gcal-connect" style="margin-bottom:8px;">
                ${
                  gcalBackendReady
                    ? '' /* Google pregunta con qué cuenta entrar */
                    : `<div class="field">
                        <label for="gcal-email">Tu correo de Google *</label>
                        <input type="email" id="gcal-email" required value="${escapeHtml(gcal.cuentaEmail || emp.correo || '')}" placeholder="reservas@miemprendimiento.cl">
                      </div>`
                }
                <button type="submit" class="btn btn-primary">Conectar Google Calendar</button>
                <details style="margin-top:8px;">
                  <summary class="field-hint">Opciones avanzadas</summary>
                  <div class="field" style="margin:8px 0 0;">
                    <label for="gcal-calid">ID de calendario</label>
                    <input type="text" id="gcal-calid" value="${escapeHtml(gcal.calendarId || 'primary')}" placeholder="primary">
                    <p class="field-hint" style="margin:4px 0 0;">Déjalo en "primary" para usar tu calendario principal.</p>
                  </div>
                </details>
              </form>`
            : ''
        }
        <details class="cal-sync-compact" style="margin:6px 0 0;">
          <summary>
            <span class="cal-sync-summary-left"><span>Exportación iCal (.ics) para Booking / Airbnb</span></span>
            <button type="button" class="cal-sync-copy-inline" id="btn-copy-ical-feed" data-ical-url="${escapeHtml(icalUrl)}">${gcalBackendReady && gcal.conectado ? 'Copiar enlace .ics' : 'Descargar .ics'}</button>
          </summary>
          <div class="cal-sync-details-body">${gcalBackendReady && gcal.conectado ? `<span class="ical-url-pill">${escapeHtml(icalUrl)}</span>` : '<span class="field-hint" style="margin:0;">Sin backend conectado: usa “Descargar .ics” para un archivo con tu disponibilidad. El enlace suscribible se activa al conectar Google Calendar en el servidor.</span>'}</div>
        </details>
      </div>
    `;

    const gcalConnectForm = document.getElementById('form-gcal-connect');
    if (gcalConnectForm) {
      gcalConnectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const calId = document.getElementById('gcal-calid').value || 'primary';
          if (gcalBackendReady) {
            // Integración real: el usuario autoriza en Google (consentimiento OAuth).
            window.location.href = global.BioTourGoogleCalendar.getConnectUrl(emp.id, calId);
            return;
          }
          await Store.updateGoogleCalendarConfig(emp.id, {
            conectado: true,
            cuentaEmail: document.getElementById('gcal-email').value,
            calendarId: calId,
            syncBidireccional: true
          });
          showToast('Google Calendar conectado (modo simulado).');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }
    const gcalSyncBtn = document.getElementById('btn-gcal-sync-now');
    if (gcalSyncBtn) {
      gcalSyncBtn.addEventListener('click', async () => {
        try {
          if (gcalBackendReady && gcal.conectado) {
            // 1) Publica la disponibilidad (solo fechas) para el feed iCal.
            await publicarIcal(emp.id, ficha.id);
            // 2) Empuja a Google los eventos de reservas confirmadas futuras.
            const futuras = reservasEmp.filter((r) => (r.estado === 'Reservado' || r.estado === 'Completada') && (r.fechaFin || r.fechaInicio) >= todayIso);
            let fallidas = 0;
            for (const r of futuras) {
              try { await global.BioTourGoogleCalendar.pushEvent(emp.id, global.BioTourGoogleCalendar.reservaToEvent(r), r.id); } catch (_) { fallidas += 1; }
            }
            // 3) Quita los eventos de reservas canceladas que hubieran quedado.
            const canceladas = reservasEmp.filter((r) => r.estado === 'Cancelada' && (r.fechaFin || r.fechaInicio) >= todayIso);
            for (const r of canceladas) {
              try { await global.BioTourGoogleCalendar.deleteEvent(emp.id, r.id); } catch (_) { fallidas += 1; }
            }
            showToast(
              fallidas > 0
                ? `Google Calendar rechazó ${fallidas} de ${futuras.length + canceladas.length} cambio(s). Intenta de nuevo o vuelve a conectar la cuenta.`
                : `Sincronizado: ${futuras.length} evento(s) en Google y feed iCal actualizado.`,
              fallidas > 0
            );
          } else {
            await Store.syncGoogleCalendarNow(emp.id);
            showToast('Google Calendar sincronizado (modo simulado).');
          }
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }
    const gcalDiscBtn = document.getElementById('btn-gcal-disconnect');
    if (gcalDiscBtn) {
      gcalDiscBtn.addEventListener('click', async () => {
        const ok = await showConfirmDialog('¿Desconectar Google Calendar? Dejarán de sincronizarse los bloqueos automáticos.', { okLabel: 'Sí, desconectar', danger: true });
        if (!ok) return;
        try {
          if (gcalBackendReady) {
            await global.BioTourGoogleCalendar.disconnect(emp.id);
          } else {
            await Store.updateGoogleCalendarConfig(emp.id, { conectado: false, cuentaEmail: gcal.cuentaEmail, calendarId: gcal.calendarId });
          }
          showToast('Google Calendar desconectado.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }
    const copyIcalBtn = document.getElementById('btn-copy-ical-feed');
    if (copyIcalBtn) copyIcalBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (gcalBackendReady && gcal.conectado) {
        // Feed real suscribible (Booking/Airbnb leen esta URL).
        copyToClipboard(copyIcalBtn.getAttribute('data-ical-url'), 'Enlace iCal copiado.');
      } else {
        // Sin backend: descarga un .ics real generado en el navegador.
        const icalEvents = global.BioTourGoogleCalendar.buildIcalEvents(reservasEmp, await Store.getDisponibilidadIcal(ficha.id));
        global.BioTourGoogleCalendar.downloadIcs(icalEvents, emp.id);
        showToast('Archivo .ics descargado con tu disponibilidad.');
      }
    });
  }

  async function renderEmpConfiguracionTab(container, emp, ficha, caps) {
    const opMode = global.BioTourFormalizacion ? global.BioTourFormalizacion.getOperatingMode(emp) : { canUseBookings: true };

    container.innerHTML = `
      <div class="panel-card" data-tour="emp-config">
        <section class="panel-section-flat" style="padding-top:0;">
          <div class="item-card-head" style="margin-bottom:10px;">
            <div>
              <h3 style="margin:0;">Cuenta bancaria para recibir pagos</h3>
              <p class="field-hint" style="margin:2px 0 0;">${escapeHtml(emp.nombreComercial)} · ${opMode.canUseBookings ? 'Empresa formalizada (Reservas + IVA 19%)' : 'Modo Vitrina (Solo WhatsApp)'}</p>
            </div>
            ${
              !opMode.canUseBookings
                ? `<a href="https://www.registrodeempresasysociedades.cl/" target="_blank" rel="noopener noreferrer" class="btn btn-forest btn-sm">Formalizarme en Empresa en un Día &nearr;</a>`
                : `<span class="badge badge-ok">Inicio de actividades activo</span>`
            }
          </div>
          <form id="form-emp-bank" class="form-grid-3">
            <div class="field"><label for="eb-inst">Banco *</label><input type="text" id="eb-inst" required value="${escapeHtml(emp.banco.institucion)}"></div>
            <div class="field"><label for="eb-tipo">Tipo cuenta *</label><input type="text" id="eb-tipo" required value="${escapeHtml(emp.banco.tipoCuenta)}"></div>
            <div class="field"><label for="eb-num">N° cuenta *</label><input type="text" id="eb-num" required value="${escapeHtml(emp.banco.numero)}"></div>
            <div class="field"><label for="eb-tit">Titular *</label><input type="text" id="eb-tit" required value="${escapeHtml(emp.banco.titular)}"></div>
            <div class="field"><label for="eb-rut">RUT *</label><input type="text" id="eb-rut" required value="${escapeHtml(emp.banco.rut)}"></div>
            <div class="field"><label for="eb-mail">Correo comprobantes *</label><input type="email" id="eb-mail" required value="${escapeHtml(emp.banco.correoComprobante)}"></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="btn btn-primary btn-sm">Guardar cuenta bancaria</button></div>
          </form>
        </section>

        <section class="panel-section-flat">
          <h3>Política de cancelación y descripción pública</h3>
          <form id="form-edit-ficha">
            <div class="form-grid-2">
              <div class="field">
                <label for="f-politica">Política de cancelación (solo aplica a nuevas reservas)</label>
                <select id="f-politica">
                  ${Store.POLITICAS_CANCELACION.map(
                    (p) => `<option value="${p.key}" ${(ficha.politicaCancelacion || 'flexible') === p.key ? 'selected' : ''}>${escapeHtml(p.nombre)} — ${escapeHtml(p.resumen)}</option>`
                  ).join('')}
                </select>
              </div>
              <div class="field"><label for="f-baja">Tarifa base referencial (CLP) <span class="field-hint" style="font-weight:400;">(solo aplica a nuevas reservas)</span></label><input type="number" id="f-baja" value="${(ficha.modalidades || []).includes('alojamiento') ? ficha.tarifaBaja : (ficha.tarifaDiaPersona || ficha.tarifaBaja)}" min="1000" required></div>
            </div>
            <p class="field-hint" style="margin:-6px 0 10px;">Cambiar la tarifa no altera las reservas ya realizadas: cada reserva conserva el precio con el que se confirmó (T&amp;C §5.7).</p>
            <div class="field"><label for="f-desc">Descripción pública del recinto</label><textarea id="f-desc">${escapeHtml(ficha.descripcion)}</textarea></div>
            <button type="submit" class="btn btn-forest btn-sm">Guardar configuración</button>
          </form>
        </section>
      </div>
      <div id="emp-google-section"></div>
    `;
    renderEmpGoogleSection(document.getElementById('emp-google-section'), emp, ficha, caps);

    document.getElementById('form-emp-bank').addEventListener('submit', async (e) => {
      e.preventDefault();
      await Store.saveEntrepreneurBank(emp.id, {
        institucion: document.getElementById('eb-inst').value,
        tipoCuenta: document.getElementById('eb-tipo').value,
        numero: document.getElementById('eb-num').value,
        titular: document.getElementById('eb-tit').value,
        rut: document.getElementById('eb-rut').value,
        correoComprobante: document.getElementById('eb-mail').value
      });
      showToast('Cuenta bancaria actualizada.');
    });

    document.getElementById('form-edit-ficha').addEventListener('submit', async (e) => {
      e.preventDefault();
      const isAloj = (ficha.modalidades || []).includes('alojamiento');
      const baseVal = document.getElementById('f-baja').value;
      await Store.saveFicha({
        id: ficha.id,
        politicaCancelacion: document.getElementById('f-politica').value,
        tarifaBaja: isAloj ? baseVal : ficha.tarifaBaja,
        tarifaDiaPersona: isAloj ? ficha.tarifaDiaPersona : baseVal,
        descripcion: document.getElementById('f-desc').value
      });
      showToast('Configuración comercial actualizada.');
    });
  }

  // Pestaña "Reseñas": permanencia por calidad, evaluaciones verificadas (con filtro "Sin responder") y Google.
  async function renderEmpResenasTab(container, emp, ficha, caps) {
    const fichaReviews = await Store.getReviews({ fichaId: ficha.id, onlyPublic: true });
    const gRev = ficha.googleReviews || { conectado: false, placeUrl: '', promedio: null, totalResenas: 0 };
    const sinResponder = fichaReviews.filter((rv) => !(rv.respuestaEmprendedor && rv.respuestaEmprendedor.texto));
    const filtro = appState.empRevFilter === 'sin_responder' ? 'sin_responder' : 'todas';
    const visibles = filtro === 'sin_responder' ? sinResponder : fichaReviews;

    container.innerHTML = `
      <div id="emp-perm-section"></div>
      <div class="panel-card" data-tour="emp-resenas">
        <section class="panel-section-flat" style="padding-top:0;">
          <div class="item-card-head" style="margin-bottom:10px; flex-wrap:wrap; gap:10px;">
            <div>
              <h3 style="margin:0;">Evaluaciones verificadas (${fichaReviews.length})</h3>
              <p class="field-hint" style="margin:2px 0 0;">${sinResponder.length > 0 ? `Tienes <strong>${sinResponder.length}</strong> sin responder. Responder con respeto muestra a otros viajeros cómo atiendes.` : 'Todas tus evaluaciones tienen respuesta.'}</p>
            </div>
            <div class="rev-filter" role="group" aria-label="Filtrar evaluaciones">
              <button type="button" class="cal-view-btn ${filtro === 'todas' ? 'active' : ''}" data-rev-filter="todas" aria-pressed="${filtro === 'todas'}">Todas (${fichaReviews.length})</button>
              <button type="button" class="cal-view-btn ${filtro === 'sin_responder' ? 'active' : ''}" data-rev-filter="sin_responder" aria-pressed="${filtro === 'sin_responder'}">Sin responder (${sinResponder.length})</button>
            </div>
          </div>
          ${
            visibles.length === 0
              ? `<p class="field-hint">${fichaReviews.length === 0 ? 'Aún no tienes evaluaciones publicadas para responder.' : 'No hay evaluaciones sin responder.'}</p>`
              : `<div class="item-list">
                  ${visibles
                    .map(
                      (rv) => `
                      <div class="review-card">
                        <div class="item-card-head">
                          <div>
                            <strong>${escapeHtml(rv.clienteNombre)}</strong> (${escapeHtml(rv.reservaCodigo)})
                            <span class="star-rating" style="margin-left:6px;" aria-label="${rv.calificacion} de 5 estrellas">${'★'.repeat(rv.calificacion)}</span>
                            ${rv.comentario ? `<p style="margin:4px 0 0; font-size:0.9rem;">${escapeHtml(rv.comentario)}</p>` : ''}
                          </div>
                          ${rv.respuestaEmprendedor && rv.respuestaEmprendedor.texto ? '' : '<span class="badge badge-warn">Sin responder</span>'}
                        </div>
                        ${
                          rv.respuestaEmprendedor && rv.respuestaEmprendedor.texto
                            ? `<div class="provider-reply-box"><strong>Tu respuesta:</strong><p style="margin:2px 0 0; font-size:0.86rem;">${escapeHtml(rv.respuestaEmprendedor.texto)}</p></div>`
                            : `<form class="form-emp-reply-review" data-reply-rev-id="${escapeHtml(rv.id)}" style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">
                                <input type="text" class="reply-rev-input" required aria-label="Respuesta a ${escapeHtml(rv.clienteNombre)}" placeholder="Responder al viajero..." style="flex:1; min-width:220px; min-height:38px; padding:6px 10px; border-radius:8px; border:1px solid #b8c29c;">
                                <button type="submit" class="btn btn-outline btn-xs">Publicar respuesta</button>
                              </form>`
                        }
                      </div>
                    `
                    )
                    .join('')}
                </div>`
          }
        </section>

        <section class="panel-section-flat">
          <h3>Conexión con Reseñas de Google</h3>
          <p class="field-hint" style="margin-top:0;">La ubicación exacta de Google Maps solo se comparte con el viajero una vez confirmada su reserva.</p>
          <form id="form-emp-google-reviews" class="form-grid-3" style="align-items:end;">
            <div class="field"><label for="gr-url">URL de ficha en Google Maps</label><input type="url" id="gr-url" value="${escapeHtml(gRev.placeUrl || '')}" placeholder="https://maps.google.com/?q=..."></div>
            <div class="field" style="grid-column: span 2;">
              <span class="field-label" style="display:block; font-weight:700; font-size:0.88rem; margin-bottom:4px;">Calificación en Google</span>
              ${
                gRev.pendienteVerificacion
                  ? '<span class="badge badge-warn">Pendiente de verificación por BioTour</span>'
                  : gRev.promedio != null
                    ? `<strong>★ ${Number(gRev.promedio).toFixed(1).replace('.', ',')} / 5,0</strong> <span class="field-hint">· ${Number(gRev.totalResenas || 0)} reseñas · verificada por BioTour</span>`
                    : '<span class="field-hint">Aún sin calificación verificada.</span>'
              }
              <p class="field-hint" style="margin:4px 0 0;">BioTour verifica la nota desde tu ficha de Google; no se puede editar a mano. Si cambias el enlace, la nota se oculta hasta volver a verificarse.</p>
            </div>
            <div style="grid-column: 1 / -1; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
              <label style="display:inline-flex; align-items:center; gap:8px; font-weight:600; font-size:0.9rem;">
                <input type="checkbox" id="gr-conectado" ${gRev.conectado ? 'checked' : ''}> Mostrar calificación de Google al final de mi ficha pública
              </label>
              <button type="submit" class="btn btn-forest btn-sm">Guardar vinculación Google</button>
            </div>
          </form>
        </section>
      </div>
    `;

    await renderEmpSuscripcionTab(document.getElementById('emp-perm-section'), emp, caps, 'permanencia');

    container.querySelectorAll('[data-rev-filter]').forEach((b) => b.addEventListener('click', () => {
      appState.empRevFilter = b.getAttribute('data-rev-filter');
      renderEmprendedorPanel();
    }));

    const grForm = document.getElementById('form-emp-google-reviews');
    if (grForm) {
      grForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await Store.updateGoogleReviews(ficha.id, {
            conectado: document.getElementById('gr-conectado').checked,
            placeUrl: document.getElementById('gr-url').value
          });
          showToast('Vinculación con Google Reviews guardada.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }

    container.querySelectorAll('.form-emp-reply-review').forEach((rf) => {
      rf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const revId = rf.getAttribute('data-reply-rev-id');
        const txt = rf.querySelector('.reply-rev-input').value;
        try {
          await Store.replyToReview(revId, txt);
          showToast('Respuesta publicada.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    });
  }

  /* --- Cartola de movimientos: ingresos y egresos de las reservas --- */
  async function renderEmpCartola(container, emp) {
    const todos = await Store.getCartola(emp.id);
    if (!container) return;
    const f = appState.cartola || (appState.cartola = { periodo: 'todo', tipo: 'todos', servicio: 'todos' });
    const servicios = [...new Set(todos.map((m) => m.servicio))].sort((a, b) => a.localeCompare(b, 'es'));
    if (f.servicio !== 'todos' && !servicios.includes(f.servicio)) f.servicio = 'todos';

    const hoy = isoOffset(0);
    const desde = { mes: `${hoy.slice(0, 7)}-01`, trimestre: isoOffset(-90), anio: `${hoy.slice(0, 4)}-01-01` }[f.periodo] || '';
    const fechaLocal = (iso) => {
      const d = new Date(iso);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    // El saldo se acumula sobre lo filtrado, incluyendo lo anterior al período elegido.
    let saldo = 0;
    const movs = todos
      .filter((m) => (f.tipo === 'todos' || m.tipo === f.tipo) && (f.servicio === 'todos' || m.servicio === f.servicio))
      .map((m) => {
        if (m.estado === 'realizado') saldo += m.ingreso - m.egreso;
        return { ...m, dia: fechaLocal(m.fecha), saldo };
      })
      .filter((m) => m.dia >= desde)
      .reverse();
    const suma = (campo, estado) => movs.filter((m) => m.estado === estado).reduce((n, m) => n + m[campo], 0);
    const ingresos = suma('ingreso', 'realizado');
    const egresos = suma('egreso', 'realizado');
    const porPagar = suma('egreso', 'pendiente');
    const esVitrina = Boolean(global.BioTourFormalizacion) && !global.BioTourFormalizacion.getOperatingMode(emp).canUseBookings;
    const sinMovs = todos.length > 0
      ? 'No hay movimientos con estos filtros.'
      : esVitrina
        ? 'Aún no hay movimientos. Las reservas que anotas por teléfono o WhatsApp no llevan monto, por eso no aparecen aquí.'
        : 'Aún no hay movimientos. Aparecerán aquí cuando recibas reservas pagadas.';
    const opciones = (lista, actual) => lista.map(([v, l]) => `<option value="${escapeHtml(v)}" ${v === actual ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('');
    const caja = (lbl, val, ayuda, cls = '') => `<div class="impact-metric-box"><span class="impact-metric-lbl">${lbl} ${infoTip(ayuda)}</span><strong class="impact-metric-val ${cls}">${val}</strong></div>`;

    container.innerHTML = `
      <div class="panel-card" id="emp-cartola">
        <div class="sheet-toolbar">
          <div>
            <h3 style="margin:0;">Cartola de movimientos</h3>
            <p class="field-hint" style="margin:2px 0 0;">Ingresos y egresos de tus reservas. No incluye el pago de tu plan.</p>
          </div>
          <button type="button" class="btn btn-forest btn-xs" id="btn-cartola-csv" ${movs.length ? '' : 'disabled'}>&#128196; Exportar Excel (${movs.length})</button>
        </div>
        <div class="impact-metrics-row" style="margin:12px 0;">
          ${caja('Ingresos', formatCLP(ingresos), 'Lo que recibiste por reservas pagadas. No incluye la comisión de la pasarela, que paga el viajero.', 'cartola-ingreso')}
          ${caja('Egresos', formatCLP(egresos), 'Devoluciones que ya transferiste a viajeros por reservas canceladas.', 'cartola-egreso')}
          ${caja('Resultado', formatCLP(ingresos - egresos), 'Ingresos menos egresos: lo que te queda de tus reservas.')}
          ${caja('Devoluciones por pagar', formatCLP(porPagar), 'Dinero que aún debes transferir a viajeros por reservas canceladas. Se descuenta del resultado cuando registras el pago.')}
        </div>
        <div class="cartola-filtros">
          <select class="sheet-select" data-cartola="periodo" aria-label="Período">${opciones([['todo', 'Todo el período'], ['mes', 'Este mes'], ['trimestre', 'Últimos 90 días'], ['anio', 'Este año']], f.periodo)}</select>
          <select class="sheet-select" data-cartola="tipo" aria-label="Tipo de movimiento">${opciones([['todos', 'Todos los movimientos'], ['reserva', 'Pagos de reservas'], ['devolucion', 'Devoluciones']], f.tipo)}</select>
          <select class="sheet-select" data-cartola="servicio" aria-label="Servicio">${opciones([['todos', 'Todos los servicios'], ...servicios.map((x) => [x, x])], f.servicio)}</select>
        </div>
        ${
          movs.length === 0
            ? `<div class="emp-empty-state">${sinMovs}</div>`
            : `<div class="table-wrap cartola-tabla"><table class="sheet-table">
                <thead><tr><th>Fecha</th><th>Movimiento</th><th>Cliente y servicio</th><th class="num">Ingreso</th><th class="num">Egreso</th><th class="num">Saldo</th></tr></thead>
                <tbody>${movs
                  .map((m) => `<tr>
                    <td>${formatDateLabel(m.dia)}</td>
                    <td><strong>${escapeHtml(m.concepto)}</strong>${m.estado === 'pendiente' ? ' <span class="badge badge-warn">Por pagar</span>' : ''}<div class="field-hint">${escapeHtml(m.codigo)}</div></td>
                    <td>${escapeHtml(m.cliente)}<div class="field-hint">${escapeHtml(m.servicio)}</div></td>
                    <td class="num cartola-ingreso">${m.ingreso ? formatCLP(m.ingreso) : ''}</td>
                    <td class="num cartola-egreso">${m.egreso ? formatCLP(m.egreso) : ''}</td>
                    <td class="num">${formatCLP(m.saldo)}</td>
                  </tr>`)
                  .join('')}</tbody>
              </table></div>`
        }
      </div>
    `;

    container.querySelectorAll('[data-cartola]').forEach((sel) => sel.addEventListener('change', () => {
      f[sel.getAttribute('data-cartola')] = sel.value;
      renderEmpCartola(container, emp);
    }));
    document.getElementById('btn-cartola-csv').addEventListener('click', () => {
      exportSheetToCsv(
        `biotour-cartola-${hoy}.csv`,
        ['Fecha', 'Código', 'Movimiento', 'Cliente', 'Servicio', 'Estado', 'Ingreso CLP', 'Egreso CLP', 'Saldo CLP'],
        movs.map((m) => [m.dia, m.codigo, m.concepto, m.cliente, m.servicio, m.estado === 'pendiente' ? 'Por pagar' : 'Realizado', m.ingreso, m.egreso, m.saldo])
      );
    });
  }

  async function renderEmpCuponesTab(container, emp, ficha, caps) {
    if (!caps.permiteCupones) {
      container.innerHTML = `
        <div class="panel-card">
          <div class="plan-gate-card">
            <div>
              <h3 style="margin-bottom:4px;">Cupones propios con ID único (Plan 2 — Impulso BioTour / Plan 3 — BioTour a tu Medida)</h3>
              <p class="field-hint" style="margin:0;">
                Tu plan actual es <strong>${escapeHtml(caps.plan.nombre)}</strong>. Cambia a <strong>Plan 2 — Impulso BioTour</strong> o <strong>Plan 3 — BioTour a tu Medida</strong> para crear cupones propios aplicables a Hospedajes.
              </p>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-cup-upgrade">Ver planes</button>
          </div>
        </div>
      `;
      document.getElementById('btn-cup-upgrade').addEventListener('click', () => {
        appState.empTab = 'suscripcion';
        renderEmprendedorPanel();
      });
      return;
    }

    const coupons = await Store.getCoupons({ emprendedorId: emp.id });
    container.innerHTML = `
      <div class="panel-card">
        <h3>Crear cupón de descuento (Solo Hospedaje · Plan Impulso / A tu Medida)</h3>
        <p class="field-hint" style="margin-top:0;">Cada cupón genera un ID único y aplica exclusivamente a unidades de Hospedaje.</p>
        <form id="form-emp-coupon">
          <div class="form-grid-3">
            <div class="field"><label for="ec-code">Código *</label><input type="text" id="ec-code" placeholder="Ej: ESCAPADA20" required></div>
            <div class="field"><label for="ec-tipo">Tipo</label><select id="ec-tipo"><option value="porcentaje">Porcentaje (%)</option><option value="monto">Monto fijo ($)</option></select></div>
            <div class="field"><label for="ec-valor">Valor *</label><input type="number" id="ec-valor" value="15" min="1" max="100" required></div>
          </div>
          <div class="form-grid-3">
            <div class="field"><label for="ec-min">Mínimo noches</label><input type="number" id="ec-min" value="2" min="1"></div>
            <div class="field"><label for="ec-vence">Vence</label><input type="date" id="ec-vence" value="${isoOffset(90)}" min="${isoOffset(0)}"></div>
            <div class="field"><label for="ec-desc">Descripción</label><input type="text" id="ec-desc" placeholder="Descuento Hospedaje"></div>
          </div>
          <button type="submit" class="btn btn-primary">Publicar cupón (Solo Hospedaje)</button>
        </form>
      </div>

      <div class="panel-card">
        <h3>Mis cupones (${coupons.length})</h3>
        <div class="item-list">
          ${coupons
            .map(
              (c) => `
              <div class="item-card">
                <div class="item-card-head">
                  <div>
                    <strong>${escapeHtml(c.codigo)}</strong>
                    <span class="badge badge-cielo" style="margin-left:6px;">${escapeHtml(c.codigoUnicoId || c.id)}</span>
                    <span class="badge badge-bosque" style="margin-left:4px;">Solo Hospedaje</span>
                    <div class="field-hint">${escapeHtml(c.descripcion)} · Usos: ${c.usosActuales}/${c.maxUsos}</div>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" data-toggle-coupon="${escapeHtml(c.id)}">${c.activo ? 'Desactivar' : 'Activar'}</button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('ec-tipo').addEventListener('change', (e) => {
      const valor = document.getElementById('ec-valor');
      if (e.target.value === 'monto') valor.removeAttribute('max');
      else valor.max = '100';
    });
    document.getElementById('form-emp-coupon').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await Store.createCoupon({
          codigo: document.getElementById('ec-code').value,
          alcance: 'pyme',
          fichaId: ficha.id,
          emprendedorId: emp.id,
          tipo: document.getElementById('ec-tipo').value,
          valor: document.getElementById('ec-valor').value,
          minNoches: document.getElementById('ec-min').value,
          fechaVencimiento: document.getElementById('ec-vence').value,
          descripcion: document.getElementById('ec-desc').value
        });
        showToast('Cupón creado con ID único para Hospedajes.');
        renderEmprendedorPanel();
      } catch (err) { showToast(err.message, true); }
    });

    container.querySelectorAll('[data-toggle-coupon]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await Store.toggleCouponStatus(btn.getAttribute('data-toggle-coupon'));
        renderEmprendedorPanel();
      });
    });
  }

  // section: 'plan' (Mi Plan), 'marketing' (estadísticas + video) o 'permanencia' (estado por calidad, en Reseñas)
  async function renderEmpSuscripcionTab(container, emp, caps, section = 'plan') {
    const [subs, plans, bioConfig, ctrList, deliverables, reservasEmp, fichasAll, mediaAll] = await Promise.all([
      Store.getSubscriptions(),
      Store.getPlans(),
      Store.getBioTourConfig(),
      Store.getConversionMetrics(emp.id),
      Store.getContentDeliverables(emp.id),
      Store.getReservas({ emprendedorId: emp.id }),
      Store.getFichas({ includePaused: true }),
      Store.getAllMedia()
    ]);
    const banco = bioConfig.banco;
    const sub = subs.find((s) => s.emprendedorId === emp.id);
    const subStatus = sub ? sub.estadoCalculado : caps.estadoSub;
    const subLc = sub ? sub.lifecycle : null;
    const subBadgeClass = subStatus === 'Activa'
      ? 'badge-ok'
      : (subStatus === 'Suspendida por pago' || subStatus === 'Vencida' || subStatus === 'Rechazada')
      ? 'badge-danger'
      : 'badge-warn';
    const currentPlan = caps.plan;
    const ctr = ctrList[0] || { vistasFicha: 0, clicsUnidad: 0, reservasConfirmadas: 0, ctrClicReserva: 0 };
    const fichaEmp = fichasAll.find((f) => f.emprendedorId === emp.id) || fichasAll[0];
    const permStatus = fichaEmp ? await Store.getPermanenceSummary(fichaEmp.id) : null;
    const unitsEmp = Array.isArray(fichaEmp && fichaEmp.unidades) ? fichaEmp.unidades : [];
    const empPhotosCount = mediaAll.filter((m) => fichaEmp && m.fichaId === fichaEmp.id && m.tipo !== 'video').length;

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const confirmedCount = reservasEmp.filter((r) => r.estado === 'Reservado' || r.estado === 'Completada').length;
    const baseScale = Math.max(1, confirmedCount);
    const annualSeries = [
      Math.round(baseScale * 3.4), Math.round(baseScale * 3.8), Math.round(baseScale * 1.9),
      Math.round(baseScale * 1.4), Math.round(baseScale * 1.1), Math.round(baseScale * 1.3),
      Math.round(baseScale * 2.6), Math.round(baseScale * 1.6), Math.round(baseScale * 2.9),
      Math.round(baseScale * 2.1), Math.max(confirmedCount, Math.round(baseScale * 2.4)), Math.round(baseScale * 3.2)
    ];
    const maxAnnual = Math.max(1, ...annualSeries);
    const currentMonthIdx = new Date().getMonth();

    const unitPerf = unitsEmp.map((u) => {
      const count = reservasEmp.filter((r) => {
        if (r.estado === 'Rechazada') return false;
        if (Array.isArray(r.items) && r.items.length > 0) return r.items.some((it) => it.unidadId === u.id || it.nombre === u.nombre);
        return u.tipo === 'experiencia' ? r.modalidad === 'evento_dia' : r.modalidad === 'alojamiento';
      }).length;
      return { nombre: u.nombre, count };
    });
    const maxUnitCount = Math.max(1, ...unitPerf.map((u) => u.count));

    const necesitaRenovar = ['Por vencer', 'En gracia', 'Vencida', 'Suspendida por pago', 'Finalizada', 'Rechazada'].includes(subStatus);

    container.innerHTML = `
      ${
        section === 'permanencia' && permStatus
          ? `<div class="panel-card" style="margin-bottom:16px; ${permStatus.suspendido || permStatus.requiereSuspension ? 'border-color:var(--peligro); background:#fff8f8;' : ''}">
              <div class="item-card-head" style="margin-bottom:6px;">
                <div>
                  <h3 style="margin:0 0 2px;">Estado de permanencia por calidad BioTour</h3>
                  <div class="field-hint">
                    ${
                      permStatus.totalVerificadas === 0
                        ? 'Sin evaluaciones verificadas todavía — Tu ficha se muestra con etiqueta Nuevo en BioTour.'
                        : `Promedio real: <strong>${escapeHtml(permStatus.promedioRealTexto)} ★</strong> · <strong>${permStatus.totalVerificadas}</strong> evaluaciones verificadas`
                    }
                    ${permStatus.seguimientoHasta ? ` · En seguimiento de 90 días hasta ${formatDateLabel(permStatus.seguimientoHasta)}` : ''}
                  </div>
                </div>
                <span class="badge ${permStatus.badgeClass}">${escapeHtml(permStatus.estadoLabel)}</span>
              </div>
              ${
                permStatus.suspendido
                  ? `<div class="notice notice-warn" style="margin:8px 0;">
                      <strong>Tu publicación está suspendida por estándar de calidad (&lt; 3,0 ★ con 5+ evaluaciones verificadas).</strong>
                      Las reservas ya confirmadas siguen vigentes. Puedes solicitar reincorporación tras <strong>30 días corridos</strong> acreditando mejoras (BioTour resuelve en máx. <strong>10 días hábiles</strong>, con período de seguimiento de <strong>90 días corridos</strong>).
                    </div>
                    ${
                      permStatus.reincorporacion && permStatus.reincorporacion.estado === 'en_evaluacion'
                        ? `<div class="notice notice-info">Solicitud de reincorporación enviada el ${formatDateLabel(permStatus.reincorporacion.fechaSolicitud)} — En evaluación por BioTour (máx. 10 días hábiles).</div>`
                        : `<form id="form-emp-reinstatement" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                            <input type="text" id="emp-reinst-detail" required placeholder="Describe las mejoras implementadas (limpieza, mantenimiento, atención)..." style="flex:1; min-width:240px; min-height:40px; padding:6px 10px; border-radius:8px; border:1px solid #b8c29c;">
                            <button type="submit" class="btn btn-forest btn-sm">Solicitar reincorporación</button>
                          </form>`
                    }`
                  : permStatus.enSeguimientoMenor5
                  ? '<div class="field-hint">Tienes menos de 5 evaluaciones verificadas: BioTour no suspende automáticamente por promedio con menos de 5 evaluaciones, pero te recomendamos revisar los comentarios de mejora.</div>'
                  : ''
              }
            </div>`
          : ''
      }

      ${section === 'marketing' ? `
      <!-- Analítica y Rendimiento Anual -->
      <div class="panel-card" data-tour="emp-marketing">
        <h3>Rendimiento y estadísticas</h3>
        ${
          caps.permiteAnaliticaCtr
            ? `<div class="impact-metrics-row" style="margin-bottom:16px;">
                <div class="impact-metric-box"><span class="impact-metric-lbl">Vistas de ficha</span><strong class="impact-metric-val">${ctr.vistasFicha}</strong></div>
                <div class="impact-metric-box"><span class="impact-metric-lbl">Clics en unidades</span><strong class="impact-metric-val">${ctr.clicsUnidad}</strong></div>
                <div class="impact-metric-box"><span class="impact-metric-lbl">Reservas confirmadas</span><strong class="impact-metric-val">${ctr.reservasConfirmadas}</strong></div>
                <div class="impact-metric-box"><span class="impact-metric-lbl">Conversión (Clic → Venta)</span><strong class="impact-metric-val">${ctr.ctrClicReserva}%</strong></div>
              </div>
              <div class="charts-2col" style="margin-bottom:0;">
                <div style="border:1px solid var(--borde); border-radius:10px; padding:14px; background:var(--surface-subtle);">
                  <strong style="font-size:0.9rem; display:block; margin-bottom:2px;">Rendimiento anual estimado (reservas/mes)</strong>
                  <div class="field-hint" style="margin-bottom:6px;">Estacionalidad anual · Mes actual destacado en naranjo.</div>
                  <div class="vbar-chart">
                    ${months
                      .map((m, i) => {
                        const val = annualSeries[i];
                        const pct = Math.max(10, Math.round((val / maxAnnual) * 100));
                        const cls = i === currentMonthIdx ? 'current' : val >= maxAnnual * 0.78 ? 'peak' : '';
                        return `<div class="vbar-col"><span class="vbar-val">${val}</span><div class="vbar-bar ${cls}" style="height:${pct}%;"></div><span class="vbar-lbl">${m}</span></div>`;
                      })
                      .join('')}
                  </div>
                </div>
                <div style="border:1px solid var(--borde); border-radius:10px; padding:14px; background:var(--surface-subtle);">
                  <strong style="font-size:0.9rem; display:block; margin-bottom:2px;">Reservas por unidad y uso de tu plan</strong>
                  <div class="field-hint" style="margin-bottom:10px;">Comparación rápida entre tus hospedajes y experiencias.</div>
                  <div class="hbar-list" style="margin-bottom:12px;">
                    ${unitPerf
                      .map((u) => {
                        const pct = Math.max(8, Math.round((u.count / maxUnitCount) * 100));
                        return `<div class="hbar-row"><div class="hbar-meta"><span>${escapeHtml(u.nombre)}</span><strong>${u.count} res.</strong></div><div class="hbar-track"><div class="hbar-fill" style="width:${pct}%;"></div></div></div>`;
                      })
                      .join('')}
                  </div>
                  <div class="hbar-row" style="padding-top:8px; border-top:1px solid var(--borde);">
                    <div class="hbar-meta"><span>Fotos usadas del plan</span><strong>${empPhotosCount} / ${caps.maxFotos}</strong></div>
                    <div class="hbar-track"><div class="hbar-fill accent" style="width:${Math.min(100, Math.round((empPhotosCount / Math.max(1, caps.maxFotos)) * 100))}%;"></div></div>
                  </div>
                </div>
              </div>`
            : `<div class="plan-gate-card">
                <div><strong>Estadísticas anuales y rendimiento por unidad bloqueados en ${escapeHtml(currentPlan.nombre)}</strong><div class="field-hint">Activa estadísticas avanzadas en tu plan BioTour.</div></div>
                <span class="badge badge-cupon">Según plan</span>
              </div>`
        }
      </div>

      ${
        caps.incluyeContenidoMensual
          ? `<div class="panel-card">
              <h3>Producción Mensual de Video en Redes BioTour (${escapeHtml(currentPlan.nombre)})</h3>
              <p class="field-hint" style="margin-top:0;">Difusión en Instagram, Facebook, YouTube y TikTok incluida en Plan 2 — Impulso BioTour y Plan 3 — BioTour a tu Medida.</p>
              <div class="item-list" style="margin-bottom:12px;">
                ${deliverables
                  .map(
                    (d) => `<div class="item-card" style="padding:12px;">
                      <div class="item-card-head">
                        <div><strong>${escapeHtml(d.formato)}</strong><div class="field-hint">${escapeHtml(d.mes)} · ${escapeHtml(d.nota)}</div></div>
                        <span class="badge ${d.estado === 'Publicado' ? 'badge-ok' : 'badge-cupon'}">${escapeHtml(d.estado)}</span>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
              <form id="form-req-content" class="form-grid-2" style="align-items:end;">
                <div class="field" style="margin-bottom:0;"><label for="cnt-fmt">Solicitar nuevo video mensual</label><input type="text" id="cnt-fmt" required placeholder="Ej: Reel cabañas invierno para Instagram y TikTok"></div>
                <button type="submit" class="btn btn-forest">Solicitar producción</button>
              </form>
            </div>`
          : ''
      }
      ` : ''}

      ${section === 'plan' ? `
      <div class="panel-card" data-tour="emp-cupones-sub">
        <div class="item-card-head">
          <div>
            <h3 style="margin-bottom:4px;">Mi Plan Actual: ${escapeHtml(currentPlan.nombre)} (${currentPlan.esCotizable ? (currentPlan.precioTexto || 'Conversemos') : formatCLP(currentPlan.precioMensual) + ' MENSUAL'})</h3>
            <p class="field-hint" style="margin:0;">${escapeHtml(currentPlan.tagline || currentPlan.beneficios)}</p>
          </div>
          <span class="badge ${subBadgeClass}">${escapeHtml(subStatus)}</span>
        </div>
        <div class="sub-due-row">
          <p style="margin:0;"><strong>Vence:</strong> ${formatDateLabel(sub.fechaVencimiento)} · <strong>0% comisión por reserva</strong> (recibes el 100% de tus reservas).</p>
          <button type="button" class="btn ${necesitaRenovar ? 'btn-primary' : 'btn-outline'} btn-sm" id="btn-sub-goto-pay">${necesitaRenovar ? (subStatus === 'Finalizada' ? 'Volver a suscribirme' : 'Renovar ahora') : 'Renovar o cambiar plan'}</button>
        </div>
        ${
          subStatus === 'En gracia'
            ? `<div class="notice notice-warn" style="margin-bottom:14px;"><strong>⏳ Período de gracia:</strong> tu suscripción venció. Te quedan <strong>${subLc ? subLc.graciaRestante : Store.REFUND_SLAS.graciaSuscripcionDias} día(s)</strong> para regularizar el pago antes de que tu publicación se suspenda. Envía tu comprobante abajo.</div>`
            : subStatus === 'Suspendida por pago'
            ? `<div class="notice" style="margin-bottom:14px; border-color:var(--peligro); background:#fff8f8;"><strong>⛔ Suspendida por falta de pago:</strong> tu publicación está desactivada y no recibe nuevas reservas. Regulariza el pago (envía tu comprobante abajo) para reactivarla. Tus reservas confirmadas siguen vigentes.</div>`
            : ''
        }
        ${
          subStatus === 'Finalizada'
            ? `<div class="notice" style="margin-bottom:12px; border-color:var(--peligro); background:#fff8f8;"><strong>Suscripción finalizada:</strong> diste de baja tu plan y el período terminó, así que tu publicación está inactiva. Envía un comprobante abajo para volver a suscribirte.</div>`
            : `<div class="sub-renew-box" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px; padding:10px 12px; border:1px solid #e0e0e0; border-radius:10px;">
                <label style="display:flex; gap:8px; align-items:center; margin:0; font-size:0.9rem;">
                  <input type="checkbox" id="sub-autorenew" ${sub.autoRenovacion === false ? '' : 'checked'}>
                  <span><strong>Renovación automática</strong> ${sub.autoRenovacion === false ? '· desactivada: mantienes tus beneficios hasta <strong>' + formatDateLabel(sub.fechaVencimiento) + '</strong>' : '· tu plan continúa mes a mes (sin cobros bancarios automáticos)'}</span>
                </label>
                <button type="button" class="btn btn-outline btn-sm" id="btn-sub-baja">Dar de baja mi suscripción</button>
              </div>`
        }
      </div>

      <div class="panel-card" id="sub-pay-card">
        <h3 style="margin:0 0 4px;">Pagar, renovar o cambiar de plan</h3>
        <p class="field-hint" style="margin:0 0 12px;">Transfiere a la cuenta de BioTour y sube el comprobante. Se valida en el día hábil siguiente.</p>
        <div class="bank-card">
          <h4 style="margin-bottom:6px;">Cuenta bancaria BioTour</h4>
          <p style="margin:3px 0;">${escapeHtml(banco.institucion)} · ${escapeHtml(banco.tipoCuenta)} N° <strong>${escapeHtml(banco.numero)}</strong> · RUT ${escapeHtml(banco.rut)}</p>
        </div>

        <form id="form-sub-voucher" class="form-grid-3" style="align-items:end;">
          <div class="field" style="margin-bottom:0;">
            <label for="sub-plan-select">Plan a pagar</label>
            <select id="sub-plan-select">
              ${plans.map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === currentPlan.id ? 'selected' : ''}>${escapeHtml(p.nombre)} — ${p.esCotizable ? (p.precioTexto || 'Conversemos') : formatCLP(p.precioMensual) + '/mes'}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-bottom:0;"><label for="sub-voucher-file">Comprobante</label><input type="file" id="sub-voucher-file" accept="image/*,application/pdf" required></div>
          <button type="submit" class="btn btn-primary">Enviar comprobante</button>
        </form>
      </div>

      <div class="panel-card">
        <h3 style="margin:0 0 12px;">Planes disponibles</h3>
        <div class="notice notice-info" style="margin-bottom:14px; font-size:0.84rem;">
          <strong>Condiciones de suscripción (T&amp;C Prestadores v1.0):</strong> Valores referenciales sujetos a costos fijos de la plataforma. Vigencia mensual con período de gracia de <strong>${Store.REFUND_SLAS.graciaSuscripcionDias} días corridos</strong> tras vencimiento; sin cobros bancarios automáticos no autorizados. Devolución 100% solo de períodos futuros pagados y no iniciados en máx. <strong>${Store.REFUND_SLAS.devolucionSuscripcionDiasHabiles} días hábiles</strong>.
        </div>

        <div class="plans-showcase-grid" style="margin-bottom:16px;">
          ${plans
            .map(
              (p) => `
              <div class="plan-showcase-card ${p.id === currentPlan.id ? 'active' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong>${escapeHtml(p.nombre)}</strong>
                  ${p.id === currentPlan.id ? '<span class="badge badge-ok">Plan actual</span>' : ''}
                </div>
                <div class="plan-showcase-price">${p.esCotizable ? escapeHtml(p.precioTexto || 'Conversemos') : `${formatCLP(p.precioMensual)} <span>MENSUAL</span>`}</div>
                <p class="field-hint" style="margin:4px 0 8px; font-size:0.82rem;">${escapeHtml(p.tagline || p.beneficios)}</p>
                ${
                  Array.isArray(p.beneficiosLista) && p.beneficiosLista.length > 0
                    ? `<ul class="plan-benefits-list">${p.beneficiosLista.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                    : `<div class="field-hint" style="font-size:0.82rem;">${escapeHtml(p.beneficios)}</div>`
                }
              </div>
            `
            )
            .join('')}
        </div>
      </div>
      ` : ''}
    `;

    const reinstForm = document.getElementById('form-emp-reinstatement');
    if (reinstForm) {
      reinstForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await Store.requestReinstatement(emp.id, document.getElementById('emp-reinst-detail').value);
          showToast('Solicitud de reincorporación enviada a BioTour (plazo de resolución: 10 días hábiles).');
          await refreshNotificationBadge();
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }

    const reqForm = document.getElementById('form-req-content');
    if (reqForm) {
      reqForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await Store.addContentDeliverable(emp.id, { mes: 'Próximo ciclo', formato: document.getElementById('cnt-fmt').value, estado: 'Programado', nota: `Solicitado desde ${currentPlan.nombre}.` });
        showToast('Solicitud de contenido registrada.');
        renderEmprendedorPanel();
      });
    }

    const subVoucherForm = document.getElementById('form-sub-voucher');
    if (subVoucherForm) {
      subVoucherForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await Store.submitSubscriptionVoucher(sub.id, document.getElementById('sub-plan-select').value, document.getElementById('sub-voucher-file').files[0]);
          showToast('Comprobante enviado a Catalina Carrasco.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }

    // "Renovar ahora": lleva directo al formulario de pago, junto al aviso de vencimiento
    const gotoPayBtn = document.getElementById('btn-sub-goto-pay');
    if (gotoPayBtn) {
      gotoPayBtn.addEventListener('click', () => {
        const payCard = document.getElementById('sub-pay-card');
        if (!payCard) return;
        payCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        payCard.classList.add('highlight-pulse');
        setTimeout(() => payCard.classList.remove('highlight-pulse'), 1600);
        const sel = document.getElementById('sub-plan-select');
        if (sel) setTimeout(() => sel.focus({ preventScroll: true }), 450);
      });
    }

    const autoRenewChk = document.getElementById('sub-autorenew');
    if (autoRenewChk) {
      autoRenewChk.addEventListener('change', async () => {
        try {
          await Store.setAutoRenewal(sub.id, autoRenewChk.checked);
          showToast(autoRenewChk.checked ? 'Renovación automática activada.' : 'Renovación automática desactivada.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }
    const bajaBtn = document.getElementById('btn-sub-baja');
    if (bajaBtn) {
      bajaBtn.addEventListener('click', async () => {
        const refund = Store.computeSubscriptionRefund(sub.id);
        const msg = refund.monto > 0
          ? `¿Dar de baja tu suscripción? Mantienes los beneficios hasta ${formatDateLabel(sub.fechaVencimiento)}. Se te reembolsarán ${refund.periodosFuturos} período(s) futuro(s) pagado(s): ${formatCLP(refund.monto)} (máx. ${refund.diasHabiles} días hábiles). El período en curso no se reembolsa.`
          : `¿Dar de baja tu suscripción? Mantienes los beneficios hasta ${formatDateLabel(sub.fechaVencimiento)}; al terminar ese período tu publicación quedará inactiva. No hay períodos futuros por reembolsar.`;
        if (!(await showConfirmDialog(msg, { okLabel: 'Dar de baja', danger: true }))) return;
        try {
          await Store.cancelSubscriptionRenewal(sub.id, 'Baja voluntaria del prestador');
          await refreshNotificationBadge();
          showToast('Renovación desactivada. Mantienes los beneficios hasta el fin del período.');
          renderEmprendedorPanel();
        } catch (err) { showToast(err.message, true); }
      });
    }
  }

  /* ========================================================================
     ROL 3: PANEL ADMINISTRATIVO BIOTOUR (CATALINA CARRASCO) — 8 PESTAÑAS
     ======================================================================== */
  async function openBioTourBankModal() {
    const cfg = await Store.getBioTourConfig();
    const b = cfg.banco;
    document.getElementById('bank-config-body').innerHTML = `
      <form id="form-biotour-bank">
        <div class="form-grid-2">
          <div class="field"><label for="bt-bank-inst">Banco *</label><input type="text" id="bt-bank-inst" value="${escapeHtml(b.institucion)}" required></div>
          <div class="field"><label for="bt-bank-tipo">Tipo cuenta *</label><input type="text" id="bt-bank-tipo" value="${escapeHtml(b.tipoCuenta)}" required></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label for="bt-bank-num">Número *</label><input type="text" id="bt-bank-num" value="${escapeHtml(b.numero)}" required></div>
          <div class="field"><label for="bt-bank-rut">RUT *</label><input type="text" id="bt-bank-rut" value="${escapeHtml(b.rut)}" required></div>
        </div>
        <div class="field"><label for="bt-bank-titular">Titular *</label><input type="text" id="bt-bank-titular" value="${escapeHtml(b.titular)}" required></div>
        <div class="field"><label for="bt-bank-mail">Correo *</label><input type="email" id="bt-bank-mail" value="${escapeHtml(b.correoComprobante)}" required></div>
        <button type="submit" class="btn btn-forest btn-block">Guardar cuenta</button>
      </form>
    `;
    document.getElementById('form-biotour-bank').addEventListener('submit', async (e) => {
      e.preventDefault();
      await Store.saveBioTourBank({
        institucion: document.getElementById('bt-bank-inst').value,
        tipoCuenta: document.getElementById('bt-bank-tipo').value,
        numero: document.getElementById('bt-bank-num').value,
        rut: document.getElementById('bt-bank-rut').value,
        titular: document.getElementById('bt-bank-titular').value,
        correoComprobante: document.getElementById('bt-bank-mail').value
      });
      closeModal('modal-bank-config');
      showToast('Cuenta BioTour actualizada.');
      if (appState.activeRole === 'admin') renderAdminPanel();
    });
    openModal('modal-bank-config');
  }

  function setBadgeCount(elId, count) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = String(count);
    el.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  async function computeAdminMetricsAndCounts() {
    const [state, subs, alerts, afiliaciones, ctrAll] = await Promise.all([
      Store.getState(),
      Store.getSubscriptions(),
      Store.getSustainedOneStarAlerts(),
      Store.getAffiliations(),
      Store.getConversionMetrics()
    ]);
    const plans = state.planes;
    const pendingMediaList = state.media.filter((m) => m.estado === 'pendiente');
    const pendingMedia = pendingMediaList.length;
    const confirmedReservas = state.reservas.filter((r) => r.estado === 'Reservado' || r.estado === 'Completada');
    const ventasDirectasPymes = confirmedReservas.reduce((acc, r) => acc + Number(r.totalTransferir || 0), 0);
    const mrr = subs.reduce((acc, s) => {
      if (s.estadoCalculado === 'Activa' || s.estadoCalculado === 'Por vencer') {
        const p = plans.find((x) => x.id === s.planId);
        return acc + (p ? Number(p.precioMensual) || 0 : 0);
      }
      return acc;
    }, 0);
    const activePortadas = (state.destacadosPortada || []).filter((d) => d.activo !== false);
    const portadaRevenue = activePortadas.reduce((acc, d) => acc + (Number(d.montoPagado) || 14990), 0);
    const ingresosBioTour = mrr + portadaRevenue;
    const totalClicks = (ctrAll || []).reduce((acc, c) => acc + (Number(c.clicsUnidad) || 0), 0);
    const globalCtr = totalClicks > 0 ? Math.round((confirmedReservas.length / totalClicks) * 1000) / 10 : 0;
    const activeComunasSet = new Set(
      (state.fichas || [])
        .filter((f) => f.publicada !== false && String(f.estado || '').toLowerCase() !== 'pausado' && String(f.estado || '').toLowerCase() !== 'pausada')
        .map((f) => f.comuna)
        .filter(Boolean)
    );
    const comunasActivas = activeComunasSet.size;
    const pendingSubVouchers = subs.filter((s) => s.estadoCalculado === 'Pendiente de pago').length;
    const expiringOrExpiredSubs = subs.filter((s) => ['Por vencer', 'Vencida', 'En gracia', 'Suspendida por pago'].includes(s.estadoCalculado)).length;
    const directLeads = state.contactosDirectos || [];
    const newDirectLeads = directLeads.filter((d) => d.estado === 'Registrado').length;
    const planesPendingCount = pendingSubVouchers + expiringOrExpiredSubs;
    const pendingAfiList = afiliaciones.filter((a) => a.estado === 'En revisión');
    const pendingAfi = pendingAfiList.length;
    const reviewAlertCount = alerts.length + (state.resenas || []).filter((r) => !r.revisadaAdmin).length;
    const redBadgeCount = pendingAfi + reviewAlertCount;
    const totalHoy = pendingMedia + planesPendingCount + pendingAfi + reviewAlertCount;

    return {
      pendingMedia,
      pendingMediaList,
      confirmedReservasCount: confirmedReservas.length,
      ventasDirectasPymes,
      mrr,
      portadaRevenue,
      ingresosBioTour,
      globalCtr,
      comunasActivas,
      pendingSubVouchers,
      expiringOrExpiredSubs,
      directLeadsCount: directLeads.length,
      newDirectLeads,
      planesPendingCount,
      pendingAfi,
      pendingAfiList,
      reviewAlertCount,
      redBadgeCount,
      alertsCount: alerts.length,
      totalHoy
    };
  }

  function normalizeAdminRoute(tabName) {
    const aliasMap = {
      catalogo: ['calidad', 'moderacion'],
      moderacion: ['calidad', 'moderacion'],
      resenas: ['calidad', 'resenas'],
      ventas: ['pymes', 'directorio'],
      movimientos: ['pymes', 'directorio'],
      afiliaciones: ['pymes', 'afiliaciones'],
      planes: ['comercial', 'suscripciones'],
      derivaciones: ['comercial', 'derivaciones'],
      cupones: ['comercial', 'cupones'],
      cobertura: ['reportes', 'cobertura'],
      red: ['calidad', 'resenas']
    };
    if (aliasMap[tabName]) {
      const [mainTab, subTab] = aliasMap[tabName];
      appState.adminTab = mainTab;
      appState.adminSubTab[mainTab] = subTab;
    } else if (['hoy', 'pymes', 'calidad', 'comercial', 'reportes', 'config'].includes(tabName)) {
      appState.adminTab = tabName;
    } else {
      appState.adminTab = 'hoy';
    }
  }

  async function renderAdminSubShell(container, mainTab, pills, renderSubFn) {
    const activeSub = appState.adminSubTab[mainTab] || pills[0].key;
    appState.adminSubTab[mainTab] = activeSub;
    container.innerHTML = `
      <div class="emp-subtabs" style="margin-bottom:14px;" role="tablist">
        ${pills
          .map(
            (p) => `
            <button type="button" class="emp-subtab-pill ${activeSub === p.key ? 'active' : ''}" data-admin-sub="${p.key}">
              ${escapeHtml(p.label)}${p.badge > 0 ? ` (${p.badge})` : ''}
            </button>
          `
          )
          .join('')}
      </div>
      <div id="admin-sub-content"></div>
    `;
    container.querySelectorAll('[data-admin-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.adminSubTab[mainTab] = btn.getAttribute('data-admin-sub');
        renderAdminPanel();
      });
    });
    const subWrap = document.getElementById('admin-sub-content');
    await renderSubFn(subWrap, activeSub);
  }

  async function renderAdminPanel() {
    const prevActive = document.activeElement;
    const adminView = document.getElementById('view-admin');
    const restoreFocus =
      prevActive &&
      adminView &&
      adminView.contains(prevActive) &&
      prevActive.id &&
      (prevActive.tagName === 'INPUT' || prevActive.tagName === 'TEXTAREA')
        ? {
            id: prevActive.id,
            start: typeof prevActive.selectionStart === 'number' ? prevActive.selectionStart : null,
            end: typeof prevActive.selectionEnd === 'number' ? prevActive.selectionEnd : null
          }
        : null;

    normalizeAdminRoute(appState.adminTab);
    const counts = await computeAdminMetricsAndCounts();
    setBadgeCount('badge-admin-hoy', counts.totalHoy);
    setBadgeCount('badge-admin-pymes', counts.pendingAfi);
    setBadgeCount('badge-admin-calidad', counts.pendingMedia + counts.reviewAlertCount);
    setBadgeCount('badge-admin-comercial', counts.planesPendingCount + counts.newDirectLeads);

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === appState.adminTab);
    });

    const container = document.getElementById('admin-tab-content');
    if (appState.adminTab === 'hoy') {
      await renderAdminHoyTab(container, counts);
    } else if (appState.adminTab === 'pymes') {
      await renderAdminSubShell(
        container,
        'pymes',
        [
          { key: 'directorio', label: 'Listado de negocios', badge: 0 },
          { key: 'afiliaciones', label: 'Nuevas inscripciones', badge: counts.pendingAfi }
        ],
        async (subWrap, sub) => {
          if (sub === 'directorio') await renderAdminMovimientosTab(subWrap);
          else await renderAdminAfiliacionesTab(subWrap);
        }
      );
    } else if (appState.adminTab === 'calidad') {
      await renderAdminSubShell(
        container,
        'calidad',
        [
          { key: 'moderacion', label: 'Aprobar fotos y videos (24 h)', badge: counts.pendingMedia },
          { key: 'resenas', label: 'Reseñas, Regla de calidad y Lista Negra', badge: counts.reviewAlertCount }
        ],
        async (subWrap, sub) => {
          if (sub === 'moderacion') await renderAdminModeracionTab(subWrap);
          else await renderAdminResenasTab(subWrap);
        }
      );
    } else if (appState.adminTab === 'comercial') {
      await renderAdminSubShell(
        container,
        'comercial',
        [
          { key: 'suscripciones', label: 'Suscripciones, Portada y Videos', badge: counts.planesPendingCount },
          { key: 'cupones', label: 'Cupones Globales', badge: 0 },
          { key: 'derivaciones', label: 'Consultas WhatsApp', badge: counts.newDirectLeads }
        ],
        async (subWrap, sub) => {
          if (sub === 'suscripciones') await renderAdminPlanesTab(subWrap);
          else if (sub === 'cupones') await renderAdminCuponesCoberturaTab(subWrap);
          else await renderAdminDerivacionesTab(subWrap);
        }
      );
    } else if (appState.adminTab === 'reportes') {
      await renderAdminCoberturaBitacoraTab(container);
    } else if (appState.adminTab === 'config') {
      await renderAdminConfigTab(container);
    }

    if (restoreFocus && restoreFocus.id) {
      const nextEl = document.getElementById(restoreFocus.id);
      if (nextEl) {
        nextEl.focus({ preventScroll: true });
        if (restoreFocus.start !== null && typeof nextEl.setSelectionRange === 'function') {
          try {
            nextEl.setSelectionRange(restoreFocus.start, restoreFocus.end != null ? restoreFocus.end : restoreFocus.start);
          } catch (_e) { /* ignore non-selectable input types */ }
        }
      }
    }
  }

  async function renderAdminHoyTab(container, counts) {
    const actions = [
      { title: 'Fotos pendientes de aprobación (plazo 24 h)', count: counts.pendingMedia, btnLabel: 'Revisar fotos →', targetTab: 'moderacion', urgent: counts.pendingMedia > 0 },
      { title: 'Alertas de calidad y reseñas por revisar', count: counts.reviewAlertCount, btnLabel: 'Ir a Calidad →', targetTab: 'resenas', urgent: counts.alertsCount > 0 },
      { title: 'Nuevas inscripciones en revisión', count: counts.pendingAfi, btnLabel: 'Revisar solicitudes →', targetTab: 'afiliaciones', urgent: false },
      { title: 'Suscripciones por validar o por vencer', count: counts.planesPendingCount, btnLabel: 'Ir a Comercial →', targetTab: 'planes', urgent: false }
    ];
    const activeActions = actions.filter((a) => a.count > 0);
    const revSvg = renderSvgRevenueBars([
      { label: 'Suscripciones', value: counts.mrr, color: '#4d6d48' },
      { label: 'Portada 15d', value: counts.portadaRevenue, color: '#ed832b' },
      { label: 'Total BioTour', value: counts.ingresosBioTour, color: '#212c02' }
    ]);

    container.innerHTML = `
      <div class="kpi-grid" data-tour="admin-hoy">
        <div class="kpi-card accent">
          <div class="kpi-label">Ingresos propios BioTour (Mes)</div>
          <div class="kpi-value">${formatCLP(counts.ingresosBioTour)}</div>
          <div class="field-hint" style="margin-top:2px;">Planes ${formatCLP(counts.mrr)} + Portada ${formatCLP(counts.portadaRevenue)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Efectividad y Cobertura ${infoTip('Porcentaje de visitas que terminan en reserva y comunas del Biobío con al menos 1 negocio activo.')}</div>
          <div class="kpi-value">${counts.globalCtr}% · ${counts.comunasActivas}/14</div>
          <div class="field-hint" style="margin-top:2px;">Visitas → Reserva · Comunas activas</div>
        </div>
        <div class="kpi-card terracota">
          <div class="kpi-label">Pendientes 24 h y Calidad</div>
          <div class="kpi-value">${counts.pendingMedia} fotos · ${counts.reviewAlertCount} calidad</div>
          <div class="field-hint" style="margin-top:2px;">Inscripciones en revisión: ${counts.pendingAfi}</div>
        </div>
        <div class="kpi-card cielo">
          <div class="kpi-label">Actividad de negocios ${infoTip('Solo muestra cantidad de reservas y consultas WhatsApp. Los montos de ventas privadas de cada PYME nunca se exponen.')}</div>
          <div class="kpi-value">${counts.confirmedReservasCount} reservas · ${counts.directLeadsCount} WhatsApp</div>
          <div class="field-hint" style="margin-top:2px;">Privacidad activa (sin montos privados)</div>
        </div>
      </div>

      <div class="panel-card admin-exec-grid">
        <div class="admin-exec-col">
          <h3 style="margin:0 0 6px;">Ingresos propios BioTour</h3>
          <p class="field-hint" style="margin:0 0 12px;">Suscripciones activas y espacios de Portada 15d.</p>
          ${revSvg}
        </div>
        <div class="admin-exec-col">
          <div class="item-card-head" style="margin-bottom:10px;">
            <h3 style="margin:0;">Cola de urgencias activas</h3>
            <span class="badge ${activeActions.length > 0 ? 'badge-warn' : 'badge-ok'}">${activeActions.length > 0 ? `${activeActions.length} área(s)` : 'Al día'}</span>
          </div>
          ${
            activeActions.length === 0
              ? '<div class="notice notice-ok" style="margin:0;">Todo al día — no hay tareas urgentes pendientes en este momento.</div>'
              : `<div class="flat-alert-list">
                  ${activeActions
                    .map(
                      (a) => `
                      <div class="flat-alert-row ${a.urgent ? 'is-urgent' : ''}">
                        <div>
                          <strong>${escapeHtml(a.title)}</strong>
                          <span class="badge ${a.urgent ? 'badge-cupon' : 'badge-cielo'}" style="margin-left:8px;">${a.count}</span>
                        </div>
                        <button type="button" class="btn ${a.urgent ? 'btn-primary' : 'btn-outline'} btn-xs" data-jump-admin="${a.targetTab}">${escapeHtml(a.btnLabel)}</button>
                      </div>
                    `
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;

    container.querySelectorAll('[data-jump-admin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        normalizeAdminRoute(btn.getAttribute('data-jump-admin'));
        renderAdminPanel();
      });
    });
  }

  async function renderAdminModeracionTab(container) {
    const [allMedia, fichas] = await Promise.all([Store.getAllMedia(), Store.getFichas({ includePaused: true })]);
    const getFichaName = (fid) => { const f = fichas.find((x) => x.id === fid); return f ? f.titulo : fid; };
    const viewMode = appState.adminFilters.modViewMode || 'preview';
    const searchQ = (appState.adminFilters.modSearch || '').trim().toLowerCase();
    const matchesSearch = (m) => {
      if (!searchQ) return true;
      return `${m.titulo || ''} ${getFichaName(m.fichaId)} ${m.seccionGaleria || ''}`.toLowerCase().includes(searchQ);
    };

    const pending = allMedia.filter((m) => m.estado === 'pendiente' && matchesSearch(m));
    const histFilter = appState.adminFilters.modHistoryFilter;
    const histGroup = appState.adminFilters.modHistGroupBy || 'none';
    const reviewed = allMedia.filter((m) => m.estado !== 'pendiente' && (histFilter === 'todos' || m.estado === histFilter) && matchesSearch(m));
    const reviewedPg = paginateSlice(reviewed, 'modHistPage', 'modHistPageSize');
    const renderRevRow = (m) => {
      const isIdb = m.src && m.src.startsWith('idb:');
      const attr = isIdb ? `data-idb-key="${escapeHtml(m.blobKey)}"` : `src="${escapeHtml(m.src)}"`;
      return `
        <tr>
          ${
            viewMode === 'preview'
              ? `<td><div class="sheet-thumb" data-mod-preview="${escapeHtml(m.id)}" title="Ampliar">${
                  m.tipo === 'video' ? `<video preload="metadata" ${attr}></video>` : `<img ${attr} alt="${escapeHtml(m.titulo)}">`
                }</div></td>`
              : ''
          }
          <td><strong>${escapeHtml(m.titulo)}</strong></td>
          <td>${escapeHtml(getFichaName(m.fichaId))}</td>
          <td><span class="badge badge-bosque">${escapeHtml(Store.getSeccionGaleriaLabel(m.seccionGaleria))}</span></td>
          <td><span class="badge ${m.estado === 'aprobado' ? 'badge-ok' : 'badge-danger'}">${escapeHtml(m.estado)}</span></td>
          <td>
            <div class="sheet-actions">
              <button type="button" class="btn btn-outline btn-xs" data-mod-preview="${escapeHtml(m.id)}">Ver</button>
              <button type="button" class="btn btn-dark btn-xs" data-mod-revert="${escapeHtml(m.id)}">Volver a pendiente</button>
              <button type="button" class="btn btn-danger btn-xs" data-mod-delete="${escapeHtml(m.id)}">Eliminar</button>
            </div>
          </td>
        </tr>
      `;
    };
    let reviewedTbody = '';
    if (reviewedPg.items.length === 0) {
      reviewedTbody = `<tr><td colspan="${viewMode === 'preview' ? 6 : 5}" class="field-hint" style="text-align:center; padding:16px;">Sin archivos revisados para este filtro.</td></tr>`;
    } else if (histGroup === 'none') {
      reviewedTbody = reviewedPg.items.map(renderRevRow).join('');
    } else {
      const rGroups = {};
      reviewedPg.items.forEach((m) => {
        const gk = histGroup === 'ficha' ? getFichaName(m.fichaId) : (m.estado === 'aprobado' ? 'Aprobados' : 'Rechazados');
        if (!rGroups[gk]) rGroups[gk] = [];
        rGroups[gk].push(m);
      });
      reviewedTbody = Object.entries(rGroups)
        .map(([gl, arr]) => `<tr class="sheet-group-row"><td colspan="${viewMode === 'preview' ? 6 : 5}"><strong>${escapeHtml(gl)}</strong> <span class="field-hint">(${arr.length})</span></td></tr>` + arr.map(renderRevRow).join(''))
        .join('');
    }

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-moderacion">
        <div class="sheet-toolbar">
          <input type="search" id="mod-search-input" class="sheet-search" value="${escapeHtml(appState.adminFilters.modSearch || '')}" placeholder="Buscar por título, emprendimiento o etiqueta...">
          <div class="sheet-view-toggle" role="group" aria-label="Modo de visualización">
            <button type="button" class="btn btn-xs ${viewMode === 'preview' ? 'btn-forest' : 'btn-outline'}" data-mod-view="preview">Con vista previa</button>
            <button type="button" class="btn btn-xs ${viewMode === 'table' ? 'btn-forest' : 'btn-outline'}" data-mod-view="table">Solo tabla</button>
          </div>
        </div>

        <section class="panel-section-flat" style="padding-top:10px;">
          <div class="item-card-head" style="margin-bottom:10px;">
            <h3 style="margin:0;">Pendientes de moderación (${pending.length} · plazo 24 h)</h3>
          </div>
          ${
            pending.length === 0
              ? '<div class="notice" style="margin:0;">No hay archivos pendientes para este filtro.</div>'
              : `<div class="table-wrap">
                  <table class="sheet-table">
                    <thead>
                      <tr>
                        ${viewMode === 'preview' ? '<th>Vista</th>' : ''}
                        <th>Título</th>
                        <th>Emprendimiento</th>
                        <th>Categoría</th>
                        <th>Plazo 24 h</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${pending
                        .map((m) => {
                          const sla = Store.getMediaSlaInfo(m);
                          const isIdb = m.src && m.src.startsWith('idb:');
                          const attr = isIdb ? `data-idb-key="${escapeHtml(m.blobKey)}"` : `src="${escapeHtml(m.src)}"`;
                          return `
                            <tr>
                              ${
                                viewMode === 'preview'
                                  ? `<td><div class="sheet-thumb" data-mod-preview="${escapeHtml(m.id)}" title="Ampliar">${
                                      m.tipo === 'video' ? `<video preload="metadata" ${attr}></video>` : `<img ${attr} alt="${escapeHtml(m.titulo)}">`
                                    }</div></td>`
                                  : ''
                              }
                              <td><strong>${escapeHtml(m.titulo)}</strong></td>
                              <td>${escapeHtml(getFichaName(m.fichaId))}</td>
                              <td><span class="badge badge-bosque">${escapeHtml(Store.getSeccionGaleriaLabel(m.seccionGaleria))}</span></td>
                              <td><span class="badge ${sla.expired ? 'badge-danger' : 'badge-warn'}">${escapeHtml(sla.label)}</span></td>
                              <td>
                                <div class="sheet-actions">
                                  <button type="button" class="btn btn-outline btn-xs" data-mod-preview="${escapeHtml(m.id)}">Ver</button>
                                  <button type="button" class="btn btn-forest btn-xs" data-mod-approve="${escapeHtml(m.id)}">Aprobar</button>
                                  <button type="button" class="btn btn-outline btn-xs" data-mod-reject="${escapeHtml(m.id)}">Rechazar</button>
                                  <button type="button" class="btn btn-danger btn-xs" data-mod-delete="${escapeHtml(m.id)}">Eliminar</button>
                                </div>
                              </td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>`
          }
        </section>

        <section class="panel-section-flat">
          <div class="item-card-head" style="margin-bottom:10px; gap:8px; flex-wrap:wrap;">
            <h3 style="margin:0;">Historial revisado (${reviewed.length})</h3>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <select id="mod-hist-group" class="sheet-select" aria-label="Agrupar historial revisado">
                <option value="none" ${histGroup === 'none' ? 'selected' : ''}>Sin agrupar</option>
                <option value="ficha" ${histGroup === 'ficha' ? 'selected' : ''}>Agrupar por Emprendimiento</option>
                <option value="estado" ${histGroup === 'estado' ? 'selected' : ''}>Agrupar por Estado</option>
              </select>
              <select id="mod-hist-filter" class="sheet-select" aria-label="Filtrar estado historial">
                <option value="todos" ${histFilter === 'todos' ? 'selected' : ''}>Todos los estados</option>
                <option value="aprobado" ${histFilter === 'aprobado' ? 'selected' : ''}>Aprobados</option>
                <option value="rechazado" ${histFilter === 'rechazado' ? 'selected' : ''}>Rechazados</option>
              </select>
            </div>
          </div>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead>
                <tr>
                  ${viewMode === 'preview' ? '<th>Vista</th>' : ''}
                  <th>Título</th>
                  <th>Emprendimiento</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>${reviewedTbody}</tbody>
            </table>
          </div>
          ${renderPaginationBar(reviewedPg, 'mod-hist')}
        </section>
      </div>
    `;

    await hydrateIdbMedia(container);

    const modSearch = document.getElementById('mod-search-input');
    if (modSearch) {
      modSearch.addEventListener('input', (e) => {
        appState.adminFilters.modSearch = e.target.value;
        renderAdminPanel();
      });
    }
    container.querySelectorAll('[data-mod-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.adminFilters.modViewMode = btn.getAttribute('data-mod-view');
        renderAdminPanel();
      });
    });
    const modHistGroupEl = document.getElementById('mod-hist-group');
    if (modHistGroupEl) {
      modHistGroupEl.addEventListener('change', (e) => {
        appState.adminFilters.modHistGroupBy = e.target.value;
        appState.adminFilters.modHistPage = 1;
        renderAdminPanel();
      });
    }
    document.getElementById('mod-hist-filter').addEventListener('change', (e) => {
      appState.adminFilters.modHistoryFilter = e.target.value;
      appState.adminFilters.modHistPage = 1;
      renderAdminPanel();
    });
    bindPaginationEvents('mod-hist', 'modHistPage', 'modHistPageSize');
    container.querySelectorAll('[data-mod-preview]').forEach((btn) => btn.addEventListener('click', () => {
      const item = allMedia.find((m) => m.id === btn.getAttribute('data-mod-preview'));
      if (item) openFilePreview(item.titulo, item);
    }));
    container.querySelectorAll('[data-mod-approve]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-mod-approve');
      await Store.moderateMedia(id, 'aprobado');
      showUndoToast('Archivo aprobado.', async () => {
        await Store.moderateMedia(id, 'pendiente');
        await refreshNotificationBadge();
        renderAdminPanel();
      });
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-mod-reject]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-mod-reject');
      await Store.moderateMedia(id, 'rechazado', 'No cumple estándares visuales BioTour');
      showUndoToast('Archivo rechazado.', async () => {
        await Store.moderateMedia(id, 'pendiente');
        await refreshNotificationBadge();
        renderAdminPanel();
      });
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-mod-revert]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.moderateMedia(btn.getAttribute('data-mod-revert'), 'pendiente');
      showToast('Moderación revertida a pendiente.');
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-mod-delete]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog('¿Eliminar definitivamente este archivo multimedia? Esta acción no se puede deshacer.', { okLabel: 'Sí, eliminar', danger: true });
      if (!ok) return;
      await Store.deleteMedia(btn.getAttribute('data-mod-delete'), 'Admin BioTour (Catalina Carrasco)');
      showToast('Archivo eliminado del sistema.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
  }

  async function renderAdminMovimientosTab(container) {
    const [emps, fichasAll, reservas, subs, plans, allContacts, ctrMetrics] = await Promise.all([
      Store.getEmprendedores(),
      Store.getFichas({ includePaused: true }),
      Store.getReservas(),
      Store.getSubscriptions(),
      Store.getPlans(),
      Store.getDirectContacts(),
      Store.getConversionMetrics()
    ]);

    const fState = appState.adminFilters;
    const q = (fState.dirSearch || '').trim().toLowerCase();
    const fComuna = fState.dirComunaFilter || 'Todas';
    const fPlan = fState.dirPlanFilter || 'Todos';
    const fTipo = fState.dirTipoFilter || 'Todos';
    const fGroup = fState.dirGroupBy || 'none';
    const fPeriod = fState.dirPeriod || 'all';

    const confirmadas = reservas.filter(
      (r) => (r.estado === 'Reservado' || r.estado === 'Completada') && matchesPeriodFilter(r.creadaEn || r.fechaInicio, fPeriod)
    );

    const allRows = emps.map((emp) => {
      const ficha = fichasAll.find((f) => f.emprendedorId === emp.id) || null;
      const empConfirmed = confirmadas.filter((r) => r.emprendedorId === emp.id);
      const empLeads = allContacts.filter((c) => c.emprendedorId === emp.id && matchesPeriodFilter(c.fecha || c.creadoEn, fPeriod));
      const sub = subs.find((s) => s.emprendedorId === emp.id);
      const plan = plans.find((p) => p.id === (sub && sub.planId)) || plans[0];
      const ctr = ctrMetrics.find((m) => m.emprendedorId === emp.id) || { vistasFicha: 0, clicsUnidad: 0, reservasConfirmadas: empConfirmed.length, ctrClicReserva: 0 };
      const isFormal = global.BioTourFormalizacion ? global.BioTourFormalizacion.isFormalizedBusiness(emp) : emp.rutTipo === 'empresa';
      const uIni = Number(emp.unidadesIniciales || 1);
      const uAct = Number(emp.unidadesActuales || Math.max(uIni, 1));
      return {
        emp,
        ficha,
        plan,
        planPrecio: plan ? Number(plan.precioMensual) || 0 : 0,
        empConfirmed,
        totalLeads: empLeads.length,
        ctr,
        isFormal,
        tipoLabel: isFormal ? 'Empresa' : 'Vitrina',
        uIni,
        uAct,
        crecimientoTxt: uAct > uIni ? `${uIni} → ${uAct} (+${uAct - uIni})` : `${uAct} un.`
      };
    });

    const filteredRows = allRows.filter((r) => {
      if (q) {
        const hay = `${r.emp.nombreComercial} ${r.emp.titular || ''} ${r.emp.comuna || ''} ${r.plan.nombre}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (fComuna !== 'Todas' && r.emp.comuna !== fComuna) return false;
      if (fPlan !== 'Todos' && r.plan.id !== fPlan) return false;
      if (fTipo === 'empresa' && !r.isFormal) return false;
      if (fTipo === 'vitrina' && r.isFormal) return false;
      return true;
    });

    const formalCount = allRows.filter((r) => r.isFormal).length;
    const vitrinaCount = allRows.length - formalCount;
    const planSegments = plans.map((p, idx) => ({
      label: p.codigo || p.nombre,
      value: allRows.filter((r) => r.plan.id === p.id).length,
      color: ['#7bacca', '#4d6d48', '#ed832b'][idx % 3]
    }));

    const renderRowHtml = (row) => {
      const f = row.ficha;
      const isPub = !f || f.publicada !== false;
      const isDest = Boolean(f && f.destacado);
      return `
        <tr>
          <td>
            <strong>${escapeHtml(row.emp.nombreComercial)}</strong>
            <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(row.emp.titular || '')}</div>
          </td>
          <td>${escapeHtml(row.emp.comuna || '—')}</td>
          <td><span class="badge ${row.isFormal ? 'badge-ok' : 'badge-cielo'}">${row.isFormal ? 'Reservas online' : 'Solo WhatsApp'}</span></td>
          <td>${escapeHtml(row.plan.codigo || row.plan.nombre)}</td>
          <td><strong>${escapeHtml(row.crecimientoTxt)}</strong></td>
          <td>${row.empConfirmed.length} res. · ${row.ctr.ctrClicReserva}%</td>
          <td>
            <span class="badge ${isPub ? 'badge-ok' : 'badge-danger'}">${isPub ? 'Publicada' : 'Pausada'}</span>
            ${isDest ? '<span class="badge badge-cupon" style="margin-left:4px;">Destacado</span>' : ''}
          </td>
          <td>
            <div class="sheet-actions">
              <button type="button" class="btn btn-outline btn-xs" data-adm-pyme-360="${escapeHtml(row.emp.id)}">Ver detalle</button>
              ${f ? `<button type="button" class="btn btn-outline btn-xs" data-dir-toggle-pub="${escapeHtml(f.id)}">${isPub ? 'Pausar' : 'Publicar'}</button>` : ''}
              ${f ? `<button type="button" class="btn btn-outline btn-xs" data-dir-toggle-dest="${escapeHtml(f.id)}">${isDest ? 'Quitar destacado' : 'Destacar'}</button>` : ''}
              <button type="button" class="btn ${row.isFormal ? 'btn-outline' : 'btn-forest'} btn-xs" data-dir-toggle-formal="${escapeHtml(row.emp.id)}" data-dir-is-emp="${row.isFormal ? '1' : '0'}">${row.isFormal ? 'Pasar a Vitrina' : '✓ Formalizar (SII)'}</button>
              <button type="button" class="btn btn-forest btn-xs" data-impact-report="${escapeHtml(row.emp.id)}">Mensaje resumen</button>
            </div>
          </td>
        </tr>
      `;
    };

    const dirPg = paginateSlice(filteredRows, 'dirPage', 'dirPageSize');
    let tbodyHtml = '';
    if (dirPg.items.length === 0) {
      tbodyHtml = `<tr><td colspan="8" style="text-align:center; padding:22px;" class="field-hint">Sin emprendimientos para los filtros actuales. <button type="button" class="link-btn" id="btn-dir-clear-filters">Limpiar filtros</button></td></tr>`;
    } else if (fGroup === 'none') {
      tbodyHtml = dirPg.items.map(renderRowHtml).join('');
    } else {
      const groups = {};
      dirPg.items.forEach((r) => {
        const gKey = fGroup === 'comuna' ? (r.emp.comuna || 'Sin comuna') : fGroup === 'plan' ? r.plan.nombre : r.tipoLabel;
        if (!groups[gKey]) groups[gKey] = [];
        groups[gKey].push(r);
      });
      tbodyHtml = Object.entries(groups)
        .sort((a, b) => b[1].length - a[1].length)
        .map(
          ([gLabel, items]) =>
            `<tr class="sheet-group-row"><td colspan="8"><strong>${escapeHtml(gLabel)}</strong> <span class="field-hint">(${items.length})</span></td></tr>` +
            items.map(renderRowHtml).join('')
        )
        .join('');
    }

    const impactRows = allRows;

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-movimientos">
        <div class="admin-charts-strip">
          <div>
            <h4 style="margin:0 0 8px;">Formalización tributaria</h4>
            ${renderSvgDonutChart(
              [
                { label: 'Empresa (Reservas + IVA)', value: formalCount, color: '#4d6d48' },
                { label: 'Vitrina (Solo WhatsApp)', value: vitrinaCount, color: '#7bacca' }
              ],
              allRows.length,
              'PYMEs'
            )}
          </div>
          <div>
            <h4 style="margin:0 0 8px;">Distribución por Plan</h4>
            ${renderSvgDonutChart(planSegments, allRows.length, 'Negocios')}
          </div>
        </div>

        <div class="sheet-toolbar" style="margin-top:14px;">
          <input type="search" id="dir-search" class="sheet-search" value="${escapeHtml(fState.dirSearch || '')}" placeholder="Buscar PYME, titular o comuna...">
          <select id="dir-f-comuna-sel" class="sheet-select" aria-label="Filtrar por comuna">
            <option value="Todas">Todas las comunas</option>
            ${Store.COMUNAS_BIOBIO.map((c) => `<option value="${escapeHtml(c)}" ${fComuna === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
          <select id="dir-f-plan-sel" class="sheet-select" aria-label="Filtrar por plan">
            <option value="Todos">Todos los planes</option>
            ${plans.map((p) => `<option value="${escapeHtml(p.id)}" ${fPlan === p.id ? 'selected' : ''}>${escapeHtml(p.codigo || p.nombre)}</option>`).join('')}
          </select>
          <select id="dir-f-tipo-sel" class="sheet-select" aria-label="Filtrar por formalización">
            <option value="Todos" ${fTipo === 'Todos' ? 'selected' : ''}>Empresa y Vitrina</option>
            <option value="empresa" ${fTipo === 'empresa' ? 'selected' : ''}>Solo Empresa (IVA)</option>
            <option value="vitrina" ${fTipo === 'vitrina' ? 'selected' : ''}>Solo Vitrina (WA)</option>
          </select>
          <select id="dir-group-sel" class="sheet-select" aria-label="Agrupar filas">
            <option value="none" ${fGroup === 'none' ? 'selected' : ''}>Sin agrupar</option>
            <option value="comuna" ${fGroup === 'comuna' ? 'selected' : ''}>Agrupar por Comuna</option>
            <option value="plan" ${fGroup === 'plan' ? 'selected' : ''}>Agrupar por Plan</option>
            <option value="tipo" ${fGroup === 'tipo' ? 'selected' : ''}>Agrupar por Tipo</option>
          </select>
          <select id="dir-period-sel" class="sheet-select" aria-label="Filtrar período">
            <option value="all" ${fPeriod === 'all' ? 'selected' : ''}>Todo el período</option>
            <option value="30d" ${fPeriod === '30d' ? 'selected' : ''}>Últimos 30 días</option>
            <option value="90d" ${fPeriod === '90d' ? 'selected' : ''}>Últimos 3 meses</option>
          </select>
          <button type="button" class="btn btn-forest btn-xs" id="btn-export-pymes-csv" ${filteredRows.length === 0 ? 'disabled' : ''}>
            &#128196; Exportar Excel (${filteredRows.length})
          </button>
        </div>

        <div class="table-wrap">
          <table class="sheet-table">
            <thead>
              <tr>
                <th>Emprendimiento</th>
                <th>Comuna</th>
                <th>Formalización ${infoTip('Empresas con Inicio de Actividades aceptan reservas online e IVA; sin formalizar operan solo como vitrina WhatsApp.')}</th>
                <th>Plan</th>
                <th>Capacidad ${infoTip('Muestra cuántas unidades/cabañas tenía el negocio al entrar y cuántas tiene hoy (crecimiento en BioTour).')}</th>
                <th>Actividad ${infoTip('Reservas confirmadas y % de visitantes que reservaron tras abrir esta ficha.')}</th>
                <th>Estado ${infoTip('Destacar resalta el negocio gratis dentro del catálogo; es independiente del espacio pagado en Portada.')}</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>${tbodyHtml}</tbody>
          </table>
        </div>
        ${renderPaginationBar(dirPg, 'dir')}
      </div>
    `;

    document.getElementById('dir-search').addEventListener('input', (e) => { fState.dirSearch = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    document.getElementById('dir-f-comuna-sel').addEventListener('change', (e) => { fState.dirComunaFilter = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    document.getElementById('dir-f-plan-sel').addEventListener('change', (e) => { fState.dirPlanFilter = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    document.getElementById('dir-f-tipo-sel').addEventListener('change', (e) => { fState.dirTipoFilter = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    document.getElementById('dir-group-sel').addEventListener('change', (e) => { fState.dirGroupBy = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    document.getElementById('dir-period-sel').addEventListener('change', (e) => { fState.dirPeriod = e.target.value; fState.dirPage = 1; renderAdminPanel(); });
    bindPaginationEvents('dir', 'dirPage', 'dirPageSize');

    const clearBtn = document.getElementById('btn-dir-clear-filters');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        fState.dirSearch = '';
        fState.dirComunaFilter = 'Todas';
        fState.dirPlanFilter = 'Todos';
        fState.dirTipoFilter = 'Todos';
        fState.dirGroupBy = 'none';
        fState.dirPeriod = 'all';
        renderAdminPanel();
      });
    }

    document.getElementById('btn-export-pymes-csv').addEventListener('click', () => {
      exportSheetToCsv(
        `biotour-emprendimientos-${fPeriod}.csv`,
        ['Emprendimiento', 'Titular', 'Comuna', 'Formalización', 'Plan', 'Unidades Iniciales', 'Unidades Actuales', 'Reservas Confirmadas', 'CTR (%)', 'Estado Portal'],
        filteredRows.map((r) => [
          r.emp.nombreComercial,
          r.emp.titular || '',
          r.emp.comuna || '',
          r.isFormal ? 'Empresa (Reservas + IVA)' : 'Vitrina (Solo WhatsApp)',
          r.plan.nombre,
          r.uIni,
          r.uAct,
          r.empConfirmed.length,
          r.ctr.ctrClicReserva,
          !r.ficha || r.ficha.publicada !== false ? 'Publicada' : 'Pausada'
        ])
      );
    });

    container.querySelectorAll('[data-dir-toggle-pub]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const fid = btn.getAttribute('data-dir-toggle-pub');
        await Store.toggleFichaFlag(fid, 'publicada');
        showUndoToast('Estado de publicación actualizado.', async () => {
          await Store.toggleFichaFlag(fid, 'publicada');
          renderAdminPanel();
        });
        renderAdminPanel();
      });
    });

    container.querySelectorAll('[data-dir-toggle-dest]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const fid = btn.getAttribute('data-dir-toggle-dest');
        await Store.toggleFichaFlag(fid, 'destacado');
        showUndoToast('Destacado del catálogo actualizado.', async () => {
          await Store.toggleFichaFlag(fid, 'destacado');
          renderAdminPanel();
        });
        renderAdminPanel();
      });
    });

    container.querySelectorAll('[data-dir-toggle-formal]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const eid = btn.getAttribute('data-dir-toggle-formal');
        const currentlyFormal = btn.getAttribute('data-dir-is-emp') === '1';
        const targetE = emps.find((x) => x.id === eid);
        const msg = currentlyFormal
          ? `¿Pasar a "${(targetE && targetE.nombreComercial) || eid}" a Modo Vitrina (solo WhatsApp, sin reservas online)?`
          : `¿Confirmas que "${(targetE && targetE.nombreComercial) || eid}" acreditó Inicio de Actividades en el SII? Se habilitarán reservas online y pagos con IVA.`;
        const ok = await showConfirmDialog(msg, { okLabel: currentlyFormal ? 'Pasar a Vitrina' : 'Sí, formalizar Empresa', danger: currentlyFormal });
        if (!ok) return;
        await Store.setEmprendedorFormalizacion(eid, !currentlyFormal);
        showToast(currentlyFormal ? 'Emprendimiento pasado a Modo Vitrina (WhatsApp).' : '¡Formalización SII aprobada! Reservas online habilitadas.');
        renderAdminPanel();
      });
    });

    container.querySelectorAll('[data-adm-pyme-360]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const empIdTarget = btn.getAttribute('data-adm-pyme-360');
        const row = impactRows.find((r) => r.emp.id === empIdTarget);
        if (!row) return;
        const [stateSnap, allFichas, allReviews, allMedia] = await Promise.all([
          Store.getState(),
          Store.getFichas({ includePaused: true }),
          Store.getReviews(),
          Store.getAllMedia()
        ]);
        const f = allFichas.find((x) => x.emprendedorId === row.emp.id);
        const units = f && Array.isArray(f.unidades) ? f.unidades : [];
        const revs = f ? allReviews.filter((rv) => rv.fichaId === f.id) : [];
        const avgRev = revs.length > 0 ? (revs.reduce((a, b) => a + Number(b.calificacion || 0), 0) / revs.length).toFixed(1) : 'Sin reseñas';
        const waDigits = String(row.emp.whatsapp || row.emp.telefono || '56982004410').replace(/\D/g, '');
        const caps = Store.getEntrepreneurCapabilities(stateSnap, row.emp.id);
        const empMedia = f ? allMedia.filter((m) => m.fichaId === f.id) : [];
        const empPhotos = empMedia.filter((m) => m.tipo !== 'video').length;
        const empVideos = empMedia.filter((m) => m.tipo === 'video').length;
        const hitPhotos = empPhotos >= caps.maxFotos;
        const hitVideos = caps.maxVideos > 0 && empVideos >= caps.maxVideos;
        const hitUnits = units.length >= caps.maxUnidades;
        const anyLimitHit = hitPhotos || hitVideos || hitUnits;

        document.getElementById('email-title').textContent = `Ficha 360° — ${row.emp.nombreComercial}`;
        document.getElementById('email-body').innerHTML = `
          <div class="pyme-360-grid">
            <div class="pyme-360-box">
              <strong>Titular y Contacto</strong>
              <div>${escapeHtml(row.emp.titular || '—')}</div>
              <div>RUT: ${escapeHtml((row.emp.banco && row.emp.banco.rut) || '—')}</div>
              <div>Comuna: ${escapeHtml(row.emp.comuna || '—')}</div>
              <div>Correo: ${escapeHtml(row.emp.email || (row.emp.banco && row.emp.banco.correoComprobante) || '—')}</div>
            </div>
            <div class="pyme-360-box">
              <strong>Plan y Estado</strong>
              <div>Plan: <strong>${escapeHtml(row.plan.nombre)}</strong> (${formatCLP(row.planPrecio)}/mes)</div>
              <div>Suscripción: <strong>${escapeHtml(caps.estadoSub || 'Activa')}</strong> · Ficha: ${f && f.publicada !== false ? 'Publicada' : 'Pausada'}</div>
              <div>Calificación: <strong>${escapeHtml(String(avgRev))}</strong> (${revs.length})</div>
              <div>Reservas confirmadas: <strong>${row.empConfirmed.length}</strong> (montos privados protegidos)</div>
            </div>
            <div class="pyme-360-box">
              <strong>Consumo y Topes del Plan ${anyLimitHit ? '<span class="badge badge-danger" style="margin-left:4px;">Límite alcanzado</span>' : '<span class="badge badge-ok" style="margin-left:4px;">Dentro de cuota</span>'}</strong>
              <div>Fotos: <strong>${empPhotos} / ${caps.maxFotos}</strong> ${hitPhotos ? '<span class="badge badge-warn">Tope</span>' : ''}</div>
              <div>Videos: <strong>${empVideos} / ${caps.maxVideos}</strong> ${caps.maxVideos === 0 ? '<span class="badge">No incluido</span>' : hitVideos ? '<span class="badge badge-warn">Tope</span>' : ''}</div>
              <div>Modalidades: <strong>${units.length} / ${caps.maxUnidades}</strong> ${hitUnits ? '<span class="badge badge-warn">Tope</span>' : ''}</div>
              <div class="field-hint" style="margin-top:4px;">Si alcanza el tope, puedes cambiar su plan en <em>Comercial → Suscripciones</em> o ajustar topes en <em>Configuración</em>.</div>
            </div>
            <div class="pyme-360-box">
              <strong>Cuenta Bancaria</strong>
              <div>${escapeHtml((row.emp.banco && row.emp.banco.institucion) || '—')} (${escapeHtml((row.emp.banco && row.emp.banco.tipoCuenta) || '—')})</div>
              <div>N°: <strong>${escapeHtml((row.emp.banco && row.emp.banco.numero) || '—')}</strong></div>
              <div>Titular: ${escapeHtml((row.emp.banco && row.emp.banco.titular) || '—')}</div>
            </div>
          </div>
          <h4 style="margin:8px 0;">Oferta publicada (${units.length} unidad(es))</h4>
          <div class="item-list" style="margin-bottom:14px;">
            ${
              units.length === 0
                ? '<div class="field-hint">Sin unidades configuradas.</div>'
                : units
                    .map(
                      (u) => `<div class="item-card" style="padding:10px 12px;">
                        <div class="item-card-head">
                          <strong>${escapeHtml(u.nombre)}</strong>
                          <span class="badge ${u.tipo === 'experiencia' ? 'badge-cielo' : 'badge-bosque'}">${u.tipo === 'experiencia' ? 'Experiencia' : 'Hospedaje'}</span>
                        </div>
                        <div class="field-hint">${formatCLP(u.precioBase)} ${u.porPersona ? '/ persona' : u.tipo === 'experiencia' ? '/ servicio' : '/ noche'} · Hasta ${u.capacidad} pers. · Cupos: ${u.stock || 1}</div>
                      </div>`
                    )
                    .join('')
            }
          </div>
          <a href="https://wa.me/${waDigits}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">Contactar por WhatsApp</a>
        `;
        openModal('modal-email');
      });
    });

    container.querySelectorAll('[data-impact-report]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = impactRows.find((r) => r.emp.id === btn.getAttribute('data-impact-report'));
        if (!row) return;
        const uIni = Number(row.emp.unidadesIniciales || 1);
        const uAct = Number(row.emp.unidadesActuales || Math.max(uIni, 1));
        const msg = [
          `Hola ${row.emp.titular} (${row.emp.nombreComercial}),`,
          `Reporte mensual de impacto BioTour (${row.emp.comuna}):`,
          `• Crecimiento operativo: ${uIni} → ${uAct} unidad(es)`,
          `• Reservas confirmadas: ${row.empConfirmed.length}`,
          `• Conversión de clics a reserva: ${row.ctr.ctrClicReserva}% (${row.ctr.clicsUnidad} clics / ${row.ctr.vistasFicha} vistas)`,
          `• Plan activo: ${row.plan.nombre}`,
          `Saludos, Catalina Carrasco — BioTour`
        ].join('\n');
        document.getElementById('email-title').textContent = `Reporte de Impacto — ${row.emp.nombreComercial}`;
        document.getElementById('email-body').innerHTML = `
          <pre style="white-space:pre-wrap; font-family:inherit; background:var(--crema-suave); padding:14px; border-radius:10px; border:1px solid var(--borde);">${escapeHtml(msg)}</pre>
          <button type="button" class="btn btn-whatsapp btn-block" id="btn-copy-imp">Copiar reporte</button>
        `;
        document.getElementById('btn-copy-imp').addEventListener('click', () => copyToClipboard(msg, 'Reporte copiado.'));
        openModal('modal-email');
      });
    });
  }

  async function renderAdminDerivacionesTab(container) {
    const [emps, filteredContacts] = await Promise.all([
      Store.getEmprendedores(),
      Store.getDirectContacts({
        comuna: appState.adminFilters.dirComuna,
        emprendedorId: appState.adminFilters.dirEmp,
        canal: appState.adminFilters.dirCanal
      })
    ]);

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-derivaciones">
        <h3>Consultas canalizadas vía WhatsApp Oficial BioTour (${filteredContacts.length})</h3>
        <p class="field-hint" style="margin-top:0;">Todas las consultas desde fichas llegan al canal oficial de BioTour (+56 9 8200 4410) para trazabilidad y acompañamiento.</p>
        <div class="form-grid-3" style="margin-bottom:14px;">
          <div class="field" style="margin-bottom:0;">
            <label for="dir-f-comuna">Comuna</label>
            <select id="dir-f-comuna">
              <option value="Todas">Todas</option>
              ${Store.COMUNAS_BIOBIO.map((c) => `<option value="${escapeHtml(c)}" ${appState.adminFilters.dirComuna === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-bottom:0;">
            <label for="dir-f-emp">Emprendimiento consultado</label>
            <select id="dir-f-emp">
              <option value="Todos">Todos</option>
              ${emps.map((e) => `<option value="${escapeHtml(e.id)}" ${appState.adminFilters.dirEmp === e.id ? 'selected' : ''}>${escapeHtml(e.nombreComercial)}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-bottom:0;">
            <label for="dir-f-canal">Canal</label>
            <select id="dir-f-canal">
              <option value="Todos" ${appState.adminFilters.dirCanal === 'Todos' ? 'selected' : ''}>Todos</option>
              <option value="WhatsApp" ${appState.adminFilters.dirCanal === 'WhatsApp' ? 'selected' : ''}>WhatsApp</option>
              <option value="Teléfono" ${appState.adminFilters.dirCanal === 'Teléfono' ? 'selected' : ''}>Teléfono</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Emprendimiento</th><th>Destino</th><th>Viajero</th><th>Motivo</th><th>Estado</th></tr></thead>
            <tbody>
              ${filteredContacts
                .map(
                  (c) => `
                  <tr>
                    <td><strong>${escapeHtml(c.codigo)}</strong></td>
                    <td>${escapeHtml(c.emprendedorNombre)} (${escapeHtml(c.comuna)})</td>
                    <td><span class="badge badge-ok">BioTour (${escapeHtml(c.telefonoDestino || '+56 9 8200 4410')})</span></td>
                    <td>${escapeHtml(c.clienteNombre)}</td>
                    <td>${escapeHtml(c.motivo)}</td>
                    <td>
                      <select data-dir-status="${escapeHtml(c.id)}" style="min-height:40px; padding:4px 8px; border-radius:8px; border:1px solid #b8c29c;">
                        ${['Registrado', 'Respondido', 'Convertido a reserva', 'Sin desenlace']
                          .map((st) => `<option value="${st}" ${c.estado === st ? 'selected' : ''}>${st}</option>`)
                          .join('')}
                      </select>
                    </td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('dir-f-comuna').addEventListener('change', (e) => { appState.adminFilters.dirComuna = e.target.value; renderAdminPanel(); });
    document.getElementById('dir-f-emp').addEventListener('change', (e) => { appState.adminFilters.dirEmp = e.target.value; renderAdminPanel(); });
    document.getElementById('dir-f-canal').addEventListener('change', (e) => { appState.adminFilters.dirCanal = e.target.value; renderAdminPanel(); });
    container.querySelectorAll('[data-dir-status]').forEach((sel) => sel.addEventListener('change', async () => {
      await Store.updateDirectContactStatus(sel.getAttribute('data-dir-status'), sel.value);
      showToast('Estado actualizado.');
      renderAdminPanel();
    }));
  }

  async function renderAdminPlanesTab(container) {
    const [plans, subs, emps, fichas, portadas, deliverables] = await Promise.all([
      Store.getPlans(),
      Store.getSubscriptions(),
      Store.getEmprendedores(),
      Store.getFichas({ includePaused: true }),
      Store.getAllDestacadosPortada(),
      Store.getContentDeliverables()
    ]);

    const getEmp = (id) => emps.find((x) => x.id === id);
    const getPlan = (id) => plans.find((x) => x.id === id);
    const comPeriod = appState.adminFilters.comPeriod || 'all';
    const filteredSubs = subs.filter((s) => matchesPeriodFilter(s.fechaInicio || s.fechaVencimiento, comPeriod));
    const filteredPortadas = portadas.filter((p) => matchesPeriodFilter(p.fechaInicio, comPeriod));

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-planes">
        <div class="sheet-toolbar">
          <strong style="font-size:1rem;">Operación comercial BioTour</strong>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-left:auto;">
            <select id="com-period-sel" class="sheet-select" aria-label="Filtrar período comercial">
              <option value="all" ${comPeriod === 'all' ? 'selected' : ''}>Todo el período</option>
              <option value="30d" ${comPeriod === '30d' ? 'selected' : ''}>Últimos 30 días</option>
              <option value="90d" ${comPeriod === '90d' ? 'selected' : ''}>Últimos 3 meses</option>
            </select>
            <button type="button" class="btn btn-forest btn-xs" id="btn-export-comercial-csv">
              &#128196; Exportar Ingresos BioTour (${filteredSubs.length + filteredPortadas.length})
            </button>
          </div>
        </div>

        <section class="panel-section-flat" style="padding-top:10px;">
          <h3>Suscripciones de PYMEs (${filteredSubs.length})</h3>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead><tr><th>Emprendimiento</th><th>Plan</th><th>Monto BioTour</th><th>Vencimiento</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                ${filteredSubs
                  .map((s) => {
                    const emp = getEmp(s.emprendedorId);
                    const plan = getPlan(s.planId);
                    const est = s.estadoCalculado || s.estado;
                    return `
                      <tr>
                        <td><strong>${escapeHtml(emp ? emp.nombreComercial : s.emprendedorId)}</strong></td>
                        <td>${escapeHtml(plan ? plan.nombre : s.planId)}</td>
                        <td>${plan && plan.esCotizable ? 'A medida' : formatCLP(plan ? plan.precioMensual : 0)}</td>
                        <td>${formatDateLabel(s.fechaVencimiento)}</td>
                        <td>
                          <span class="badge ${est === 'Activa' ? 'badge-ok' : (est === 'Suspendida por pago' || est === 'Vencida' || est === 'Rechazada') ? 'badge-danger' : 'badge-warn'}">${escapeHtml(est)}</span>
                          ${
                            s.reembolsoBaja
                              ? `<div class="field-hint" style="margin:4px 0 0;">Baja voluntaria · ${s.reembolsoBaja.periodosFuturos || 0} período(s) futuro(s): <strong>${formatCLP(s.reembolsoBaja.monto || 0)}</strong> — ${
                                  s.reembolsoBaja.estado === 'procesado'
                                    ? '✓ Reembolsado' + (s.reembolsoBaja.comprobante ? ` (${escapeHtml(s.reembolsoBaja.comprobante)})` : '')
                                    : s.reembolsoBaja.estado === 'pendiente'
                                    ? '⏳ Pendiente de transferir'
                                    : 'Sin períodos futuros por reembolsar'
                                }</div>`
                              : ''
                          }
                        </td>
                        <td>
                          <div class="sheet-actions">
                            ${
                              s.reembolsoBaja && s.reembolsoBaja.estado === 'pendiente'
                                ? `<button type="button" class="btn btn-primary btn-xs" data-sub-refund-done="${escapeHtml(s.id)}">Registrar reembolso (${formatCLP(s.reembolsoBaja.monto || 0)})</button>`
                                : ''
                            }
                            ${s.voucher ? `<button type="button" class="btn btn-outline btn-xs" data-view-sub-v="${escapeHtml(s.id)}">Comprobante</button>` : ''}
                            ${
                              est === 'Pendiente de pago'
                                ? `<button type="button" class="btn btn-forest btn-xs" data-approve-sub="${escapeHtml(s.id)}">Aprobar</button>
                                   <button type="button" class="btn btn-danger btn-xs" data-reject-sub="${escapeHtml(s.id)}">Rechazar</button>`
                                : '<span class="field-hint">—</span>'
                            }
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel-section-flat">
          <h3>Destacado en portada (15 días) ${infoTip('Espacio promocional pagado que rota en la parte superior de la página principal por 15 días.')}</h3>
          <form id="form-activate-portada" class="form-grid-3" style="align-items:end; margin-bottom:12px;">
            <div class="field" style="margin-bottom:0;">
              <label for="port-ficha">Emprendimiento</label>
              <select id="port-ficha">
                ${fichas.map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.titulo)}</option>`).join('')}
              </select>
            </div>
            <div class="field" style="margin-bottom:0;"><label for="port-monto">Valor 15 días (CLP)</label><input type="number" id="port-monto" value="14990" min="0"></div>
            <button type="submit" class="btn btn-primary btn-sm">Activar / Extender 15 días</button>
          </form>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead><tr><th>Emprendimiento</th><th>Vigencia</th><th>Monto</th><th>Estado</th><th>Acción</th></tr></thead>
              <tbody>
                ${filteredPortadas
                  .map(
                    (pt) => `
                    <tr>
                      <td><strong>${escapeHtml(pt.titulo)}</strong></td>
                      <td>${formatDateLabel(pt.fechaInicio)} → ${formatDateLabel(pt.fechaFin)} (${pt.dias} d)</td>
                      <td>${formatCLP(pt.montoPagado)}</td>
                      <td><span class="badge ${pt.activo ? 'badge-ok' : 'badge-danger'}">${pt.activo ? 'Activa' : 'Pausada'}</span></td>
                      <td><button type="button" class="btn btn-outline btn-xs" data-toggle-port="${escapeHtml(pt.id)}">${pt.activo ? 'Pausar' : 'Activar'}</button></td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel-section-flat">
          <h3>Videos mensuales en redes BioTour ${infoTip('Entregables audiovisuales mensuales para Instagram, Facebook, YouTube y TikTok incluidos en Plan 2.')}</h3>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead><tr><th>Emprendimiento</th><th>Formato</th><th>Mes</th><th>Nota</th><th>Estado</th></tr></thead>
              <tbody>
                ${deliverables
                  .map((d) => {
                    const emp = getEmp(d.emprendedorId);
                    return `
                      <tr>
                        <td><strong>${escapeHtml(emp ? emp.nombreComercial : d.emprendedorId)}</strong></td>
                        <td>${escapeHtml(d.formato)}</td>
                        <td>${escapeHtml(d.mes)}</td>
                        <td class="field-hint">${escapeHtml(d.nota || '')}</td>
                        <td>
                          <select data-cnt-status="${escapeHtml(d.id)}" class="sheet-select">
                            ${['Programado', 'En producción', 'Publicado'].map((st) => `<option value="${st}" ${d.estado === st ? 'selected' : ''}>${st}</option>`).join('')}
                          </select>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    document.getElementById('com-period-sel').addEventListener('change', (e) => {
      appState.adminFilters.comPeriod = e.target.value;
      renderAdminPanel();
    });

    document.getElementById('btn-export-comercial-csv').addEventListener('click', () => {
      const rows = [
        ...filteredSubs.map((s) => {
          const emp = getEmp(s.emprendedorId);
          const plan = getPlan(s.planId);
          return ['Suscripción', emp ? emp.nombreComercial : s.emprendedorId, plan ? plan.nombre : s.planId, plan ? plan.precioMensual : 0, s.fechaVencimiento || '', s.estadoCalculado || s.estado];
        }),
        ...filteredPortadas.map((pt) => ['Portada 15d', pt.titulo, 'Destacado Portada 15d', pt.montoPagado || 0, pt.fechaFin || '', pt.activo ? 'Activa' : 'Pausada'])
      ];
      exportSheetToCsv(`biotour-ingresos-propios-${comPeriod}.csv`, ['Concepto', 'Emprendimiento', 'Detalle', 'Monto CLP BioTour', 'Vigencia / Vencimiento', 'Estado'], rows);
    });

    document.getElementById('form-activate-portada').addEventListener('submit', async (e) => {
      e.preventDefault();
      await Store.activatePortada15d(document.getElementById('port-ficha').value, document.getElementById('port-monto').value);
      showToast('Portada destacada de 15 días activada.');
      renderAdminPanel();
    });

    container.querySelectorAll('[data-toggle-port]').forEach((btn) => btn.addEventListener('click', async () => {
      const pid = btn.getAttribute('data-toggle-port');
      await Store.togglePortada15d(pid);
      showUndoToast('Estado de Portada 15d actualizado.', async () => {
        await Store.togglePortada15d(pid);
        renderAdminPanel();
      });
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-cnt-status]').forEach((sel) => sel.addEventListener('change', async () => {
      await Store.updateContentDeliverableStatus(sel.getAttribute('data-cnt-status'), sel.value);
      showToast('Estado de entregable actualizado.');
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-view-sub-v]').forEach((btn) => btn.addEventListener('click', () => {
      const sub = subs.find((s) => s.id === btn.getAttribute('data-view-sub-v'));
      if (sub && sub.voucher) openFilePreview('Comprobante de suscripción', sub.voucher);
    }));
    container.querySelectorAll('[data-approve-sub]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.approveSubscription(btn.getAttribute('data-approve-sub'));
      showToast('Suscripción aprobada.');
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-reject-sub]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog('¿Rechazar este comprobante de suscripción?', { okLabel: 'Sí, rechazar', danger: true });
      if (!ok) return;
      await Store.rejectSubscription(btn.getAttribute('data-reject-sub'), 'Rechazada en revisión');
      showToast('Suscripción rechazada.');
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-sub-refund-done]').forEach((btn) => btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-sub-refund-done');
      const nota = await showPromptDialog('Registra el reembolso de la baja (referencia de la transferencia):', 'Transferencia de reembolso realizada');
      if (nota === null) return;
      try {
        await Store.markSubscriptionRefundProcessed(id, nota);
        showToast('Reembolso de suscripción registrado. Se notificó al prestador.');
        renderAdminPanel();
      } catch (err) { showToast(err.message, true); }
    }));
  }

  async function renderAdminCoberturaBitacoraTab(container) {
    const [fichas, auditoria] = await Promise.all([
      Store.getFichas({ includePaused: true }),
      Store.getAuditoria()
    ]);

    const fState = appState.adminFilters;
    const auditQ = (fState.auditSearch || '').trim().toLowerCase();
    const auditPeriod = fState.auditPeriod || 'all';

    const comunaStats = Store.COMUNAS_BIOBIO.map((comuna) => ({
      comuna,
      fichas: fichas.filter((f) => f.comuna === comuna && f.publicada !== false).length
    })).sort((a, b) => b.fichas - a.fichas);
    const maxF = Math.max(1, ...comunaStats.map((c) => c.fichas));
    const cubiertas = comunaStats.filter((c) => c.fichas > 0).length;

    const filteredAudit = auditoria.filter((ev) => {
      if (!matchesPeriodFilter(ev.fecha || ev.timestamp, auditPeriod)) return false;
      if (auditQ) {
        const hay = `${ev.actor || ''} ${ev.accion || ''} ${ev.detalle || ''}`.toLowerCase();
        if (!hay.includes(auditQ)) return false;
      }
      return true;
    });

    const auditPg = paginateSlice(filteredAudit, 'auditPage', 'auditPageSize');

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-reportes">
        <section class="panel-section-flat" style="padding-top:0;">
          <div class="item-card-head" style="margin-bottom:10px;">
            <div>
              <h3 style="margin:0;">Cobertura Territorial — 14 Comunas (${cubiertas}/14 activas)</h3>
              <p class="field-hint" style="margin:2px 0 0;">Las comunas en gris (0 negocios) marcan oportunidad comercial de captación.</p>
            </div>
            <button type="button" class="btn btn-forest btn-xs" id="btn-export-cobertura-csv">&#128196; Exportar Cobertura</button>
          </div>
          <div class="hbar-list" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px 22px;">
            ${comunaStats
              .map((c) => {
                const pct = c.fichas > 0 ? Math.max(14, Math.round((c.fichas / maxF) * 100)) : 0;
                return `
                  <div class="hbar-row">
                    <div class="hbar-meta">
                      <span><strong>${escapeHtml(c.comuna)}</strong></span>
                      <span class="badge ${c.fichas > 0 ? 'badge-ok' : 'badge-comuna'}">${c.fichas} ficha(s)</span>
                    </div>
                    <div class="hbar-track"><div class="hbar-fill ${c.fichas === 0 ? 'empty' : ''}" style="width:${pct}%;"></div></div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="panel-section-flat">
          <div class="sheet-toolbar">
            <strong style="font-size:1rem;">Historial de cambios (${filteredAudit.length}) ${infoTip('Registro automático de quién creó, aprobó o modificó cada dato para respaldo y transparencia.')}</strong>
            <input type="search" id="audit-search" class="sheet-search" value="${escapeHtml(fState.auditSearch || '')}" placeholder="Buscar persona, acción o detalle...">
            <select id="audit-period" class="sheet-select" aria-label="Filtrar período auditoría">
              <option value="all" ${auditPeriod === 'all' ? 'selected' : ''}>Todo el período</option>
              <option value="30d" ${auditPeriod === '30d' ? 'selected' : ''}>Últimos 30 días</option>
              <option value="90d" ${auditPeriod === '90d' ? 'selected' : ''}>Últimos 3 meses</option>
            </select>
            <button type="button" class="btn btn-forest btn-xs" id="btn-export-audit-csv" ${filteredAudit.length === 0 ? 'disabled' : ''}>
              &#128196; Exportar Excel (${filteredAudit.length})
            </button>
          </div>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead><tr><th>Fecha / Hora</th><th>Quién lo hizo</th><th>Acción</th><th>Detalle</th></tr></thead>
              <tbody>
                ${
                  auditPg.items.length === 0
                    ? '<tr><td colspan="4" class="field-hint" style="text-align:center; padding:16px;">Sin eventos para los filtros actuales.</td></tr>'
                    : auditPg.items
                        .map(
                          (ev) => `
                          <tr>
                            <td>${escapeHtml(formatDateTime(ev.fecha || ev.timestamp || new Date().toISOString()))}</td>
                            <td><strong>${escapeHtml(ev.actor || 'Sistema')}</strong></td>
                            <td>${escapeHtml(ev.accion || '')}</td>
                            <td>${escapeHtml(ev.detalle || '')}</td>
                          </tr>
                        `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
          ${renderPaginationBar(auditPg, 'audit')}
        </section>
      </div>
    `;

    document.getElementById('audit-search').addEventListener('input', (e) => { fState.auditSearch = e.target.value; fState.auditPage = 1; renderAdminPanel(); });
    document.getElementById('audit-period').addEventListener('change', (e) => { fState.auditPeriod = e.target.value; fState.auditPage = 1; renderAdminPanel(); });
    bindPaginationEvents('audit', 'auditPage', 'auditPageSize');
    document.getElementById('btn-export-cobertura-csv').addEventListener('click', () => {
      exportSheetToCsv('biotour-cobertura-14-comunas.csv', ['Comuna', 'Fichas Publicadas', 'Estado Cobertura'], comunaStats.map((c) => [c.comuna, c.fichas, c.fichas > 0 ? 'Activa' : 'Sin cobertura']));
    });
    document.getElementById('btn-export-audit-csv').addEventListener('click', () => {
      exportSheetToCsv('biotour-auditoria.csv', ['Fecha / Hora', 'Actor', 'Acción', 'Detalle'], filteredAudit.map((ev) => [formatDateTime(ev.fecha || ev.timestamp || ''), ev.actor || 'Sistema', ev.accion || '', ev.detalle || '']));
    });
  }

  async function renderAdminConfigTab(container) {
    const [cfg, plans, categorias] = await Promise.all([
      Store.getBioTourConfig(),
      Store.getPlans(),
      Store.getCategoriasExperiencia()
    ]);
    const bank = (cfg && (cfg.banco || cfg.cuentaBancaria)) || {};
    const sbConfigured = Boolean(global.BioTourSupabase && global.BioTourSupabase.isConfigured());

    container.innerHTML = `
      <div class="panel-card" data-tour="admin-config">
        <section class="panel-section-flat" style="padding-top:0;">
          <h3>Cuenta bancaria oficial de BioTour</h3>
          <p class="field-hint" style="margin-top:0;">Se muestra a los emprendedores para el pago de suscripciones y Portada Destacada.</p>
          <form id="form-cfg-biotour-bank" class="form-grid-3">
            <div class="field"><label for="cfg-b-inst">Banco *</label><input type="text" id="cfg-b-inst" required value="${escapeHtml(bank.institucion || '')}"></div>
            <div class="field"><label for="cfg-b-tipo">Tipo cuenta *</label><input type="text" id="cfg-b-tipo" required value="${escapeHtml(bank.tipoCuenta || '')}"></div>
            <div class="field"><label for="cfg-b-num">N° cuenta *</label><input type="text" id="cfg-b-num" required value="${escapeHtml(bank.numero || '')}"></div>
            <div class="field"><label for="cfg-b-tit">Titular *</label><input type="text" id="cfg-b-tit" required value="${escapeHtml(bank.titular || '')}"></div>
            <div class="field"><label for="cfg-b-rut">RUT *</label><input type="text" id="cfg-b-rut" required value="${escapeHtml(bank.rut || '')}"></div>
            <div class="field"><label for="cfg-b-mail">Correo comprobantes *</label><input type="email" id="cfg-b-mail" required value="${escapeHtml(bank.correoComprobante || '')}"></div>
            <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-primary btn-sm">Guardar cuenta bancaria BioTour</button></div>
          </form>
        </section>

        <section class="panel-section-flat">
          <h3>Planes oficiales BioTour (precios, topes y permisos) ${infoTip('Cada plan habilita automáticamente topes y herramientas en el panel del emprendedor. Usa Detalle y permisos para editar beneficios y funciones.')}</h3>
          <div class="table-wrap">
            <table class="sheet-table">
              <thead>
                <tr>
                  <th>Nombre del plan</th>
                  <th>Precio mensual (CLP) ${infoTip('En planes cotizables ("A medida") el valor se acuerda directamente con el emprendedor.')}</th>
                  <th>Máx. cabañas / servicios ${infoTip('Cantidad máxima de cabañas, habitaciones o experiencias distintas que una PYME puede publicar en su ficha.')}</th>
                  <th>Máx. fotos ${infoTip('Tope total de fotografías que el emprendedor puede subir a su galería.')}</th>
                  <th>Máx. videos ${infoTip('Tope total de videos que el emprendedor puede subir a su galería.')}</th>
                  <th>Video mensual ${infoTip('Activa el módulo de producción mensual de video en redes BioTour dentro del panel del emprendedor.')}</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${plans
                  .map(
                    (p) => `
                    <tr data-cfg-plan-row="${escapeHtml(p.id)}">
                      <td><input type="text" class="sheet-inline-input" name="nombre" value="${escapeHtml(p.nombre)}" style="min-width:240px;"></td>
                      <td>${
                        p.esCotizable
                          ? `<span class="badge badge-cielo">A medida</span><input type="hidden" name="precioMensual" value="${p.precioMensual}">`
                          : `<input type="number" class="sheet-inline-input" name="precioMensual" value="${p.precioMensual}" min="0" style="width:110px;">`
                      }</td>
                      <td><input type="number" class="sheet-inline-input" name="maxUnidades" value="${p.maxUnidades}" min="1" style="width:74px;"></td>
                      <td><input type="number" class="sheet-inline-input" name="maxFotos" value="${p.maxFotos}" min="1" style="width:74px;"></td>
                      <td><input type="number" class="sheet-inline-input" name="maxVideos" value="${p.maxVideos}" min="0" style="width:74px;"></td>
                      <td style="text-align:center;"><input type="checkbox" name="incluyeContenidoMensual" ${p.incluyeContenidoMensual ? 'checked' : ''} aria-label="Video mensual ${escapeHtml(p.nombre)}"></td>
                      <td>
                        <div class="sheet-actions">
                          <button type="button" class="btn btn-forest btn-xs" data-cfg-save-plan="${escapeHtml(p.id)}">Guardar</button>
                          <button type="button" class="btn btn-outline btn-xs" data-cfg-plan-detail="${escapeHtml(p.id)}">Detalle y permisos</button>
                        </div>
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel-section-flat">
          <h3>Categorías de Experiencias y Servicios (${categorias.length}) ${infoTip('Se sincronizan automáticamente con el buscador público, chips y "Te orientamos en 3 clics". Se recomienda mantener entre 8 y 15 categorías macro para no saturar la pantalla (lo específico se encuentra con el buscador con lupa).')}</h3>
          <form id="form-cfg-add-cat" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <input type="text" id="cfg-new-cat" class="sheet-search" required placeholder="Ej: Observación de Aves o Termas">
            <button type="submit" class="btn btn-forest btn-sm">+ Agregar categoría</button>
          </form>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${categorias
              .map(
                (cat) => `
                <span class="badge badge-bosque" style="display:inline-flex; align-items:center; gap:6px; padding:6px 10px; font-size:0.86rem;">
                  ${escapeHtml(cat)}
                  <button type="button" data-cfg-del-cat="${escapeHtml(cat)}" aria-label="Eliminar ${escapeHtml(cat)}" style="background:none; border:none; color:inherit; cursor:pointer; font-weight:800; padding:0 2px;">✕</button>
                </span>
              `
              )
              .join('')}
          </div>
        </section>

        <section class="panel-section-flat">
          <div class="item-card-head">
            <div>
              <h3 style="margin:0;">Estado de conexión y respaldo (Soporte técnico) ${infoTip('Indica si la plataforma está guardando datos en la nube (Supabase) o en modo de prueba local. Uso exclusivo de soporte técnico.')}</h3>
              <p class="field-hint" style="margin:2px 0 0;">Modo actual: <strong>${sbConfigured ? 'Conectado a la nube (Supabase)' : 'Guardado solo en este equipo (modo prueba)'}</strong></p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="btn-cfg-open-supabase">&#9729; Ver estado técnico</button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('form-cfg-biotour-bank').addEventListener('submit', async (e) => {
      e.preventDefault();
      await Store.saveBioTourBank({
        institucion: document.getElementById('cfg-b-inst').value,
        tipoCuenta: document.getElementById('cfg-b-tipo').value,
        numero: document.getElementById('cfg-b-num').value,
        titular: document.getElementById('cfg-b-tit').value,
        rut: document.getElementById('cfg-b-rut').value,
        correoComprobante: document.getElementById('cfg-b-mail').value
      });
      showToast('Cuenta bancaria oficial BioTour actualizada.');
    });

    container.querySelectorAll('[data-cfg-save-plan]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.getAttribute('data-cfg-save-plan');
        const tr = container.querySelector(`[data-cfg-plan-row="${pid}"]`);
        const orig = plans.find((p) => p.id === pid);
        if (!tr || !orig) return;
        await Store.savePlan({
          ...orig,
          nombre: tr.querySelector('[name="nombre"]').value,
          precioMensual: tr.querySelector('[name="precioMensual"]').value,
          maxUnidades: tr.querySelector('[name="maxUnidades"]').value,
          maxFotos: tr.querySelector('[name="maxFotos"]').value,
          maxVideos: tr.querySelector('[name="maxVideos"]').value,
          incluyeContenidoMensual: tr.querySelector('[name="incluyeContenidoMensual"]').checked
        });
        showToast('Plan actualizado en vivo.');
        renderAdminPanel();
      });
    });

    container.querySelectorAll('[data-cfg-plan-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-cfg-plan-detail');
        const p = plans.find((x) => x.id === pid);
        if (!p) return;
        document.getElementById('email-title').textContent = `Detalle y permisos — ${p.nombre}`;
        document.getElementById('email-body').innerHTML = `
          <form id="form-modal-plan-detail">
            <div class="field"><label for="mp-desc">Descripción / beneficios visibles al emprendedor</label><textarea id="mp-desc" rows="3">${escapeHtml(p.beneficios || '')}</textarea></div>
            <div class="field"><label for="mp-precio">Precio mensual referencial (CLP)</label><input type="number" id="mp-precio" value="${p.precioMensual}" min="0"></div>
            <div class="field">
              <label>Herramientas que habilita esta suscripción:</label>
              <div class="check-list-grid">
                <label><input type="checkbox" id="mp-gcal" ${p.permiteGoogleCalendar !== false ? 'checked' : ''}> Sincronización con Google Calendar</label>
                <label><input type="checkbox" id="mp-ical" ${p.permiteIcal ? 'checked' : ''}> Exportación iCal (.ics para Booking / Airbnb)</label>
                <label><input type="checkbox" id="mp-ctr" ${p.permiteAnaliticaCtr ? 'checked' : ''}> Estadísticas de visitas y rendimiento</label>
                <label><input type="checkbox" id="mp-cup" ${p.permiteCupones ? 'checked' : ''}> Cupones de descuento propios</label>
                <label><input type="checkbox" id="mp-vid" ${p.incluyeContenidoMensual ? 'checked' : ''}> Producción mensual de video en redes BioTour</label>
                <label><input type="checkbox" id="mp-cot" ${p.esCotizable ? 'checked' : ''}> Plan cotizable ("A medida / Conversemos")</label>
              </div>
            </div>
            <button type="submit" class="btn btn-forest btn-block">Guardar detalle y permisos</button>
          </form>
        `;
        document.getElementById('form-modal-plan-detail').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          await Store.savePlan({
            ...p,
            beneficios: document.getElementById('mp-desc').value,
            precioMensual: document.getElementById('mp-precio').value,
            permiteGoogleCalendar: document.getElementById('mp-gcal').checked,
            permiteIcal: document.getElementById('mp-ical').checked,
            permiteAnaliticaCtr: document.getElementById('mp-ctr').checked,
            permiteCupones: document.getElementById('mp-cup').checked,
            incluyeContenidoMensual: document.getElementById('mp-vid').checked,
            esCotizable: document.getElementById('mp-cot').checked
          });
          closeModal('modal-email');
          showToast('Detalle y permisos del plan guardados.');
          renderAdminPanel();
        });
        openModal('modal-email');
      });
    });

    document.getElementById('form-cfg-add-cat').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await Store.addCategoriaExperiencia(document.getElementById('cfg-new-cat').value);
        await syncPublicExperienceCategories();
        showToast('Categoría agregada al portal y sincronizada en el buscador.');
        renderAdminPanel();
      } catch (err) { showToast(err.message, true); }
    });

    container.querySelectorAll('[data-cfg-del-cat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cat = btn.getAttribute('data-cfg-del-cat');
        const ok = await showConfirmDialog(`¿Eliminar la categoría "${cat}" del catálogo?`, { okLabel: 'Sí, eliminar', danger: true });
        if (!ok) return;
        try {
          await Store.deleteCategoriaExperiencia(cat);
          await syncPublicExperienceCategories();
          showUndoToast(`Categoría "${cat}" eliminada.`, async () => {
            await Store.addCategoriaExperiencia(cat);
            await syncPublicExperienceCategories();
            showToast(`Categoría "${cat}" restaurada.`);
            renderAdminPanel();
          });
          renderAdminPanel();
        } catch (err) { showToast(err.message, true); }
      });
    });

    const sbBtn = document.getElementById('btn-cfg-open-supabase');
    if (sbBtn) {
      sbBtn.addEventListener('click', () => {
        openModal('modal-supabase-live');
        renderSupabaseLiveModal();
      });
    }
  }

  async function renderAdminCuponesCoberturaTab(container) {
    const state = await Store.getState();
    const coupons = state.cupones;
    const emps = state.emprendedores;
    const fichas = state.fichas;

    container.innerHTML = `
      <div class="panel-card">
        <h3>Cupones de Campaña y PYMES (Plan Impulso / A tu Medida)</h3>
        <form id="form-admin-coupon" class="form-grid-3" style="margin-bottom:14px;">
          <div class="field"><label for="ac-code">Código *</label><input type="text" id="ac-code" required placeholder="Ej: BIOBIO2026"></div>
          <div class="field">
            <label for="ac-alcance">Alcance</label>
            <select id="ac-alcance"><option value="global">Global BioTour</option><option value="pyme">Emprendimiento (Solo Hospedaje)</option></select>
          </div>
          <div class="field" id="ac-emp-wrap" style="display:none;">
            <label for="ac-emp">PYME</label>
            <select id="ac-emp">${emps.map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.nombreComercial)}</option>`).join('')}</select>
          </div>
          <div class="field"><label for="ac-valor">Descuento (%)</label><input type="number" id="ac-valor" value="10" min="1" max="100" required></div>
          <div class="field"><label for="ac-desc">Descripción</label><input type="text" id="ac-desc" required placeholder="Descuento de campaña"></div>
          <div style="display:flex; align-items:flex-end; margin-bottom:14px;"><button type="submit" class="btn btn-primary btn-block">Publicar cupón</button></div>
        </form>

        <div class="table-wrap">
          <table>
            <thead><tr><th>ID Único</th><th>Código</th><th>Alcance</th><th>Modalidad</th><th>Usos</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
              ${coupons
                .map(
                  (c) => `
                  <tr>
                    <td><code>${escapeHtml(c.codigoUnicoId || c.id)}</code></td>
                    <td><strong>${escapeHtml(c.codigo)}</strong></td>
                    <td>${c.alcance === 'global' ? 'Global' : 'PYME'}</td>
                    <td>${c.aplicaModalidad === 'alojamiento' || c.alcance === 'pyme' ? 'Solo Hospedaje' : 'Todas'}</td>
                    <td>${c.usosActuales}/${c.maxUsos}</td>
                    <td><span class="badge ${c.activo ? 'badge-ok' : 'badge-danger'}">${c.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td><button type="button" class="btn btn-outline btn-xs" data-adm-toggle-cup="${escapeHtml(c.id)}">${c.activo ? 'Pausar' : 'Activar'}</button></td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('ac-alcance').addEventListener('change', (e) => {
      document.getElementById('ac-emp-wrap').style.display = e.target.value === 'pyme' ? 'flex' : 'none';
    });

    document.getElementById('form-admin-coupon').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alc = document.getElementById('ac-alcance').value;
      try {
        await Store.createCoupon({
          codigo: document.getElementById('ac-code').value,
          alcance: alc,
          emprendedorId: alc === 'pyme' ? document.getElementById('ac-emp').value : null,
          valor: document.getElementById('ac-valor').value,
          descripcion: document.getElementById('ac-desc').value,
          byAdmin: true
        });
        showToast('Cupón publicado.');
        renderAdminPanel();
      } catch (err) { showToast(err.message, true); }
    });

    container.querySelectorAll('[data-adm-toggle-cup]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.toggleCouponStatus(btn.getAttribute('data-adm-toggle-cup'));
      renderAdminPanel();
    }));
  }

  /* --- S3 + S4: ADMIN TAB PERMANENCIA POR CALIDAD (< 3,0 con >= 5), MODERACIÓN OBLIGATORIA Y LISTA NEGRA --- */
  async function renderAdminResenasTab(container) {
    const [reviews, alerts, allPerm, blacklist, fichas, emps] = await Promise.all([
      Store.getReviews(),
      Store.getPermanenceAlerts(),
      Store.getAllPermanenceStatuses(),
      Store.getBlacklist(),
      Store.getFichas({ includePaused: true }),
      Store.getEmprendedores()
    ]);
    const fState = appState.adminFilters;
    const getFichaTitle = (fid) => { const f = fichas.find((x) => x.id === fid); return f ? f.titulo : fid; };
    const getEmpById = (eid) => emps.find((e) => e.id === eid) || null;
    const pendingReviews = reviews.filter((r) => r.estadoModeracion === 'pendiente' || (!r.revisadaAdmin && r.visiblePublica === false));

    // Filtros y paginación: Permanencia por Calidad
    const permQuery = (fState.permSearch || '').trim().toLowerCase();
    const permEstado = fState.permEstado || 'todos';
    const filteredPerm = allPerm.filter((pm) => {
      if (permQuery && !(pm.fichaTitulo || '').toLowerCase().includes(permQuery)) return false;
      if (permEstado === 'suspendidos') return Boolean(pm.suspendido);
      if (permEstado === 'alerta') return Boolean(pm.enAlerta || pm.suspendido || (pm.totalVerificadas > 0 && Number(pm.promedioReal) < 3.5));
      if (permEstado === 'cumplen') return !pm.suspendido && !pm.enAlerta;
      return true;
    });
    const permPg = paginateSlice(filteredPerm, 'permPage', 'permSize');

    // Filtros, agrupación y paginación: Moderación de Evaluaciones
    const revQuery = (fState.revSearch || '').trim().toLowerCase();
    const revEstado = fState.revEstado || 'todas';
    const revGroupBy = fState.revGroupBy || 'none';
    const getRevStatusKey = (r) => {
      if (r.estadoModeracion === 'pendiente' || (!r.revisadaAdmin && !r.visiblePublica)) return 'pendiente';
      if (r.estadoModeracion === 'rechazada') return 'rechazada';
      return r.visiblePublica ? 'publicada' : 'oculta';
    };
    const getRevStatusLabel = (key) => ({ pendiente: 'Pendiente de revisión', publicada: 'Publicada', rechazada: 'Rechazada', oculta: 'Oculta' }[key] || key);
    const filteredReviews = reviews.filter((r) => {
      const stKey = getRevStatusKey(r);
      if (revEstado !== 'todas' && stKey !== revEstado) return false;
      if (revQuery) {
        const hay = `${getFichaTitle(r.fichaId)} ${r.clienteNombre || ''} ${r.reservaCodigo || ''} ${r.comentario || ''}`.toLowerCase();
        if (!hay.includes(revQuery)) return false;
      }
      return true;
    });
    const sortedReviews = [...filteredReviews].sort((a, b) => {
      if (revGroupBy === 'ficha') return getFichaTitle(a.fichaId).localeCompare(getFichaTitle(b.fichaId), 'es');
      if (revGroupBy === 'estado') return getRevStatusKey(a).localeCompare(getRevStatusKey(b), 'es');
      return 0;
    });
    const revPg = paginateSlice(sortedReviews, 'revPage', 'revSize');

    const renderReviewRow = (r) => {
      const stKey = getRevStatusKey(r);
      const isPending = stKey === 'pendiente';
      const isRejected = stKey === 'rechazada';
      const badgeCls = isPending ? 'badge-warn' : isRejected ? 'badge-danger' : stKey === 'publicada' ? 'badge-ok' : 'badge-comuna';
      return `
        <tr style="${isPending ? 'background:#fffdf5;' : Number(r.calificacion) <= 2 ? 'background:#fff8f8;' : ''}">
          <td><strong>${escapeHtml(getFichaTitle(r.fichaId))}</strong></td>
          <td>
            <strong>${escapeHtml(r.clienteNombre)}</strong>
            <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(r.reservaCodigo || '')}</div>
          </td>
          <td style="white-space:nowrap;">
            <span class="star-rating">${'★'.repeat(r.calificacion)}<span class="star-empty">${'☆'.repeat(5 - r.calificacion)}</span></span>
            <span class="field-hint">(${r.calificacion}/5)</span>
          </td>
          <td style="max-width:300px;">
            ${r.comentario ? `<div style="font-size:0.86rem;">${escapeHtml(r.comentario)}</div>` : '<span class="field-hint">Sin comentario</span>'}
            ${r.respuestaEmprendedor && r.respuestaEmprendedor.texto ? `<div class="field-hint" style="font-size:0.78rem; margin-top:3px;"><strong>Resp. PYME:</strong> ${escapeHtml(r.respuestaEmprendedor.texto)}</div>` : ''}
          </td>
          <td><span class="badge ${badgeCls}">${escapeHtml(getRevStatusLabel(stKey))}</span></td>
          <td style="white-space:nowrap;">
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${
                isPending
                  ? `<button type="button" class="btn btn-forest btn-xs" data-rev-approve="${escapeHtml(r.id)}">✓ Aprobar</button>
                     <button type="button" class="btn btn-outline btn-xs" data-rev-reject="${escapeHtml(r.id)}">Rechazar</button>`
                  : `<button type="button" class="btn btn-outline btn-xs" data-rev-toggle-vis="${escapeHtml(r.id)}">${r.visiblePublica ? 'Ocultar' : 'Publicar'}</button>`
              }
              <button type="button" class="btn btn-danger btn-xs" data-rev-blacklist="${escapeHtml(r.id)}">Lista Negra</button>
            </div>
          </td>
        </tr>
      `;
    };

    let revTbodyHtml = '';
    if (revPg.items.length === 0) {
      revTbodyHtml = '<tr><td colspan="6" style="text-align:center; padding:18px;" class="field-hint">No hay evaluaciones que coincidan con este filtro.</td></tr>';
    } else if (revGroupBy === 'none') {
      revTbodyHtml = revPg.items.map(renderReviewRow).join('');
    } else {
      let lastGroup = null;
      revTbodyHtml = revPg.items
        .map((r) => {
          const gLabel = revGroupBy === 'ficha' ? getFichaTitle(r.fichaId) : getRevStatusLabel(getRevStatusKey(r));
          const hdr = gLabel !== lastGroup ? `<tr class="sheet-group-row"><td colspan="6"><strong>${escapeHtml(gLabel)}</strong></td></tr>` : '';
          lastGroup = gLabel;
          return hdr + renderReviewRow(r);
        })
        .join('');
    }

    container.innerHTML = `
      <!-- S3: Monitor de Permanencia por Calidad (< 3,0 con >= 5 evaluaciones verificadas) -->
      <section class="panel-section-flat" data-tour="admin-resenas">
        <div class="sheet-toolbar">
          <div>
            <h3 style="margin:0;">Estándares de Permanencia por Calidad (${filteredPerm.length}) ${infoTip('Regla oficial: promedio real < 3,0 ★ con ≥ 5 evaluaciones verificadas activa suspensión. También puedes suspender o reactivar manualmente con notificación por correo.')}</h3>
            <p class="field-hint" style="margin:2px 0 0;">Suspensión mantiene reservas confirmadas · Reincorporación tras 30 días y seguimiento 90 días.</p>
          </div>
          <div class="sheet-toolbar-controls">
            <input type="search" id="perm-search" class="sheet-search" value="${escapeHtml(fState.permSearch || '')}" placeholder="Buscar emprendimiento...">
            <select id="perm-estado" class="sheet-select" aria-label="Filtrar estado permanencia">
              <option value="todos" ${permEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
              <option value="alerta" ${permEstado === 'alerta' ? 'selected' : ''}>En alerta / riesgo</option>
              <option value="suspendidos" ${permEstado === 'suspendidos' ? 'selected' : ''}>Suspendidos</option>
              <option value="cumplen" ${permEstado === 'cumplen' ? 'selected' : ''}>Cumplen estándar</option>
            </select>
          </div>
        </div>

        ${
          alerts.length > 0
            ? alerts
                .map(
                  (al) => `
                  <div class="alert-one-star-banner" style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                      <div>
                        <strong>⚠ Alerta de Permanencia: ${escapeHtml(al.fichaTitulo)}</strong>
                        <div style="margin-top:4px; font-size:0.9rem;">
                          Promedio real: <strong>${escapeHtml(al.promedioRealTexto)} ★</strong> · <strong>${al.totalVerificadas}</strong> evaluaciones verificadas · Estado: <strong>${escapeHtml(al.estadoLabel)}</strong>.
                        </div>
                      </div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        ${
                          !al.suspendido
                            ? `<button type="button" class="btn btn-danger btn-sm" data-perm-suspend="${escapeHtml(al.emprendedorId)}">Suspender y notificar correo</button>`
                            : `<button type="button" class="btn btn-forest btn-sm" data-perm-reinstate-ok="${escapeHtml(al.emprendedorId)}">Reactivar (90d)</button>
                               <button type="button" class="btn btn-outline btn-sm" data-perm-reinstate-no="${escapeHtml(al.emprendedorId)}">Rechazar reincorporación</button>`
                        }
                      </div>
                    </div>
                    ${
                      al.reincorporacion && al.reincorporacion.detalleMejoras
                        ? `<div class="field-hint" style="margin-top:6px; color:var(--texto);"><strong>Solicitud de reincorporación (${escapeHtml(al.reincorporacion.estado)}):</strong> "${escapeHtml(al.reincorporacion.detalleMejoras)}"</div>`
                        : ''
                    }
                  </div>
                `
                )
                .join('')
            : '<div class="notice" style="margin-bottom:12px;">Todos los prestadores cumplen con el estándar automático (&ge; 3,0 ★).</div>'
        }

        <div class="table-wrap">
          <table class="sheet-table">
            <thead>
              <tr>
                <th>Emprendimiento</th>
                <th>Promedio real</th>
                <th>Evaluaciones</th>
                <th>Estado de permanencia</th>
                <th>Acción ${infoTip('Suspende o reactiva la publicación del negocio y genera el correo automático con el motivo y pasos de apelación (30 días).')}</th>
              </tr>
            </thead>
            <tbody>
              ${
                permPg.items.length === 0
                  ? '<tr><td colspan="5" style="text-align:center; padding:16px;" class="field-hint">Sin emprendimientos para este filtro.</td></tr>'
                  : permPg.items
                      .map(
                        (pm) => `
                        <tr>
                          <td><strong>${escapeHtml(pm.fichaTitulo)}</strong></td>
                          <td>${pm.totalVerificadas === 0 ? '<span class="field-hint">Sin evaluaciones</span>' : `<strong>${escapeHtml(pm.promedioRealTexto)} ★</strong>`}</td>
                          <td>${pm.totalVerificadas}</td>
                          <td><span class="badge ${pm.badgeClass}">${escapeHtml(pm.estadoLabel)}</span></td>
                          <td style="white-space:nowrap;">
                            ${
                              pm.suspendido
                                ? `<button type="button" class="btn btn-forest btn-xs" data-perm-reinstate-ok="${escapeHtml(pm.emprendedorId)}">Habilitar / Reactivar (90d)</button>`
                                : `<button type="button" class="btn btn-danger btn-xs" data-perm-suspend="${escapeHtml(pm.emprendedorId)}">Suspender</button>`
                            }
                          </td>
                        </tr>
                      `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
        ${renderPaginationBar(permPg, 'perm')}
      </section>

      <!-- S4: Filtro Obligatorio de Moderación de Reseñas por BioTour -->
      <section class="panel-section-flat" style="margin-top:22px;">
        <div class="sheet-toolbar">
          <div>
            <h3 style="margin:0;">Filtro de Moderación de Evaluaciones (${filteredReviews.length} · ${pendingReviews.length} pendiente(s)) ${infoTip('Todas las evaluaciones ingresan en estado Pendiente antes de publicarse. Las críticas honestas deben aprobarse; solo se rechazan insultos o spam.')}</h3>
          </div>
          <div class="sheet-toolbar-controls">
            <input type="search" id="rev-search" class="sheet-search" value="${escapeHtml(fState.revSearch || '')}" placeholder="Buscar negocio, viajero o comentario...">
            <select id="rev-estado" class="sheet-select" aria-label="Filtrar estado de evaluación">
              <option value="todas" ${revEstado === 'todas' ? 'selected' : ''}>Todas</option>
              <option value="pendiente" ${revEstado === 'pendiente' ? 'selected' : ''}>Pendientes</option>
              <option value="publicada" ${revEstado === 'publicada' ? 'selected' : ''}>Publicadas</option>
              <option value="rechazada" ${revEstado === 'rechazada' ? 'selected' : ''}>Rechazadas</option>
              <option value="oculta" ${revEstado === 'oculta' ? 'selected' : ''}>Ocultas</option>
            </select>
            <select id="rev-group" class="sheet-select" aria-label="Agrupar evaluaciones">
              <option value="none" ${revGroupBy === 'none' ? 'selected' : ''}>Sin agrupar</option>
              <option value="ficha" ${revGroupBy === 'ficha' ? 'selected' : ''}>Agrupar por emprendimiento</option>
              <option value="estado" ${revGroupBy === 'estado' ? 'selected' : ''}>Agrupar por estado</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="sheet-table">
            <thead>
              <tr>
                <th>Emprendimiento</th>
                <th>Viajero / Reserva</th>
                <th>Nota</th>
                <th>Comentario</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>${revTbodyHtml}</tbody>
          </table>
        </div>
        ${renderPaginationBar(revPg, 'rev')}
      </section>

      <section class="panel-section-flat" style="margin-top:22px;">
        <h3>Lista Negra de Usuarios (Bloqueo reversible)</h3>
        <p class="field-hint" style="margin-top:0;">Las cuentas en Lista Negra quedan bloqueadas para calificar o reservar. Puedes revertir cualquier bloqueo con <strong>Deshacer</strong>.</p>
        ${
          blacklist.length === 0
            ? '<div class="notice">No hay usuarios en Lista Negra.</div>'
            : `<div class="table-wrap">
                <table class="sheet-table">
                  <thead><tr><th>Usuario</th><th>Código de bloqueo</th><th>Motivo</th><th>Fecha</th><th>Acción</th></tr></thead>
                  <tbody>
                    ${blacklist
                      .map(
                        (b) => `
                        <tr>
                          <td><strong>${escapeHtml(b.nombre || 'Usuario')}</strong><div class="field-hint">${escapeHtml(b.emailEnmascarado)}</div></td>
                          <td><code>${escapeHtml(String(b.emailHash || '').slice(0, 18))}...</code></td>
                          <td>${escapeHtml(b.motivo)}</td>
                          <td>${formatDateLabel(b.fechaBloqueo)}</td>
                          <td><button type="button" class="btn btn-outline btn-xs" data-undo-bl="${escapeHtml(b.id)}">Deshacer</button></td>
                        </tr>
                      `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </section>
    `;

    // Bind filtros y paginación de Permanencia y Evaluaciones
    const permSearchEl = document.getElementById('perm-search');
    if (permSearchEl) permSearchEl.addEventListener('input', (e) => { fState.permSearch = e.target.value; fState.permPage = 1; renderAdminPanel(); });
    const permEstadoEl = document.getElementById('perm-estado');
    if (permEstadoEl) permEstadoEl.addEventListener('change', (e) => { fState.permEstado = e.target.value; fState.permPage = 1; renderAdminPanel(); });
    bindPaginationEvents('perm', 'permPage', 'permSize');

    const revSearchEl = document.getElementById('rev-search');
    if (revSearchEl) revSearchEl.addEventListener('input', (e) => { fState.revSearch = e.target.value; fState.revPage = 1; renderAdminPanel(); });
    const revEstadoEl = document.getElementById('rev-estado');
    if (revEstadoEl) revEstadoEl.addEventListener('change', (e) => { fState.revEstado = e.target.value; fState.revPage = 1; renderAdminPanel(); });
    const revGroupEl = document.getElementById('rev-group');
    if (revGroupEl) revGroupEl.addEventListener('change', (e) => { fState.revGroupBy = e.target.value; fState.revPage = 1; renderAdminPanel(); });
    bindPaginationEvents('rev', 'revPage', 'revSize');

    // Suspender con motivo + vista previa de correo automático al emprendedor
    container.querySelectorAll('[data-perm-suspend]').forEach((btn) => btn.addEventListener('click', () => {
      const empId = btn.getAttribute('data-perm-suspend');
      const emp = getEmpById(empId);
      const pm = allPerm.find((x) => x.emprendedorId === empId);
      const empEmail = (emp && (emp.correo || emp.email)) || 'contacto@emprendimiento.cl';
      const defaultReason = pm && pm.enAlerta
        ? `Promedio real inferior a 3,0 ★ (${pm.promedioRealTexto} ★ con ${pm.totalVerificadas} evaluaciones verificadas).`
        : 'Incumplimiento de estándares de calidad y servicio BioTour.';

      document.getElementById('email-title').textContent = `Suspender publicación — ${(emp && emp.nombreComercial) || (pm && pm.fichaTitulo) || empId}`;
      document.getElementById('email-body').innerHTML = `
        <form id="form-confirm-suspend-quality">
          <div class="notice notice-warn" style="margin-bottom:12px;">
            Al confirmar, la ficha dejará de aparecer en el catálogo público (las reservas ya confirmadas siguen vigentes) y se enviará automáticamente este correo al prestador.
          </div>
          <div class="field">
            <label for="susp-reason">Motivo de suspensión (incluido en el correo) *</label>
            <textarea id="susp-reason" rows="2" required>${escapeHtml(defaultReason)}</textarea>
          </div>
          <div class="panel-card" style="background:#f8faf3; margin-bottom:14px; font-size:0.86rem;">
            <div><strong>Para:</strong> ${escapeHtml(empEmail)}</div>
            <div><strong>Asunto:</strong> [BioTour] Aviso de suspensión temporal de publicación</div>
            <hr style="border:0; border-top:1px solid #d8e2c4; margin:8px 0;">
            <p style="margin:0 0 6px;">Estimado/a <strong>${escapeHtml((emp && emp.titular) || 'Prestador')}</strong>,</p>
            <p style="margin:0 0 6px;">Informamos que la publicación de <strong>${escapeHtml((emp && emp.nombreComercial) || (pm && pm.fichaTitulo) || '')}</strong> ha sido suspendida temporalmente por el siguiente motivo: <em id="susp-email-reason-preview">${escapeHtml(defaultReason)}</em></p>
            <p style="margin:0 0 6px;">Tus reservas ya confirmadas se mantienen vigentes. Pasados <strong>30 días corridos</strong> podrás solicitar tu reincorporación acreditando mejoras desde tu Panel Emprendedor o escribiendo a <strong>contacto@biotourbiobio.cl</strong>.</p>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" data-close-modal="modal-email">Cancelar</button>
            <button type="submit" class="btn btn-danger btn-sm">Confirmar suspensión y enviar correo</button>
          </div>
        </form>
      `;
      const reasonInput = document.getElementById('susp-reason');
      const reasonPrev = document.getElementById('susp-email-reason-preview');
      if (reasonInput && reasonPrev) {
        reasonInput.addEventListener('input', () => { reasonPrev.textContent = reasonInput.value; });
      }
      document.getElementById('form-confirm-suspend-quality').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const motivo = reasonInput ? reasonInput.value.trim() : defaultReason;
        await Store.suspendEntrepreneurForQuality(empId, motivo);
        closeModal('modal-email');
        showToast(`Publicación suspendida y correo enviado a ${empEmail}.`);
        await refreshNotificationBadge();
        renderAdminPanel();
      });
      openModal('modal-email');
    }));

    container.querySelectorAll('[data-perm-reinstate-ok]').forEach((btn) => btn.addEventListener('click', async () => {
      const empId = btn.getAttribute('data-perm-reinstate-ok');
      const emp = getEmpById(empId);
      const empEmail = (emp && (emp.correo || emp.email)) || 'contacto@emprendimiento.cl';
      const ok = await showConfirmDialog(`¿Habilitar y reactivar a "${(emp && emp.nombreComercial) || empId}" con seguimiento de 90 días y notificar a ${empEmail}?`, { okLabel: 'Sí, reactivar' });
      if (!ok) return;
      await Store.resolveReinstatement(empId, true, 'Mejoras acreditadas. Reactivado bajo seguimiento de 90 días corridos.');
      showToast(`Emprendimiento reactivado (seguimiento 90d) y aviso enviado a ${empEmail}.`);
      await refreshNotificationBadge();
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-perm-reinstate-no]').forEach((btn) => btn.addEventListener('click', async () => {
      const empId = btn.getAttribute('data-perm-reinstate-no');
      const ok = await showConfirmDialog('¿Rechazar la solicitud de reincorporación y mantener la suspensión?', { okLabel: 'Sí, rechazar', danger: true });
      if (!ok) return;
      await Store.resolveReinstatement(empId, false, 'Se requieren evidencias adicionales de mejora antes de reactivar.');
      showToast('Solicitud de reincorporación rechazada.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-rev-approve]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.approveReview(btn.getAttribute('data-rev-approve'));
      showToast('Evaluación aprobada y publicada en la ficha.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-rev-reject]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.rejectReview(btn.getAttribute('data-rev-reject'), 'Incumple normas de contenido permitido');
      showToast('Evaluación rechazada en moderación.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-rev-toggle-vis]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.toggleReviewVisibility(btn.getAttribute('data-rev-toggle-vis'));
      showToast('Visibilidad de reseña actualizada.');
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-rev-blacklist]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog('¿Borrar esta opinión y bloquear al usuario en la Lista Negra? (Podrás deshacerlo desde Lista Negra).', { okLabel: 'Sí, borrar y bloquear', danger: true });
      if (!ok) return;
      await Store.deleteAndBlacklistReviewer(btn.getAttribute('data-rev-blacklist'), 'Calificación abusiva reiterada');
      showToast('Opinión borrada y usuario bloqueado en Lista Negra.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));

    container.querySelectorAll('[data-undo-bl]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.undoBlacklistUser(btn.getAttribute('data-undo-bl'));
      showToast('Bloqueo en Lista Negra deshecho.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
  }

  /* --- S9: ADMIN TAB AFILIACIONES DUALES + REGISTRO ASISTIDO ADULTO MAYOR + DESHACER --- */
  async function openAssistedAffiliationModal() {
    const plans = await Store.getPlans();
    const body = document.getElementById('afi-asistida-body');
    body.innerHTML = `
      <p class="field-hint" style="margin-top:0;">
        Crea la ficha inicial para emprendedores que no manejan formularios digitales o no cuentan con RUT de empresa (RUT personal aceptado).
      </p>
      <form id="form-assisted-afi">
        <div class="form-grid-2">
          <div class="field"><label for="asist-nombre">Nombre del emprendimiento *</label><input type="text" id="asist-nombre" required placeholder="Ej: Cabañas Don Pedro"></div>
          <div class="field"><label for="asist-titular">Titular *</label><input type="text" id="asist-titular" required placeholder="Ej: Pedro Paredes"></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label for="asist-rut-tipo">Tipo RUT</label><select id="asist-rut-tipo"><option value="personal">RUT personal</option><option value="empresa">RUT empresa</option></select></div>
          <div class="field"><label for="asist-rut">RUT *</label><input type="text" id="asist-rut" required placeholder="Ej: 7.420.118-3"></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label for="asist-comuna">Comuna *</label><select id="asist-comuna">${Store.COMUNAS_BIOBIO.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}</select></div>
          <div class="field"><label for="asist-fono">Teléfono *</label><input type="tel" id="asist-fono" required placeholder="+56 9 7120 3344"></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label for="asist-plan">Plan inicial asignado *</label><select id="asist-plan">${plans.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nombre)} — ${formatCLP(p.precioMensual)}/mes</option>`).join('')}</select></div>
          <div class="field"><label for="asist-tarifa">Tarifa base (CLP) *</label><input type="number" id="asist-tarifa" value="60000" min="10000" required></div>
        </div>
        <div class="field"><label for="asist-correo">Correo (opcional)</label><input type="email" id="asist-correo" placeholder="correo@ejemplo.cl"></div>
        <button type="submit" class="btn btn-primary btn-block">Crear ficha y activar plan ahora</button>
      </form>
    `;

    document.getElementById('form-assisted-afi').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await Store.createAssistedAffiliation({
          nombreComercial: document.getElementById('asist-nombre').value,
          titular: document.getElementById('asist-titular').value,
          rutTipo: document.getElementById('asist-rut-tipo').value,
          rut: document.getElementById('asist-rut').value,
          comuna: document.getElementById('asist-comuna').value,
          telefono: document.getElementById('asist-fono').value,
          planInicialId: document.getElementById('asist-plan').value,
          tarifaBase: document.getElementById('asist-tarifa').value,
          correo: document.getElementById('asist-correo').value
        });
        closeModal('modal-afiliacion-asistida');
        await mostrarClaveTemporal(res.emp.correo, res.claveTemporal);
        showToast(`Ficha asistida "${res.ficha.titulo}" creada y publicada.`);
        await renderAdminPanel();
      } catch (err) { showToast(err.message, true); }
    });
    openModal('modal-afiliacion-asistida');
  }

  async function mostrarClaveTemporal(correo, clave) {
    if (!clave) return;
    await showConfirmDialog(
      `Cuenta creada. Entrega estos datos al emprendedor: correo ${correo} y clave temporal ${clave}. La clave no se volverá a mostrar; puede cambiarla con "¿Olvidaste tu contraseña?".`,
      { okLabel: 'Ya la anoté', cancelLabel: 'Cerrar' }
    );
  }

  async function renderAdminAfiliacionesTab(container) {
    const [solicitudes, plans] = await Promise.all([Store.getAffiliations(), Store.getPlans()]);
    const fState = appState.adminFilters;
    const getPlanName = (pid) => { const p = plans.find((x) => x.id === pid); return p ? p.nombre : pid; };

    const pendingList = solicitudes.filter((s) => s.estado === 'En revisión');
    const historyList = solicitudes.filter((s) => s.estado !== 'En revisión');

    const afiQuery = (fState.afiSearch || '').trim().toLowerCase();
    const afiEstado = fState.afiEstado || 'todos';
    const afiVia = fState.afiVia || 'todas';
    const filteredHistory = historyList.filter((s) => {
      if (afiEstado !== 'todos' && s.estado !== afiEstado) return false;
      if (afiVia === 'asistida' && s.via !== 'asistida_adulto_mayor') return false;
      if (afiVia === 'auto' && s.via === 'asistida_adulto_mayor') return false;
      if (afiQuery) {
        const hay = `${s.nombreComercial || ''} ${s.titular || ''} ${s.comuna || ''} ${s.rut || ''}`.toLowerCase();
        if (!hay.includes(afiQuery)) return false;
      }
      return true;
    });
    const afiPg = paginateSlice(filteredHistory, 'afiPage', 'afiSize');

    container.innerHTML = `
      <section class="panel-section-flat" data-tour="admin-afiliaciones">
        <div class="sheet-toolbar">
          <div>
            <h3 style="margin:0;">Nuevas inscripciones y Alta asistida ${infoTip('Bandeja de entrada de postulantes. Dos vías: auto-registro web (Empresa con RUT empresa o Vitrina con RUT personal) o ficha asistida creada por BioTour para adultos mayores. Al aprobar, el negocio pasa automáticamente a Listado de negocios.')}</h3>
            <p class="field-hint" style="margin:2px 0 0;">Revisa solicitudes nuevas antes de publicarlas o crea una ficha asistida para emprendedores sin acceso digital.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-assisted-afi">+ Crear ficha asistida (Adulto mayor)</button>
        </div>

        <h4 style="margin:10px 0 8px;">Pendientes por revisar (${pendingList.length})</h4>
        ${
          pendingList.length === 0
            ? '<div class="notice" style="margin-bottom:16px;">No hay inscripciones pendientes de revisión.</div>'
            : `<div class="table-wrap" style="margin-bottom:18px;">
                <table class="sheet-table">
                  <thead>
                    <tr>
                      <th>Emprendimiento</th>
                      <th>Titular y RUT</th>
                      <th>Vía / Tipo</th>
                      <th>Plan inicial</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${pendingList
                      .map(
                        (s) => `
                        <tr style="background:#fffdf5;">
                          <td>
                            <strong>${escapeHtml(s.nombreComercial)}</strong>
                            <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(s.comuna)} · ${escapeHtml(s.telefono || '')}</div>
                          </td>
                          <td>
                            ${escapeHtml(s.titular)}
                            <div class="field-hint" style="font-size:0.78rem;">RUT ${escapeHtml(s.rutTipo)}: ${escapeHtml(s.rut)}</div>
                          </td>
                          <td>
                            <span class="badge ${s.via === 'asistida_adulto_mayor' ? 'badge-cielo' : 'badge-comuna'}">${s.via === 'asistida_adulto_mayor' ? 'Asistida BioTour' : 'Auto-registro'}</span>
                            <div class="field-hint" style="font-size:0.76rem; margin-top:2px;">${s.rutTipo === 'empresa' ? 'Empresa (Reservas)' : 'Vitrina (WhatsApp)'}</div>
                          </td>
                          <td><strong>${escapeHtml(getPlanName(s.planInicialId))}</strong></td>
                          <td style="white-space:nowrap;">
                            <div style="display:flex; gap:5px; flex-wrap:wrap;">
                              <button type="button" class="btn btn-forest btn-xs" data-afi-approve-panel="${escapeHtml(s.id)}">✓ Aprobar y publicar</button>
                              <button type="button" class="btn btn-outline btn-xs" data-afi-approve-phone="${escapeHtml(s.id)}">Confirmar vía teléfono</button>
                              <button type="button" class="btn btn-danger btn-xs" data-afi-reject="${escapeHtml(s.id)}">Rechazar</button>
                            </div>
                          </td>
                        </tr>
                      `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }

        <div class="sheet-toolbar" style="margin-top:16px;">
          <div>
            <h4 style="margin:0;">Historial procesado (${filteredHistory.length})</h4>
            <p class="field-hint" style="margin:2px 0 0;">Las solicitudes aprobadas ya operan en <strong>Listado de negocios</strong>. Si aprobaste o rechazaste por error, puedes revertirlo aquí.</p>
          </div>
          <div class="sheet-toolbar-controls">
            <input type="search" id="afi-search" class="sheet-search" value="${escapeHtml(fState.afiSearch || '')}" placeholder="Buscar negocio, titular, RUT o comuna...">
            <select id="afi-estado" class="sheet-select" aria-label="Filtrar estado inscripción">
              <option value="todos" ${afiEstado === 'todos' ? 'selected' : ''}>Todos los estados</option>
              <option value="Aprobada" ${afiEstado === 'Aprobada' ? 'selected' : ''}>Aprobadas</option>
              <option value="Rechazada" ${afiEstado === 'Rechazada' ? 'selected' : ''}>Rechazadas</option>
            </select>
            <select id="afi-via" class="sheet-select" aria-label="Filtrar vía de ingreso">
              <option value="todas" ${afiVia === 'todas' ? 'selected' : ''}>Todas las vías</option>
              <option value="auto" ${afiVia === 'auto' ? 'selected' : ''}>Auto-registro web</option>
              <option value="asistida" ${afiVia === 'asistida' ? 'selected' : ''}>Asistida adulto mayor</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="sheet-table">
            <thead>
              <tr>
                <th>Emprendimiento</th>
                <th>Titular y RUT</th>
                <th>Vía / Plan</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${
                afiPg.items.length === 0
                  ? '<tr><td colspan="5" style="text-align:center; padding:16px;" class="field-hint">No hay registros en el historial para este filtro.</td></tr>'
                  : afiPg.items
                      .map(
                        (s) => `
                        <tr>
                          <td>
                            <strong>${escapeHtml(s.nombreComercial)}</strong>
                            <div class="field-hint" style="font-size:0.78rem;">${escapeHtml(s.comuna)}</div>
                          </td>
                          <td>
                            ${escapeHtml(s.titular)}
                            <div class="field-hint" style="font-size:0.78rem;">RUT ${escapeHtml(s.rutTipo)}: ${escapeHtml(s.rut)}</div>
                          </td>
                          <td>
                            <span class="badge ${s.via === 'asistida_adulto_mayor' ? 'badge-cielo' : 'badge-comuna'}">${s.via === 'asistida_adulto_mayor' ? 'Asistida BioTour' : 'Auto-registro'}</span>
                            <div class="field-hint" style="font-size:0.78rem; margin-top:2px;">${escapeHtml(getPlanName(s.planInicialId))}</div>
                          </td>
                          <td>
                            <span class="badge ${s.estado === 'Aprobada' ? 'badge-ok' : 'badge-danger'}">${escapeHtml(s.estado)}</span>
                            ${s.motivoRechazo ? `<div class="field-hint" style="color:var(--peligro); font-size:0.76rem; margin-top:2px;">${escapeHtml(s.motivoRechazo)}</div>` : ''}
                          </td>
                          <td style="white-space:nowrap;">
                            <div style="display:flex; gap:5px; flex-wrap:wrap;">
                              ${
                                s.estado === 'Aprobada'
                                  ? `<button type="button" class="btn btn-outline btn-xs" data-afi-go-dir="${escapeHtml(s.nombreComercial)}">Ver en Listado &rarr;</button>
                                     <button type="button" class="btn btn-danger btn-xs" data-afi-undo-approve="${escapeHtml(s.id)}">Revocar aprobación</button>`
                                  : `<button type="button" class="btn btn-outline btn-xs" data-afi-undo-reject="${escapeHtml(s.id)}">Deshacer rechazo</button>`
                              }
                            </div>
                          </td>
                        </tr>
                      `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
        ${renderPaginationBar(afiPg, 'afi')}
      </section>
    `;

    document.getElementById('btn-open-assisted-afi').addEventListener('click', openAssistedAffiliationModal);

    const afiSearchEl = document.getElementById('afi-search');
    if (afiSearchEl) afiSearchEl.addEventListener('input', (e) => { fState.afiSearch = e.target.value; fState.afiPage = 1; renderAdminPanel(); });
    const afiEstadoEl = document.getElementById('afi-estado');
    if (afiEstadoEl) afiEstadoEl.addEventListener('change', (e) => { fState.afiEstado = e.target.value; fState.afiPage = 1; renderAdminPanel(); });
    const afiViaEl = document.getElementById('afi-via');
    if (afiViaEl) afiViaEl.addEventListener('change', (e) => { fState.afiVia = e.target.value; fState.afiPage = 1; renderAdminPanel(); });
    bindPaginationEvents('afi', 'afiPage', 'afiSize');

    container.querySelectorAll('[data-afi-approve-panel]').forEach((btn) => btn.addEventListener('click', async () => {
      const sol = await Store.approveAffiliation(btn.getAttribute('data-afi-approve-panel'), 'panel');
      await mostrarClaveTemporal(sol.correo, sol.claveTemporal);
      showToast('Emprendimiento aprobado y publicado en Listado de negocios.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-afi-approve-phone]').forEach((btn) => btn.addEventListener('click', async () => {
      const sol = await Store.approveAffiliation(btn.getAttribute('data-afi-approve-phone'), 'teléfono');
      await mostrarClaveTemporal(sol.correo, sol.claveTemporal);
      showToast('Confirmado vía teléfono y publicado en Listado de negocios.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-afi-reject]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog('¿Rechazar esta solicitud de inscripción? (Podrás deshacerlo desde el historial).', { okLabel: 'Sí, rechazar', danger: true });
      if (!ok) return;
      await Store.rejectAffiliation(btn.getAttribute('data-afi-reject'), 'Datos pendientes de verificación');
      showToast('Solicitud rechazada (puedes usar Deshacer en el historial).');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-afi-undo-reject]').forEach((btn) => btn.addEventListener('click', async () => {
      await Store.undoRejectAffiliation(btn.getAttribute('data-afi-undo-reject'));
      showToast('Rechazo deshecho: la solicitud volvió a Pendientes.');
      await refreshNotificationBadge();
      renderAdminPanel();
    }));
    container.querySelectorAll('[data-afi-undo-approve]').forEach((btn) => btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog('¿Revocar esta aprobación? El emprendimiento volverá a Pendientes por revisar y saldrá del catálogo público.', { okLabel: 'Sí, revocar', danger: true });
      if (!ok) return;
      try {
        await Store.undoApproveAffiliation(btn.getAttribute('data-afi-undo-approve'));
        showToast('Aprobación revocada: la solicitud volvió a Pendientes.');
        await refreshNotificationBadge();
        renderAdminPanel();
      } catch (err) {
        showToast(err.message || 'No se pudo revocar la aprobación.', true);
      }
    }));
    container.querySelectorAll('[data-afi-go-dir]').forEach((btn) => btn.addEventListener('click', () => {
      fState.dirSearch = btn.getAttribute('data-afi-go-dir') || '';
      fState.dirPage = 1;
      appState.adminSubTab.pymes = 'directorio';
      renderAdminPanel();
    }));
  }

  /* ========================================================================
     CAMBIO DE ROL Y MODAL CORREOS / AVISOS
     ======================================================================== */
  async function switchRole(role) {
    if (role === 'admin' && (!appState.currentUser || appState.currentUser.rol !== 'admin')) {
      openAuthModal('login', 'Acceso exclusivo para Administración BioTour (requiere verificación 2FA).');
      return;
    }
    if (role === 'emprendedor' && (!appState.currentUser || (appState.currentUser.rol !== 'emprendedor' && appState.currentUser.rol !== 'admin'))) {
      openAuthModal('login', 'Inicia sesión con tu cuenta de Emprendedor para acceder a tu panel.');
      return;
    }
    if (role === 'viajero' && (!appState.currentUser || appState.currentUser.rol !== 'viajero')) {
      openAuthModal('login', 'Inicia sesión con tu cuenta de Viajero para acceder a tu panel.');
      return;
    }
    stopActivePreviewVideo();
    stopCheckoutTimer();
    if (role !== 'cliente') syncDestinoUrl(null, 'replace');
    appState.activeRole = role;
    document.body.setAttribute('data-active-view', role);
    document.querySelectorAll('.role-view').forEach((v) => {
      v.classList.toggle('active', v.id === 'view-' + role);
    });

    if (role === 'cliente') await renderClientCatalog();
    else if (role === 'emprendedor') await renderEmprendedorPanel();
    else if (role === 'viajero') await renderViajeroPanel();
    else await renderAdminPanel();

    updateFloatingCartButton();
    await refreshNotificationBadge();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function openNotificationsPreviewModal(initialRole = null) {
    const bodyEl = document.getElementById('notif-preview-body');
    if (!bodyEl) return;

    const [emps, reservasAll, mediaAll, alerts, afiliaciones, cfg] = await Promise.all([
      Store.getEmprendedores(),
      Store.getReservas(),
      Store.getAllMedia(),
      Store.getSustainedOneStarAlerts(),
      Store.getAffiliations(),
      Store.getBioTourConfig()
    ]);

    const currentEmp = emps.find((e) => e.id === appState.empId) || emps[0];
    const pendingMedia = mediaAll.filter((m) => m.estado === 'pendiente');
    const pendingAfi = afiliaciones.filter((a) => a.estado === 'En revisión');
    const sampleRes = reservasAll.find((r) => r.estado === 'Pendiente') || reservasAll[0];
    const anticipo = sampleRes && (sampleRes.montoAnticipo50 != null ? sampleRes.montoAnticipo50 : Math.round(sampleRes.totalTransferir * 0.5));
    const saldo = sampleRes && (sampleRes.saldoPendiente50 != null ? sampleRes.saldoPendiente50 : sampleRes.totalTransferir - anticipo);

    const templatesByRole = {
      admin: [
        {
          shortLabel: `Foto nueva (plazo 24 h) (${pendingMedia.length})`,
          trigger: 'Inmediato al subir foto o video una PYME',
          from: 'moderacion@biotourbiobio.cl',
          to: cfg.correoComercial,
          subject: `Foto nueva esperando validación (plazo 24 h) — ${pendingMedia.length} pendiente(s)`,
          heading: 'Tienes 24 horas para validar fotos nuevas',
          bodyHtml: `
            <p>Hola <strong>Catalina</strong>,</p>
            <p>Hay <strong>${pendingMedia.length}</strong> archivo(s) nuevos esperando revisión dentro del plazo de <strong>24 horas para validar fotos</strong>:</p>
            <div class="email-detail-box is-warn">
              ${pendingMedia.slice(0, 3).map((m) => `<div>• <strong>${escapeHtml(m.titulo)}</strong> — ${escapeHtml(Store.getMediaSlaInfo(m).label)}</div>`).join('') || '<div>Sin archivos pendientes ahora.</div>'}
            </div>
          `,
          ctaLabel: 'Ir a Moderación',
          ctaAction: { role: 'admin', tab: 'moderacion' }
        },
        {
          shortLabel: `Nueva calificación / Alerta 1★ (${alerts.length})`,
          trigger: 'Inmediato al recibir calificación o 1 estrella sostenida',
          from: 'calidad@biotourbiobio.cl',
          to: cfg.correoComercial,
          subject: alerts.length > 0 ? `ALERTA 1★ sostenida: ${alerts[0].fichaTitulo}` : 'Nueva calificación de viajero verificado',
          heading: 'Monitoreo de calificaciones y Lista Negra',
          bodyHtml: `
            <p>Hola <strong>Catalina</strong>,</p>
            <p>${alerts.length > 0 ? `<strong>${escapeHtml(alerts[0].fichaTitulo || alerts[0].negocioNombre)}</strong> registra promedio real ${escapeHtml(alerts[0].promedioRealTexto || '—')} ★ (${Number(alerts[0].totalVerificadas || 0)} evaluaciones verificadas), por debajo del estándar de permanencia (3,0 ★).` : 'Se registró una nueva calificación verificada en BioTour.'}</p>
            <p>Puedes aprobar para vista pública o eliminar cuentas abusivas hacia Lista Negra (reversible con Deshacer).</p>
          `,
          ctaLabel: 'Abrir Reseñas y Lista Negra',
          ctaAction: { role: 'admin', tab: 'resenas' }
        },
        {
          shortLabel: `Solicitud afiliación (${pendingAfi.length})`,
          trigger: 'Inmediato al auto-registrarse un emprendimiento',
          from: 'afiliaciones@biotourbiobio.cl',
          to: cfg.correoComercial,
          subject: `Solicitud de afiliación recibida — ${pendingAfi[0] ? pendingAfi[0].nombreComercial : 'Nueva PYME'}`,
          heading: 'Nueva solicitud en estado En revisión',
          bodyHtml: `
            <p>Un emprendedor completó su auto-registro (se acepta RUT personal):</p>
            <div class="email-detail-box">
              <div><strong>Emprendimiento:</strong> ${escapeHtml(pendingAfi[0] ? pendingAfi[0].nombreComercial : 'Cabañas Salto del Laja')}</div>
              <div><strong>Estado:</strong> En revisión (confirmable vía teléfono o panel)</div>
            </div>
          `,
          ctaLabel: 'Revisar Afiliaciones',
          ctaAction: { role: 'admin', tab: 'afiliaciones' }
        }
      ],
      cliente: [
        {
          shortLabel: 'Confirmación de reserva',
          trigger: 'Al enviar pago total (100%) y al confirmar la PYME',
          from: 'reservas@biotourbiobio.cl',
          to: sampleRes ? sampleRes.clienteEmail : 'viajero@biotour.cl',
          subject: `Confirmación de reserva (${sampleRes ? sampleRes.codigo : 'BT-2026-4155'})`,
          heading: 'Resumen de tu reserva en BioTour',
          bodyHtml: `
            <p>Hola <strong>${escapeHtml(sampleRes ? sampleRes.clienteNombre : 'Viajero')}</strong>,</p>
            <div class="email-detail-box is-ok">
              <div><strong>Código:</strong> ${escapeHtml(sampleRes ? sampleRes.codigo : 'BT-2026-4155')}</div>
              <div><strong>Total pagado (100%):</strong> ${formatCLP(sampleRes ? sampleRes.totalTransferir : 105400)} CLP</div>
              <div><strong>Política de Cancelación:</strong> ${escapeHtml(Store.getCancellationPolicyInfo(sampleRes && sampleRes.politicaCancelacion).nombre)}</div>
            </div>
          `,
          ctaLabel: 'Volver al Portal Viajeros',
          ctaAction: { role: 'cliente' }
        }
      ],
      emprendedor: [
        {
          shortLabel: 'Nueva reserva recibida',
          trigger: 'Inmediato cuando el viajero envía su pago total',
          from: 'avisos@biotourbiobio.cl',
          to: currentEmp.correo,
          subject: `Nueva reserva por confirmar — ${sampleRes ? sampleRes.codigo : 'BT-2026-4155'}`,
          heading: 'Confirma el pago total recibido',
          bodyHtml: `
            <p>Hola <strong>${escapeHtml(currentEmp.titular)}</strong>,</p>
            <div class="email-detail-box">
              <div><strong>Total pagado (100%):</strong> ${formatCLP(sampleRes ? sampleRes.totalTransferir : 105400)} CLP</div>
            </div>
            <p>Sin comprobante aprobado la fecha no queda reservada. Confirma el pago en tu cuenta bancaria.</p>
          `,
          ctaLabel: 'Ir a Reservas',
          ctaAction: { role: 'emprendedor', tab: 'reservas' }
        }
      ]
    };

    let selectedRole = initialRole && templatesByRole[initialRole] ? initialRole : 'admin';
    let selectedIdx = 0;

    const renderNotifContent = () => {
      const list = templatesByRole[selectedRole] || templatesByRole.admin;
      if (selectedIdx >= list.length) selectedIdx = 0;
      const tpl = list[selectedIdx];

      bodyEl.innerHTML = `
        <div class="notif-role-tabs">
          <button type="button" class="emp-subtab-pill ${selectedRole === 'admin' ? 'active' : ''}" data-notif-role="admin">Catalina (Admin)</button>
          <button type="button" class="emp-subtab-pill ${selectedRole === 'cliente' ? 'active' : ''}" data-notif-role="cliente">Viajero</button>
          <button type="button" class="emp-subtab-pill ${selectedRole === 'emprendedor' ? 'active' : ''}" data-notif-role="emprendedor">Emprendedor</button>
        </div>

        <div class="notif-template-pills">
          ${list.map((item, idx) => `<button type="button" class="slot-pill-btn ${idx === selectedIdx ? 'active' : ''}" data-notif-idx="${idx}">${escapeHtml(item.shortLabel)}</button>`).join('')}
        </div>

        <div class="email-frame">
          <div class="email-meta-bar">
            <div><span>De:</span> <strong>${escapeHtml(tpl.from)}</strong></div>
            <div><span>Para:</span> <strong>${escapeHtml(tpl.to)}</strong></div>
            <div><span>Asunto:</span> <strong>${escapeHtml(tpl.subject)}</strong></div>
            <div class="email-meta-tags"><span class="badge badge-comuna">${escapeHtml(tpl.trigger)}</span></div>
          </div>
          <div class="email-brand-head"><img src="./assets/logo-blanco.png" alt="BioTour"><span>Provincia de Biobío</span></div>
          <div class="email-body-card">
            <h3>${escapeHtml(tpl.heading)}</h3>
            ${tpl.bodyHtml}
            <div style="margin-top:16px;"><button type="button" class="btn btn-primary" id="btn-notif-email-cta">${escapeHtml(tpl.ctaLabel)}</button></div>
          </div>
        </div>
      `;

      bodyEl.querySelectorAll('[data-notif-role]').forEach((btn) => btn.addEventListener('click', () => {
        selectedRole = btn.getAttribute('data-notif-role');
        selectedIdx = 0;
        renderNotifContent();
      }));
      bodyEl.querySelectorAll('[data-notif-idx]').forEach((btn) => btn.addEventListener('click', () => {
        selectedIdx = Number(btn.getAttribute('data-notif-idx')) || 0;
        renderNotifContent();
      }));
      document.getElementById('btn-notif-email-cta').addEventListener('click', async () => {
        closeModal('modal-notifications-preview');
        if (tpl.ctaAction) {
          if (tpl.ctaAction.role === 'emprendedor' && tpl.ctaAction.tab) appState.empTab = tpl.ctaAction.tab;
          if (tpl.ctaAction.role === 'admin' && tpl.ctaAction.tab) appState.adminTab = tpl.ctaAction.tab;
          await switchRole(tpl.ctaAction.role);
        }
      });
    };

    renderNotifContent();
    openModal('modal-notifications-preview');
  }

  function bindGlobalEvents() {
    document.querySelectorAll('.role-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        TourEngine.stop();
        switchRole(btn.getAttribute('data-role'));
      });
    });

    document.getElementById('brand-home-link').addEventListener('click', (e) => {
      e.preventDefault();
      TourEngine.stop();
      switchRole('cliente');
    });

    const langSwitcher = document.getElementById('lang-switcher');
    const langToggle = document.getElementById('lang-toggle');
    const langMenu = document.getElementById('lang-menu');
    const langItems = () => Array.from(langMenu.querySelectorAll('.lang-btn'));
    const setLangMenuOpen = (open, focusActive) => {
      langMenu.hidden = !open;
      langToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      langSwitcher.classList.toggle('open', open);
      if (open && focusActive) {
        (langMenu.querySelector('.lang-btn.active') || langItems()[0]).focus();
      }
    };

    langToggle.addEventListener('click', () => setLangMenuOpen(langMenu.hidden, false));
    langToggle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setLangMenuOpen(true, true);
      }
    });
    langMenu.addEventListener('keydown', (e) => {
      const items = langItems();
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Escape') { setLangMenuOpen(false); langToggle.focus(); }
      else if (e.key === 'Tab') { setLangMenuOpen(false); }
    });
    document.addEventListener('click', (e) => {
      if (!langMenu.hidden && !langSwitcher.contains(e.target)) setLangMenuOpen(false);
    });

    langItems().forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.lang = btn.getAttribute('data-lang');
        setLangMenuOpen(false);
        langToggle.focus();
        applyLanguageTranslations();
        renderClientCatalog();
      });
    });

    document.getElementById('btn-footer-terms').addEventListener('click', () => openTermsModal());
    document.getElementById('btn-footer-affiliate').addEventListener('click', () => openModal('modal-emprende'));

    document.getElementById('btn-ver-mas-aloj').addEventListener('click', async () => {
      appState.filters.modalidad = 'alojamiento';
      appState.filters.categoria = 'Todas';
      appState.filters.tipoEvento = 'Todos';
      appState.filters.chipSelected = 'Hospedajes';
      appState.filters.texto = '';
      appState.filters.catalogPage = 1;
      clearAssistantConstraints();
      const ts = document.getElementById('catalog-text-search');
      if (ts) ts.value = '';
      await renderClientCatalog();
      document.getElementById('catalogo-experiencias').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('btn-ver-mas-exp').addEventListener('click', async () => {
      appState.filters.modalidad = 'evento_dia';
      appState.filters.categoria = 'Todas';
      appState.filters.tipoEvento = 'Todos';
      appState.filters.chipSelected = 'Todas';
      appState.filters.texto = '';
      appState.filters.catalogPage = 1;
      clearAssistantConstraints();
      const ts = document.getElementById('catalog-text-search');
      if (ts) ts.value = '';
      await renderClientCatalog();
      document.getElementById('catalogo-experiencias').scrollIntoView({ behavior: 'smooth' });
    });

    const notifBtn = document.getElementById('btn-open-notifications-preview');
    if (notifBtn) {
      notifBtn.addEventListener('click', () => {
        TourEngine.stop();
        openNotificationsPreviewModal(appState.activeRole);
      });
    }

    const startTourBtn = document.getElementById('btn-start-tour');
    if (startTourBtn) startTourBtn.addEventListener('click', () => TourEngine.start(appState.activeRole));
    document.getElementById('btn-emp-tour').addEventListener('click', () => TourEngine.start('emprendedor'));
    document.getElementById('btn-admin-tour').addEventListener('click', () => TourEngine.start('admin'));
    document.getElementById('tour-btn-next').addEventListener('click', () => TourEngine.next());
    document.getElementById('tour-btn-prev').addEventListener('click', () => TourEngine.prev());
    document.getElementById('tour-btn-skip').addEventListener('click', () => TourEngine.stop());

    document.getElementById('btn-open-emp-wizard').addEventListener('click', openEmpWizardModal);
    const editBankBtn = document.getElementById('btn-edit-biotour-bank');
    if (editBankBtn) editBankBtn.addEventListener('click', openBioTourBankModal);

    const resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        if (!global.confirm('¿Restablecer todos los datos y archivos al estado inicial?')) return;
        TourEngine.stop();
        appState.currentUser = null;
        appState.pendingAuthRedirect = null;
        saveSessionUser(null);
        await Store.resetDemoData();
        renderHeaderAuthCluster();
        await refreshNotificationBadge();
        showToast('Datos restablecidos correctamente.');
        switchRole('cliente');
      });
    }

    document.getElementById('btn-open-assistant').addEventListener('click', openAssistantModal);
    document.getElementById('btn-clear-filters').addEventListener('click', clearClientFilters);

    // Enlaces limpios de navegación en el header comercial (Hospedajes / Experiencias / Nosotros / Emprende)
    document.querySelectorAll('[data-header-nav]').forEach((navBtn) => {
      navBtn.addEventListener('click', async () => {
        const target = navBtn.getAttribute('data-header-nav');
        if (target === 'nosotros') {
          openModal('modal-sobre-biotour');
          return;
        }
        if (target === 'emprende' || target === 'planes') {
          openModal('modal-emprende');
          return;
        }
        // Navega al catálogo conservando el carrito (incluso desde la página de carrito o una ficha).
        document.querySelectorAll('[data-header-nav]').forEach((b) => b.classList.toggle('active', b === navBtn));
        appState.filters.chipSelected = target === 'alojamiento' ? 'Hospedajes' : 'Todas';
        clearAssistantConstraints();
        await goToCatalog(target);
        syncSearchModeUI();
        const catEl = document.getElementById('catalogo-experiencias');
        if (catEl) catEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const btnFooterAbout = document.getElementById('btn-footer-about');
    if (btnFooterAbout) btnFooterAbout.addEventListener('click', () => openModal('modal-sobre-biotour'));

    const btnEmprendeFormal = document.getElementById('btn-emprende-formal');
    if (btnEmprendeFormal) {
      btnEmprendeFormal.addEventListener('click', () => {
        closeModal('modal-emprende');
        openAuthModal('register_pyme', '', { pymeMode: 'empresa' });
      });
    }
    const btnEmprendeVitrina = document.getElementById('btn-emprende-vitrina');
    if (btnEmprendeVitrina) {
      btnEmprendeVitrina.addEventListener('click', () => {
        closeModal('modal-emprende');
        showToast('Registro en modo Vitrina (sin IVA): tu ficha mostrará contacto directo por WhatsApp.');
        openAuthModal('register_pyme', '', { pymeMode: 'vitrina' });
      });
    }
    let pinnedInfoTipBtn = null;
    const getInfoTipPortal = () => {
      let el = document.getElementById('biotour-info-tip-portal');
      if (!el) {
        el = document.createElement('div');
        el.id = 'biotour-info-tip-portal';
        el.className = 'info-tip-portal';
        el.setAttribute('role', 'tooltip');
        document.body.appendChild(el);
      }
      return el;
    };
    const showFloatingInfoTip = (btn) => {
      if (!btn) return;
      const wrap = btn.closest('.info-tip-wrap');
      const bubble = wrap && wrap.querySelector('.info-tip-bubble');
      const text = (bubble && bubble.textContent) || btn.getAttribute('aria-label') || '';
      if (!text.trim()) return;
      const portal = getInfoTipPortal();
      portal.textContent = text.trim();
      portal.classList.add('is-visible');
      const rect = btn.getBoundingClientRect();
      const tipRect = portal.getBoundingClientRect();
      let top = rect.top - tipRect.height - 8;
      if (top < 10) top = rect.bottom + 8;
      let left = rect.left + rect.width / 2 - tipRect.width / 2;
      left = Math.max(12, Math.min(window.innerWidth - tipRect.width - 12, left));
      portal.style.top = `${Math.round(top)}px`;
      portal.style.left = `${Math.round(left)}px`;
    };
    const hideFloatingInfoTip = () => {
      const portal = document.getElementById('biotour-info-tip-portal');
      if (portal) portal.classList.remove('is-visible');
    };

    document.addEventListener('mouseover', (e) => {
      const tipBtn = e.target && e.target.closest && e.target.closest('.info-tip-btn');
      if (tipBtn) showFloatingInfoTip(tipBtn);
    });
    document.addEventListener('mouseout', (e) => {
      const tipBtn = e.target && e.target.closest && e.target.closest('.info-tip-btn');
      if (tipBtn && pinnedInfoTipBtn !== tipBtn) hideFloatingInfoTip();
    });
    document.addEventListener('focusin', (e) => {
      const tipBtn = e.target && e.target.closest && e.target.closest('.info-tip-btn');
      if (tipBtn) showFloatingInfoTip(tipBtn);
    });
    document.addEventListener('focusout', (e) => {
      const tipBtn = e.target && e.target.closest && e.target.closest('.info-tip-btn');
      if (tipBtn && pinnedInfoTipBtn !== tipBtn) hideFloatingInfoTip();
    });
    window.addEventListener('scroll', () => {
      if (pinnedInfoTipBtn && document.body.contains(pinnedInfoTipBtn)) {
        showFloatingInfoTip(pinnedInfoTipBtn);
      } else {
        hideFloatingInfoTip();
      }
    }, true);

    document.addEventListener('click', (e) => {
      const tipBtn = e.target && e.target.closest && e.target.closest('.info-tip-btn');
      document.querySelectorAll('.info-tip-wrap.is-open').forEach((w) => {
        if (!tipBtn || !w.contains(tipBtn)) w.classList.remove('is-open');
      });
      if (tipBtn) {
        e.preventDefault();
        e.stopPropagation();
        const wrap = tipBtn.closest('.info-tip-wrap');
        const opening = pinnedInfoTipBtn !== tipBtn;
        pinnedInfoTipBtn = opening ? tipBtn : null;
        if (wrap) wrap.classList.toggle('is-open', opening);
        if (opening) showFloatingInfoTip(tipBtn);
        else hideFloatingInfoTip();
        return;
      }
      if (pinnedInfoTipBtn) {
        pinnedInfoTipBtn = null;
        hideFloatingInfoTip();
      }
      const trigger = e.target && e.target.closest && e.target.closest('[data-open-emprende]');
      if (trigger) openModal('modal-emprende');
    });

    // Carrito en cabecera -> el ícono abre/cierra el desplegable (hover lo maneja el CSS)
    const headerCart = document.getElementById('header-cart');
    const headerCartBtn = document.getElementById('header-cart-btn');
    if (headerCart && headerCartBtn) {
      headerCartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = headerCart.classList.toggle('open');
        headerCartBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      // Cerrar al hacer clic fuera del carrito
      document.addEventListener('click', (e) => {
        if (!headerCart.contains(e.target)) {
          headerCart.classList.remove('open');
          headerCartBtn.setAttribute('aria-expanded', 'false');
        }
      });
      // Cerrar con Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && headerCart.classList.contains('open')) {
          headerCart.classList.remove('open');
          headerCartBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    document.querySelectorAll('[data-search-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.filters.modalidad = btn.getAttribute('data-search-mode');
        appState.filters.catalogPage = 1;
        clearAssistantConstraints();
        renderClientCatalog();
      });
    });

    document.getElementById('search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      appState.filters.catalogPage = 1;
      if (appState.filters.modalidad === 'evento_dia') {
        appState.filters.comuna = document.getElementById('filter-comuna-evento').value;
        appState.filters.tipoEvento = document.getElementById('filter-tipo-evento').value;
        appState.filters.fechaDia = document.getElementById('filter-fecha-dia').value;
        appState.filters.personas = 0;
      } else {
        appState.filters.comuna = document.getElementById('filter-comuna-aloj').value;
        appState.filters.fechaInicio = document.getElementById('filter-fecha-inicio').value;
        appState.filters.fechaFin = document.getElementById('filter-fecha-fin').value;
        appState.filters.personas = Number(document.getElementById('filter-personas-aloj').value) || 0;
      }
      clearAssistantConstraints();
      renderClientCatalog();
      document.getElementById('catalogo-experiencias').scrollIntoView({ behavior: 'smooth' });
    });

    const catalogTextSearch = document.getElementById('catalog-text-search');
    const clearTextSearchBtn = document.getElementById('btn-clear-text-search');
    let catalogSearchTimer = null;
    if (catalogTextSearch) {
      catalogTextSearch.addEventListener('input', (e) => {
        const val = String(e.target.value || '').slice(0, 100);
        appState.filters.texto = val;
        appState.filters.catalogPage = 1;
        if (appState.filters.fromAssistant) clearAssistantConstraints();
        if (clearTextSearchBtn) clearTextSearchBtn.hidden = val.trim().length === 0;
        if (catalogSearchTimer) clearTimeout(catalogSearchTimer);
        catalogSearchTimer = setTimeout(() => {
          renderClientCatalog({ skipHomepage: true });
        }, 120);
      });
    }
    if (clearTextSearchBtn && catalogTextSearch) {
      clearTextSearchBtn.addEventListener('click', () => {
        if (catalogSearchTimer) clearTimeout(catalogSearchTimer);
        catalogTextSearch.value = '';
        appState.filters.texto = '';
        appState.filters.catalogPage = 1;
        clearTextSearchBtn.hidden = true;
        renderClientCatalog({ skipHomepage: true });
        catalogTextSearch.focus();
      });
    }

    document.getElementById('chips-categorias').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-chip-cat]');
      if (!btn) return;
      const cat = btn.getAttribute('data-chip-cat');
      appState.filters.chipSelected = cat;
      appState.filters.categoria = 'Todas';
      appState.filters.catalogPage = 1;
      clearAssistantConstraints();
      if (cat === 'Todas') {
        appState.filters.tipoEvento = 'Todos';
      } else if (cat === 'Hospedajes') {
        appState.filters.modalidad = 'alojamiento';
        appState.filters.tipoEvento = 'Todos';
        syncSearchModeUI();
      } else {
        appState.filters.modalidad = 'evento_dia';
        appState.filters.tipoEvento = cat;
        const tipoSel = document.getElementById('filter-tipo-evento');
        if (tipoSel) tipoSel.value = cat;
        syncSearchModeUI();
      }
      renderClientCatalog();
    });

    const chipsModoEl = document.getElementById('chips-modo-operacion');
    if (chipsModoEl) {
      chipsModoEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-chip-modo]');
        if (!btn) return;
        appState.filters.modoOperacion = btn.getAttribute('data-chip-modo');
        appState.filters.fromAssistant = false;
        renderClientCatalog();
      });
    }

    document.getElementById('emp-selector').addEventListener('change', (e) => {
      appState.empId = e.target.value;
      appState.calUnitId = 'all';
      appState.calSlot = 'Día completo';
      appState.calShowHorariosEditor = false;
      appState.empResSearch = '';
      renderEmprendedorPanel();
    });

    document.getElementById('emp-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-emp-tab]');
      if (!btn) return;
      appState.empTab = btn.getAttribute('data-emp-tab');
      renderEmprendedorPanel();
    });

    document.getElementById('admin-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-admin-tab]');
      if (!btn) return;
      appState.adminTab = btn.getAttribute('data-admin-tab');
      renderAdminPanel();
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (TourEngine.active) {
          TourEngine.stop();
          return;
        }
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => closeModal(m.id));
      }
    });

    window.addEventListener('scroll', () => {
      TourEngine.reposition();
    }, { passive: true });

    window.addEventListener('resize', () => {
      TourEngine.reposition();
    });
  }

  async function renderSupabaseLiveModal() {
    const body = document.getElementById('sb-live-body');
    const sb = global.BioTourSupabase;
    if (!body || !sb) return;

    body.innerHTML = '<p class="field-hint">Consultando Supabase (PostgreSQL + RLS)...</p>';
    const status = await sb.checkConnection();
    const session = sb.getSession();
    const badge = document.getElementById('sb-dock-badge');

    if (badge) {
      if (!status.configured) {
        badge.textContent = 'Local';
        badge.style.background = '#6b372c';
      } else if (status.ok) {
        badge.textContent = 'Live';
        badge.style.background = '#2d6a4f';
      } else {
        badge.textContent = 'Error';
        badge.style.background = '#b42318';
      }
    }

    let myPagosHtml = '';
    if (status.configured && session) {
      const pagosRes = await sb.listMyPagos();
      if (pagosRes.ok && Array.isArray(pagosRes.data)) {
        myPagosHtml = pagosRes.data.length
          ? `<div class="table-wrap" style="margin-top:10px;"><table class="data-table"><thead><tr><th>Código</th><th>Método</th><th>Total CLP</th><th>Estado</th></tr></thead><tbody>${pagosRes.data
              .map(
                (p) =>
                  `<tr><td>${escapeHtml(p.reserva_codigo)}</td><td>${escapeHtml(p.metodo)}</td><td>${formatCLP(p.monto_total_clp)}</td><td>${escapeHtml(p.estado_validacion)}</td></tr>`
              )
              .join('')}</tbody></table></div>`
          : '<p class="field-hint" style="margin-top:8px;">Sin pagos propios registrados todavía para este usuario.</p>';
      } else {
        myPagosHtml = `<p class="field-hint" style="color:#b42318; margin-top:8px;">${escapeHtml(pagosRes.error || 'No se pudieron leer pagos.')}</p>`;
      }
    }

    const fichasHtml =
      status.ok && status.fichas.length
        ? `<ul style="margin:6px 0 0; padding-left:18px; font-size:0.86rem;">${status.fichas
            .map(
              (f) =>
                `<li><strong>${escapeHtml(f.titulo)}</strong> (${escapeHtml(f.comuna)}) · ${
                  f.es_empresa ? 'Empresa (Reservas + IVA)' : 'Vitrina (Solo WhatsApp)'
                } · Unidades: ${escapeHtml(String(f.unidades_iniciales))} &rarr; ${escapeHtml(String(f.unidades_actuales))}</li>`
            )
            .join('')}</ul>`
        : '';

    body.innerHTML = `
      <div class="notice ${status.ok ? 'notice-ok' : 'notice-warn'}" style="margin-bottom:14px;">
        <strong>Estado:</strong> ${
          !status.configured
            ? 'Modo local (falta pegar la clave pública anon/publishable en <code>services/supabaseConfig.js</code>).'
            : status.ok
            ? `Conectado a <code>${escapeHtml(sb.getConfig().url)}</code>`
            : `Error de conexión: ${escapeHtml(status.error || 'Desconocido')}`
        }
      </div>

      ${
        status.ok
          ? `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; margin-bottom:14px;">
              <div class="item-card" style="padding:10px;">
                <div class="field-hint">Planes activos</div>
                <strong style="font-size:1.2rem;">${status.planesCount}</strong>
              </div>
              <div class="item-card" style="padding:10px;">
                <div class="field-hint">Fichas publicadas</div>
                <strong style="font-size:1.2rem;">${status.fichasCount}</strong>
              </div>
              <div class="item-card" style="padding:10px;">
                <div class="field-hint">RLS anon (pagos)</div>
                <strong style="font-size:1.2rem; color:${status.pagosAnonVisible === 0 ? '#2d6a4f' : '#b42318'};">${status.pagosAnonVisible} filas (${status.pagosAnonVisible === 0 ? 'RLS OK' : 'Revisar'})</strong>
              </div>
            </div>
            <div style="margin-bottom:16px;">
              <strong style="font-size:0.9rem;">Fichas en vivo desde PostgreSQL (public.fichas):</strong>
              ${fichasHtml || '<p class="field-hint">No hay fichas publicadas aún.</p>'}
            </div>`
          : ''
      }

      ${
        status.configured
          ? `<div style="border-top:1px solid var(--border); padding-top:14px;">
              <h3 style="margin:0 0 8px; font-size:1rem;">Prueba real de Auth JWT + Escritura en public.pagos</h3>
              ${
                session
                  ? `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                      <span style="font-size:0.88rem;">Sesión activa: <strong>${escapeHtml(session.user.email)}</strong></span>
                      <button type="button" class="btn btn-outline btn-sm" id="btn-sb-logout">Cerrar sesión</button>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                      <select id="sb-test-metodo" aria-label="Método de pago de prueba" style="padding:8px 10px; border-radius:8px; border:1px solid var(--border);">
                        <option value="mercadopago">Mercado Pago (+19% IVA + 2%)</option>
                        <option value="kushki">Kushki (+19% IVA + 2%)</option>
                        <option value="transferencia">Transferencia (+19% IVA · 0% pasarela)</option>
                      </select>
                      <button type="button" class="btn btn-forest btn-sm" id="btn-sb-insert-pago">Insertar pago real en Supabase</button>
                    </div>
                    ${myPagosHtml}`
                  : `<form id="form-sb-auth" style="display:grid; gap:8px;">
                      <input type="email" id="sb-auth-email" placeholder="correo@ejemplo.cl" required style="padding:9px 10px; border:1px solid var(--border); border-radius:8px;">
                      <input type="password" id="sb-auth-pass" placeholder="Contraseña (mín. 6 caracteres)" minlength="6" required style="padding:9px 10px; border:1px solid var(--border); border-radius:8px;">
                      <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="submit" class="btn btn-forest btn-sm" data-sb-auth-mode="signin">Iniciar sesión</button>
                        <button type="button" class="btn btn-outline btn-sm" id="btn-sb-signup">Crear cuenta de prueba</button>
                      </div>
                      <p class="field-hint" style="margin:2px 0 0;">Usa un usuario creado en Supabase Authentication &rarr; Users (o crea uno nuevo si desactivaste confirmación por correo).</p>
                    </form>`
              }
            </div>`
          : ''
      }
    `;

    const authForm = document.getElementById('form-sb-auth');
    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('sb-auth-email').value;
        const pass = document.getElementById('sb-auth-pass').value;
        const res = await sb.signIn(email, pass);
        if (!res.ok) {
          showToast('Supabase Auth: ' + res.error, true);
          return;
        }
        showToast('Sesión real iniciada en Supabase Auth.');
        renderSupabaseLiveModal();
      });
    }

    const signupBtn = document.getElementById('btn-sb-signup');
    if (signupBtn) {
      signupBtn.addEventListener('click', async () => {
        const email = document.getElementById('sb-auth-email').value;
        const pass = document.getElementById('sb-auth-pass').value;
        if (!email || pass.length < 6) {
          showToast('Ingresa correo válido y contraseña de al menos 6 caracteres.', true);
          return;
        }
        const res = await sb.signUp(email, pass);
        if (!res.ok) {
          showToast('Registro Supabase: ' + res.error, true);
          return;
        }
        showToast(res.data && res.data.access_token ? 'Cuenta creada y sesión iniciada.' : 'Cuenta creada. Confirma el correo o inicia sesión.');
        renderSupabaseLiveModal();
      });
    }

    const logoutBtn = document.getElementById('btn-sb-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        await sb.signOut();
        showToast('Sesión de Supabase cerrada.');
        renderSupabaseLiveModal();
      });
    }

    const insertBtn = document.getElementById('btn-sb-insert-pago');
    if (insertBtn) {
      insertBtn.addEventListener('click', async () => {
        const metodo = document.getElementById('sb-test-metodo').value;
        const res = await sb.createTestPago(metodo);
        if (!res.ok) {
          showToast('Error al insertar en public.pagos: ' + res.error, true);
          return;
        }
        showToast('Pago guardado en PostgreSQL (public.pagos) con RLS.');
        renderSupabaseLiveModal();
      });
    }
  }

  /* ---------- Refresco del panel cuando otra ventana cambia las reservas ---------- */
  function initRefrescoReservas() {
    let pendiente = false;
    let conocidas = null;

    const ocupado = () => {
      const a = document.activeElement;
      const escribiendo = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      return Boolean(escribiendo || document.querySelector('.modal-backdrop.open') || appState.calShowHorariosEditor || TourEngine.active);
    };

    const avisarNuevas = async () => {
      const reservas = await Store.getReservas();
      const antes = conocidas;
      conocidas = new Map(reservas.map((r) => [r.id, r.estado]));
      if (!antes || appState.activeRole !== 'emprendedor') return;
      const nuevas = reservas.filter((r) => !antes.has(r.id) && r.emprendedorId === appState.empId);
      if (nuevas.length === 1) showToast(`Nueva reserva ${nuevas[0].codigo}: ${nuevas[0].clienteNombre}, ${formatCompactDateRange(nuevas[0].fechaInicio, nuevas[0].fechaFin)}.`);
      else if (nuevas.length > 1) showToast(`${nuevas.length} reservas nuevas.`);
    };

    const refrescar = async () => {
      if (!pendiente || ocupado()) return; // no interrumpe a quien está escribiendo
      pendiente = false;
      const y = window.scrollY;
      if (appState.activeRole === 'emprendedor' && ['calendario', 'reservas', 'marketing'].includes(appState.empTab)) await renderEmprendedorPanel();
      else if (appState.activeRole === 'viajero') await renderViajeroPanel();
      window.scrollTo({ top: y, behavior: 'instant' });
    };

    const alCambiar = async () => {
      pendiente = true;
      await avisarNuevas();
      await refreshNotificationBadge();
      await refrescar();
    };

    const enLocal = ['localhost', '127.0.0.1'].includes(global.location.hostname);
    if (enLocal && !(global.BioTourCompartidas && global.BioTourCompartidas.estaActivo())) {
      showToast('Las reservas no se están compartiendo entre ventanas. Reinicia el servidor con npx wrangler dev y recarga.', true);
    }
    Store.getReservas().then((rs) => { conocidas = new Map(rs.map((r) => [r.id, r.estado])); });
    global.addEventListener('biotour:datos-actualizados', alCambiar);
    // Otra pestaña del mismo navegador: solo si cambiaron las reservas o el calendario.
    const huella = (raw) => {
      try { const s = JSON.parse(raw); return JSON.stringify([s.reservas, s.disponibilidad, s.anotaciones]); } catch (_) { return ''; }
    };
    global.addEventListener('storage', (e) => {
      if (e.key === Store.STATE_KEY && huella(e.oldValue) !== huella(e.newValue)) alCambiar();
    });
    setInterval(refrescar, 2000);
  }

  function initSupabaseLiveBridge() {
    const sb = global.BioTourSupabase;
    if (!sb) return;

    const openBtn = document.getElementById('btn-open-supabase-panel');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const pop = document.getElementById('demo-popover');
        if (pop) pop.hidden = true;
        openModal('modal-supabase-live');
        renderSupabaseLiveModal();
      });
    }

    // Non-blocking background health ping so Lighthouse LCP/TBT stays unaffected
    sb.checkConnection().then((status) => {
      const badge = document.getElementById('sb-dock-badge');
      if (!badge) return;
      if (!status.configured) {
        badge.textContent = 'Local';
        badge.style.background = '#6b372c';
      } else if (status.ok) {
        badge.textContent = 'Live';
        badge.style.background = '#2d6a4f';
      } else {
        badge.textContent = 'Error';
        badge.style.background = '#b42318';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await Store.init();
    await Store.recordVisit('portal');
    initStaticClientElements();
    // Scroll-reveal liviano solo en secciones bajo el Hero (no afecta LCP ni Lighthouse)
    if (typeof IntersectionObserver !== 'undefined' && !(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      const revealEls = document.querySelectorAll('#portada-destacada-section, #destacados-duales-section, #catalogo-experiencias, .trust-strip');
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-revealed');
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      revealEls.forEach((el) => {
        el.classList.add('reveal-on-scroll');
        io.observe(el);
      });
    }
    applyLanguageTranslations();
    bindGlobalEvents();
    // Los botones ya responden: avisa a services/bootCheck.js que la app inició.
    // (No espera a la primera vista, que puede depender de servicios externos lentos.)
    global.__biotourReady = true;
    if (typeof global.__biotourHideBootError === 'function') global.__biotourHideBootError();
    initSupabaseLiveBridge();
    initRefrescoReservas();
    await refreshNotificationBadge();
    handleGcalReturn();
    if (appState.currentUser && appState.currentUser.rol === 'emprendedor') {
      if (appState.currentUser.emprendedorId) appState.empId = appState.currentUser.emprendedorId;
      await switchRole('emprendedor');
    } else if (appState.currentUser && appState.currentUser.rol === 'admin') {
      await switchRole('admin');
    } else {
      await renderClientCatalog();
      updateFloatingCartButton();
      const initialDestino = new URLSearchParams(window.location.search).get('destino');
      if (initialDestino) {
        await openFichaDetail(initialDestino, { skipHistory: true });
      }
    }

    window.addEventListener('popstate', async () => {
      if (appState.activeRole === 'admin' || appState.activeRole === 'emprendedor') return;
      const destino = new URLSearchParams(window.location.search).get('destino');
      const fichaView = document.getElementById('view-ficha-detalle');
      if (destino) {
        await openFichaDetail(destino, { skipHistory: true });
      } else if (fichaView && fichaView.classList.contains('active')) {
        await closeFichaDetail({ skipHistory: true });
      }
    });
  });
})(window);
