-- =============================================================================
-- BioTour x INACAP — Esquema Completo Productivo en Supabase (PostgreSQL 16)
-- Total: 38 tablas (37 tablas 3FN + public.pagos 100%) + 22 índices (B-Tree/GIN)
--        + 3 funciones endurecidas + 2 triggers + RLS en el 100% de las tablas.
-- Idempotente: puede ejecutarse directamente en Supabase SQL Editor.
-- =============================================================================

BEGIN;

DROP TABLE IF EXISTS
  public.usuarios,
  public.emprendedores,
  public.lista_negra_usuarios,
  public.planes_suscripcion,
  public.suscripciones_emprendedor,
  public.pagos_suscripcion,
  public.solicitudes_contenido_mensual,
  public.zonas,
  public.categorias,
  public.intereses,
  public.servicios,
  public.fichas,
  public.unidades_oferta,
  public.servicios_adicionales,
  public.modalidad_servicios_compatibles,
  public.cupones_descuento,
  public.ficha_multimedia,
  public.ficha_intereses,
  public.ficha_servicios,
  public.contenidos,
  public.verificaciones,
  public.destacados_portada,
  public.disponibilidad,
  public.reservas,
  public.reserva_items,
  public.cupon_usos,
  public.reserva_dias,
  public.comprobantes_reserva,
  public.liquidaciones_comision,
  public.liquidacion_detalle,
  public.resenas,
  public.solicitudes_reincorporacion,
  public.textos_legales,
  public.notificaciones,
  public.auditoria,
  public.contactos_directos,
  public.eventos_analitica,
  public.pagos
CASCADE;

-- =============================================================================
-- BioTour x INACAP — Esquema Unificado de Base de Datos v0.4 (PostgreSQL 16)
-- Total de tablas: 37 tablas relacionales + JSONB + Object Storage
-- Fuente de verdad compartida: Grupo 2 (Portal/PYME/Admin) + Grupo 1 (Reservas)
-- Modelo 100% basado en suscripción (0% comisión por reserva) + Add-on Portada 15d
-- Incluye: 3 Planes Oficiales (Presencia Digital / Impulso BioTour / A tu Medida),
--          3 Políticas Estandarizadas de Cancelación y SLAs de Reembolso,
--          Permanencia por Calidad (< 3,0 con >= 5 evaluaciones) y Reincorporación,
--          Moderación Obligatoria de Reseñas + 5 Criterios Opcionales + Google Reviews,
--          Google Calendar desde Plan 1, T&C v1.0 Viajeros (35) y Prestadores (29) + 8.1,
--          Modalidades y Servicios Adicionales Compatibles por Ficha Única,
--          Pago 50/50 (Voucher 1 y 2), Ventana 15 min, Lista Negra Ley 21.719 y ES/EN/PT.
-- =============================================================================

-- =============================================================================
-- 1. USUARIOS, PERFIL EMPRENDEDOR Y LISTA NEGRA ANTIFRAUDE (Ley 21.719)
-- =============================================================================

CREATE TABLE usuarios (
    id                           BIGSERIAL PRIMARY KEY,
    auth_user_id                 UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
    nombre                       VARCHAR(120) NOT NULL,
    email                        VARCHAR(180) NOT NULL UNIQUE,
    telefono                     VARCHAR(30),
    password_hash                TEXT,
    rol                          VARCHAR(20) NOT NULL
                                 CHECK (rol IN ('viajero', 'emprendedor', 'admin')),
    estado                       VARCHAR(30) NOT NULL DEFAULT 'activo'
                                 CHECK (estado IN ('activo', 'suspendido', 'bloqueado_lista_negra', 'anonimizado')),
    idioma_preferido             VARCHAR(5) NOT NULL DEFAULT 'es'
                                 CHECK (idioma_preferido IN ('es', 'en', 'pt')),
    consentimiento_privacidad_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_en                    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE emprendedores (
    id                           BIGSERIAL PRIMARY KEY,
    usuario_id                   BIGINT NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE RESTRICT,
    nombre_negocio               VARCHAR(150) NOT NULL,
    -- Permite persona natural (rut_personal) o empresa (rut_empresa); ambos opcionales al iniciar registro asistido
    rut_empresa                  VARCHAR(20),
    rut_personal                 VARCHAR(20),
    origen_registro              VARCHAR(25) NOT NULL DEFAULT 'autoregistro'
                                 CHECK (origen_registro IN ('autoregistro', 'asistido_biotour')),
    descripcion                  TEXT,
    comuna                       VARCHAR(80) NOT NULL,
    -- Datos bancarios editables por la PYME para recibir anticipo 50% (Voucher 1) y saldo 50% (Voucher 2)
    banco                        VARCHAR(80),
    tipo_cuenta                  VARCHAR(40),
    numero_cuenta                VARCHAR(50),
    rut_titular                  VARCHAR(20),
    email_transferencia          VARCHAR(180),
    politica_cancelacion_default         VARCHAR(20) NOT NULL DEFAULT 'moderada'
                                         CHECK (politica_cancelacion_default IN ('flexible', 'moderada', 'estricta')),
    -- Estándares de permanencia por calidad (< 3,0 real sin redondear con >= 5 evaluaciones verificadas) y aviso 8.1
    estado_permanencia                   VARCHAR(25) NOT NULL DEFAULT 'nuevo'
                                         CHECK (estado_permanencia IN ('nuevo', 'activo_destacado', 'activo', 'en_observacion', 'suspendido_calidad')),
    promedio_calificacion_real           NUMERIC(5, 4)
                                         CHECK (promedio_calificacion_real IS NULL OR (promedio_calificacion_real >= 1.0000 AND promedio_calificacion_real <= 5.0000)),
    total_evaluaciones_verificadas       INTEGER NOT NULL DEFAULT 0 CHECK (total_evaluaciones_verificadas >= 0),
    acepto_compromiso_calidad            BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_aceptacion_compromiso_calidad  TIMESTAMPTZ,
    fecha_suspension_calidad             TIMESTAMPTZ,
    fin_seguimiento_reincorporacion      TIMESTAMPTZ,
    -- Integración prioritaria Google Calendar (disponible desde Plan 1 — Presencia Digital)
    google_calendar_conectado            BOOLEAN NOT NULL DEFAULT FALSE,
    google_calendar_id                   VARCHAR(180),
    google_calendar_sync_token           TEXT,
    google_calendar_ultima_sync          TIMESTAMPTZ,
    -- Privacidad y consentimiento de publicación (Ley 21.719)
    autoriza_publicar_contacto           BOOLEAN NOT NULL DEFAULT FALSE,
    autoriza_publicar_ubicacion          BOOLEAN NOT NULL DEFAULT FALSE,
    estado_verificacion                  VARCHAR(30) NOT NULL DEFAULT 'en_revision'
                                         CHECK (estado_verificacion IN ('pendiente', 'en_revision', 'verificado', 'rechazado_recuperable', 'suspendido')),
    motivo_rechazo                       TEXT,
    creado_en                            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en                       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lista negra reversible antifraude con hashes SHA-256 (sin duplicar datos personales en claro)
CREATE TABLE lista_negra_usuarios (
    id                      BIGSERIAL PRIMARY KEY,
    usuario_id              BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    email_hash              CHAR(64) NOT NULL,
    telefono_hash           CHAR(64),
    motivo                  TEXT NOT NULL,
    registrado_por_admin_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    activo                  BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revertido_en            TIMESTAMPTZ,
    revertido_por_admin_id  BIGINT REFERENCES usuarios(id) ON DELETE SET NULL
);

-- =============================================================================
-- 2. MÓDULO DE SUSCRIPCIONES CONFIGURABLES Y PRODUCCIÓN MENSUAL DE CONTENIDO
-- =============================================================================

CREATE TABLE planes_suscripcion (
    id                           BIGSERIAL PRIMARY KEY,
    nombre                       VARCHAR(80) NOT NULL UNIQUE,
    descripcion                  TEXT,
    precio_clp                   NUMERIC(10, 0) NOT NULL CHECK (precio_clp >= 0),
    es_cotizable                 BOOLEAN NOT NULL DEFAULT FALSE,
    precio_texto                 VARCHAR(60),
    periodicidad                 VARCHAR(20) NOT NULL
                                 CHECK (periodicidad IN ('mensual', 'trimestral', 'semestral', 'anual')),
    dias_gracia_pago             INTEGER NOT NULL DEFAULT 5 CHECK (dias_gracia_pago >= 0),
    incluye_google_calendar      BOOLEAN NOT NULL DEFAULT TRUE,
    videos_mensuales_redes       INTEGER NOT NULL DEFAULT 0 CHECK (videos_mensuales_redes >= 0),
    -- NULL representa fichas ilimitadas (ej. Plan 3 — BioTour a tu Medida)
    limite_fichas                INTEGER DEFAULT 1 CHECK (limite_fichas IS NULL OR limite_fichas > 0),
    limite_multimedia_ficha      INTEGER NOT NULL DEFAULT 12 CHECK (limite_multimedia_ficha > 0),
    -- Modelo 100% por suscripción: 0% comisión por reserva
    porcentaje_comision_asociado NUMERIC(5, 2) NOT NULL DEFAULT 0.00
                                 CHECK (porcentaje_comision_asociado = 0.00),
    prioridad_busqueda           INTEGER NOT NULL DEFAULT 1,
    capacidades_json             JSONB NOT NULL DEFAULT '{}'::jsonb,
    es_plan_inicial              BOOLEAN NOT NULL DEFAULT FALSE,
    activo                       BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en                    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3 Planes Oficiales de Suscripción BioTour (valores referenciales sujetos a costos fijos, editables por Admin)
INSERT INTO planes_suscripcion (
    nombre,
    descripcion,
    precio_clp,
    es_cotizable,
    precio_texto,
    periodicidad,
    dias_gracia_pago,
    incluye_google_calendar,
    videos_mensuales_redes,
    limite_fichas,
    limite_multimedia_ficha,
    porcentaje_comision_asociado,
    prioridad_busqueda,
    capacidades_json,
    es_plan_inicial,
    activo
) VALUES
(
    'Plan 1 — Presencia Digital',
    'Tu emprendimiento visible, reservable y siempre disponible en BioTour. Perfil completo, gestión de reservas con Google Calendar, mayor visibilidad y 0% de comisión.',
    24990,
    FALSE,
    '$24.990 MENSUAL',
    'mensual',
    5,
    TRUE,
    0,
    1,
    12,
    0.00,
    1,
    '{"max_fichas": 1, "max_unidades_por_ficha": null, "max_fotos_por_ficha": 12, "max_videos_por_ficha": 0, "google_calendar": true, "videos_mensuales_redes": 0, "redes_difusion": [], "cupones_propios_alojamiento": false, "analitica_ctr": false, "creacion_contenido_mensual": false, "puede_comprar_portada_15d": true, "valores_referenciales_costos_fijos": true}'::jsonb,
    TRUE,
    TRUE
),
(
    'Plan 2 — Impulso BioTour',
    'Presencia en la plataforma + difusión mensual para atraer más reservas y visitantes. Incluye todo lo del Plan 1 más 1 video mensual producido y difundido en Instagram, Facebook, YouTube y TikTok.',
    119990,
    FALSE,
    '$119.990 MENSUAL',
    'mensual',
    5,
    TRUE,
    1,
    1,
    25,
    0.00,
    2,
    '{"max_fichas": 1, "max_unidades_por_ficha": null, "max_fotos_por_ficha": 20, "max_videos_por_ficha": 5, "google_calendar": true, "videos_mensuales_redes": 1, "redes_difusion": ["instagram", "facebook", "youtube", "tiktok"], "cupones_propios_alojamiento": false, "analitica_ctr": true, "creacion_contenido_mensual": true, "entregables_mensuales_incluidos": 1, "puede_comprar_portada_15d": true, "valores_referenciales_costos_fijos": true}'::jsonb,
    FALSE,
    TRUE
),
(
    'Plan 3 — BioTour a tu Medida',
    'Una solución integral, flexible y personalizada para potenciar al máximo tu emprendimiento: estrategia personalizada, mayor producción audiovisual, campañas de alto impacto y acompañamiento continuo.',
    0,
    TRUE,
    'Conversemos',
    'mensual',
    5,
    TRUE,
    2,
    NULL,
    45,
    0.00,
    3,
    '{"subtitulo": "Armemos tu plan ideal", "es_cotizable": true, "max_fichas": null, "max_unidades_por_ficha": null, "max_fotos_por_ficha": 40, "max_videos_por_ficha": 10, "google_calendar": true, "videos_mensuales_redes": 2, "redes_difusion": ["instagram", "facebook", "youtube", "tiktok"], "estrategia_personalizada": true, "campanas_alto_impacto": true, "acompanamiento_continuo": true, "cupones_propios_alojamiento": true, "cupon_solo_alojamiento": true, "analitica_ctr": true, "creacion_contenido_mensual": true, "entregables_mensuales_incluidos": 2, "puede_comprar_portada_15d": true, "valores_referenciales_costos_fijos": true}'::jsonb,
    FALSE,
    TRUE
)
ON CONFLICT (nombre) DO NOTHING;

CREATE TABLE suscripciones_emprendedor (
    id                                  BIGSERIAL PRIMARY KEY,
    emprendedor_id                      BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    plan_id                             BIGINT NOT NULL REFERENCES planes_suscripcion(id) ON DELETE RESTRICT,
    fecha_inicio                        DATE NOT NULL,
    fecha_fin                           DATE NOT NULL,
    estado                              VARCHAR(20) NOT NULL DEFAULT 'pendiente_pago'
                                        CHECK (estado IN ('pendiente_pago', 'activa', 'por_vencer', 'vencida', 'cancelada')),
    renovacion_automatica               BOOLEAN NOT NULL DEFAULT FALSE,
    -- Período de gracia de 5 días corridos tras vencimiento (T&C Prestadores v1.0)
    fin_periodo_gracia                  DATE,
    -- Devolución 100% solo para períodos futuros pagados y no iniciados (máx. 5 días hábiles)
    devolucion_periodos_futuros_estado  VARCHAR(25) NOT NULL DEFAULT 'no_aplica'
                                        CHECK (devolucion_periodos_futuros_estado IN ('no_aplica', 'solicitada', 'aprobada', 'reembolsada', 'rechazada')),
    creado_en                           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en                      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (fecha_fin >= fecha_inicio),
    CHECK (fin_periodo_gracia IS NULL OR fin_periodo_gracia >= fecha_fin)
);

CREATE TABLE pagos_suscripcion (
    id                      BIGSERIAL PRIMARY KEY,
    suscripcion_id          BIGINT NOT NULL REFERENCES suscripciones_emprendedor(id) ON DELETE RESTRICT,
    monto_pagado            NUMERIC(10, 0) NOT NULL CHECK (monto_pagado >= 0),
    periodo_cubierto        VARCHAR(50) NOT NULL,
    storage_key_comprobante TEXT NOT NULL,
    estado_validacion       VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                            CHECK (estado_validacion IN ('pendiente', 'validado', 'rechazado')),
    validado_por_admin_id   BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observacion             TEXT,
    validado_en             TIMESTAMPTZ,
    creado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seguimiento SLA mensual de producción de video y difusión en redes (Plan 2 Impulso BioTour y Plan 3 A tu Medida)
CREATE TABLE solicitudes_contenido_mensual (
    id                    BIGSERIAL PRIMARY KEY,
    emprendedor_id        BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE CASCADE,
    suscripcion_id        BIGINT REFERENCES suscripciones_emprendedor(id) ON DELETE SET NULL,
    periodo_mes           VARCHAR(7) NOT NULL CHECK (periodo_mes ~ '^\d{4}-(0[1-9]|1[0-2])$'),
    tipo_entregable       VARCHAR(40) NOT NULL
                          CHECK (tipo_entregable IN ('reel_video', 'carrusel_fotos', 'guion_contenido', 'paquete_mensual')),
    descripcion_solicitud TEXT,
    estado                VARCHAR(25) NOT NULL DEFAULT 'pendiente'
                          CHECK (estado IN ('pendiente', 'en_produccion', 'entregado', 'cancelado')),
    url_entregable        TEXT,
    asignado_admin_id     BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_limite_sla      DATE,
    entregado_en          TIMESTAMPTZ,
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 3. CATÁLOGO, TERRITORIO, UNIDADES DE OFERTA, CUPONES Y MULTIMEDIA (24h SLA)
-- =============================================================================

CREATE TABLE zonas (
    id          BIGSERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    comuna      VARCHAR(80) NOT NULL,
    descripcion TEXT
);

CREATE TABLE categorias (
    id     BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE intereses (
    id     BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE servicios (
    id     BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE fichas (
    id                   BIGSERIAL PRIMARY KEY,
    emprendedor_id       BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    zona_id              BIGINT NOT NULL REFERENCES zonas(id) ON DELETE RESTRICT,
    categoria_id         BIGINT NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
    titulo               VARCHAR(160) NOT NULL,
    tipo                 VARCHAR(20) NOT NULL
                         CHECK (tipo IN ('alojamiento', 'experiencia')),
    descripcion          TEXT NOT NULL,
    capacidad            INTEGER NOT NULL CHECK (capacidad > 0),
    camas                INTEGER CHECK (camas IS NULL OR camas >= 0),
    precio_base          NUMERIC(10, 0) NOT NULL CHECK (precio_base >= 0),
    tipo_cobro           VARCHAR(20) NOT NULL DEFAULT 'por_noche'
                         CHECK (tipo_cobro IN ('por_noche', 'por_persona', 'por_experiencia', 'por_unidad')),
    minimo_noches        INTEGER NOT NULL DEFAULT 1 CHECK (minimo_noches >= 1),
    hora_checkin         VARCHAR(20),
    hora_checkout        VARCHAR(20),
    ubicacion_aprox      VARCHAR(200) NOT NULL,
    reglas               TEXT,
    politicas            TEXT,
    -- 3 políticas estandarizadas (solo aplican a nuevas reservas, visibles antes de reservar):
    -- flexible (>=1d 100%, <24h 0%); moderada (>=5d 100%, 1-<5d 50%, <24h 0%); estricta (>=14d 100%, 7-<14d 50%, <7d 0%)
    politica_cancelacion      VARCHAR(20) NOT NULL DEFAULT 'moderada'
                              CHECK (politica_cancelacion IN ('flexible', 'moderada', 'estricta')),
    -- Integración complementaria de Google Reviews (indicador extra diferenciado de la calificación verificada BioTour)
    google_place_id           VARCHAR(120),
    google_maps_url           TEXT,
    google_rating_promedio    NUMERIC(3, 2)
                              CHECK (google_rating_promedio IS NULL OR (google_rating_promedio >= 1.00 AND google_rating_promedio <= 5.00)),
    google_total_resenas      INTEGER NOT NULL DEFAULT 0 CHECK (google_total_resenas >= 0),
    google_resenas_cache_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- Datos semi-estructurados: atributos por rubro y reglas escalables de precio
    atributos_extra           JSONB NOT NULL DEFAULT '{}'::jsonb,
    reglas_precio             JSONB NOT NULL DEFAULT '[]'::jsonb,
    estado                    VARCHAR(20) NOT NULL DEFAULT 'borrador'
                              CHECK (estado IN ('borrador', 'en_verificacion', 'publicado', 'rechazado', 'suspendido')),
    creado_en                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Modalidades de servicio dentro de una ficha única (ej. cabañas 2/4/6/8p, circuitos canopy 200/300/500m, tinajas)
CREATE TABLE unidades_oferta (
    id                          BIGSERIAL PRIMARY KEY,
    ficha_id                    BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    nombre                      VARCHAR(120) NOT NULL,
    descripcion                 TEXT,
    tipo_unidad                 VARCHAR(30) NOT NULL DEFAULT 'cabana'
                                CHECK (tipo_unidad IN ('cabana', 'habitacion', 'sitio_camping', 'tinaja', 'sesion_experiencia', 'otro')),
    capacidad_personas          INTEGER NOT NULL CHECK (capacidad_personas > 0),
    cantidad_stock              INTEGER NOT NULL DEFAULT 1 CHECK (cantidad_stock > 0),
    tarifa_base_clp             NUMERIC(10, 0) NOT NULL CHECK (tarifa_base_clp >= 0),
    horarios_json               JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- Sincronización bidireccional Google Calendar por modalidad/unidad (disponible desde Plan 1)
    google_calendar_conectado   BOOLEAN NOT NULL DEFAULT FALSE,
    google_calendar_id          VARCHAR(180),
    google_calendar_sync_token  TEXT,
    google_calendar_ultima_sync TIMESTAMPTZ,
    activo                      BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en                   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (ficha_id, nombre)
);

-- Servicios adicionales / complementarios configurados en la ficha única (tinaja, desayuno, traslados, equipamiento)
CREATE TABLE servicios_adicionales (
    id             BIGSERIAL PRIMARY KEY,
    ficha_id       BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    nombre         VARCHAR(120) NOT NULL,
    descripcion    TEXT,
    precio_clp     NUMERIC(10, 0) NOT NULL CHECK (precio_clp >= 0),
    activo         BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (ficha_id, nombre)
);

-- Matriz de compatibilidad: qué servicios adicionales pueden agregarse a cada modalidad de servicio
CREATE TABLE modalidad_servicios_compatibles (
    unidad_oferta_id      BIGINT NOT NULL REFERENCES unidades_oferta(id) ON DELETE CASCADE,
    servicio_adicional_id BIGINT NOT NULL REFERENCES servicios_adicionales(id) ON DELETE CASCADE,
    PRIMARY KEY (unidad_oferta_id, servicio_adicional_id)
);

-- Cupones de descuento: ID/código único por emprendimiento o campaña global; cupones PYME restringidos a Alojamiento
CREATE TABLE cupones_descuento (
    id                   BIGSERIAL PRIMARY KEY,
    codigo               VARCHAR(32) NOT NULL UNIQUE,
    alcance              VARCHAR(20) NOT NULL
                         CHECK (alcance IN ('global_biotour', 'emprendedor', 'suscripcion')),
    emprendedor_id       BIGINT REFERENCES emprendedores(id) ON DELETE CASCADE,
    ficha_id             BIGINT REFERENCES fichas(id) ON DELETE CASCADE,
    solo_alojamiento     BOOLEAN NOT NULL DEFAULT TRUE,
    tipo_descuento       VARCHAR(20) NOT NULL
                         CHECK (tipo_descuento IN ('porcentaje', 'monto_fijo_clp')),
    valor_descuento      NUMERIC(10, 2) NOT NULL CHECK (valor_descuento > 0),
    descuento_maximo_clp NUMERIC(10, 0) CHECK (descuento_maximo_clp IS NULL OR descuento_maximo_clp > 0),
    monto_minimo_clp     NUMERIC(10, 0) NOT NULL DEFAULT 0 CHECK (monto_minimo_clp >= 0),
    minimo_noches        INTEGER NOT NULL DEFAULT 1 CHECK (minimo_noches >= 1),
    asumido_por          VARCHAR(20) NOT NULL DEFAULT 'emprendedor'
                         CHECK (asumido_por IN ('biotour', 'emprendedor')),
    max_usos_totales     INTEGER NOT NULL CHECK (max_usos_totales > 0),
    usos_actuales        INTEGER NOT NULL DEFAULT 0,
    max_usos_por_usuario INTEGER NOT NULL DEFAULT 1 CHECK (max_usos_por_usuario > 0),
    vigencia_desde       TIMESTAMPTZ NOT NULL,
    vigencia_hasta       TIMESTAMPTZ NOT NULL,
    activo               BOOLEAN NOT NULL DEFAULT TRUE,
    creado_por_id        BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    creado_en            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (codigo = UPPER(TRIM(codigo)) AND LENGTH(TRIM(codigo)) >= 4),
    CHECK (usos_actuales >= 0 AND usos_actuales <= max_usos_totales),
    CHECK (vigencia_hasta > vigencia_desde),
    CHECK (tipo_descuento <> 'porcentaje' OR (valor_descuento > 0 AND valor_descuento <= 100)),
    CHECK (alcance <> 'emprendedor' OR emprendedor_id IS NOT NULL),
    CHECK (alcance <> 'emprendedor' OR solo_alojamiento = TRUE)
);

CREATE TABLE ficha_multimedia (
    id                  BIGSERIAL PRIMARY KEY,
    ficha_id            BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    subido_por_id       BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    origen              VARCHAR(20) NOT NULL
                        CHECK (origen IN ('emprendedor', 'admin_biotour')),
    tipo                VARCHAR(20) NOT NULL
                        CHECK (tipo IN ('foto', 'video', 'tour_360')),
    seccion_galeria     VARCHAR(40) NOT NULL DEFAULT 'alojamiento'
                        CHECK (seccion_galeria IN ('alojamiento', 'experiencia', 'instalaciones')),
    storage_key         TEXT NOT NULL UNIQUE,
    url_publica         TEXT NOT NULL,
    url_preview_corto   TEXT,
    mime_type           VARCHAR(60) NOT NULL,
    tamano_bytes        BIGINT NOT NULL CHECK (tamano_bytes > 0),
    duracion_seg        INTEGER CHECK (duracion_seg IS NULL OR (duracion_seg > 0 AND duracion_seg <= 60)),
    estado_moderacion   VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                        CHECK (estado_moderacion IN ('pendiente', 'aprobada', 'rechazada', 'eliminada')),
    motivo_rechazo      TEXT,
    moderacion_vence_en TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
    eliminado_en        TIMESTAMPTZ,
    orden               INTEGER NOT NULL DEFAULT 1,
    creado_en           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ficha_intereses (
    ficha_id   BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    interes_id BIGINT NOT NULL REFERENCES intereses(id) ON DELETE CASCADE,
    PRIMARY KEY (ficha_id, interes_id)
);

CREATE TABLE ficha_servicios (
    ficha_id    BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    servicio_id BIGINT NOT NULL REFERENCES servicios(id) ON DELETE CASCADE,
    PRIMARY KEY (ficha_id, servicio_id)
);

CREATE TABLE contenidos (
    id         BIGSERIAL PRIMARY KEY,
    ficha_id   BIGINT REFERENCES fichas(id) ON DELETE SET NULL,
    zona_id    BIGINT REFERENCES zonas(id) ON DELETE SET NULL,
    plataforma VARCHAR(20) NOT NULL
               CHECK (plataforma IN ('tiktok', 'instagram', 'facebook', 'youtube')),
    url        TEXT NOT NULL,
    titulo     VARCHAR(180) NOT NULL,
    creado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE verificaciones (
    id         BIGSERIAL PRIMARY KEY,
    ficha_id   BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    admin_id   BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    estado     VARCHAR(20) NOT NULL CHECK (estado IN ('aprobada', 'observada', 'rechazada')),
    comentario TEXT,
    creado_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add-on promocional de portada por 15 días en el portal principal
CREATE TABLE destacados_portada (
    id                      BIGSERIAL PRIMARY KEY,
    ficha_id                BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    emprendedor_id          BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    fecha_inicio            DATE NOT NULL,
    fecha_fin               DATE NOT NULL,
    monto_clp               NUMERIC(10, 0) NOT NULL CHECK (monto_clp >= 0),
    storage_key_comprobante TEXT,
    estado                  VARCHAR(25) NOT NULL DEFAULT 'pendiente_pago'
                            CHECK (estado IN ('pendiente_pago', 'activo', 'expirado', 'cancelado')),
    aprobado_por_admin_id   BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    creado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (fecha_fin >= fecha_inicio)
);

-- =============================================================================
-- 4. DISPONIBILIDAD POR UNIDAD, CARRITO DE RESERVAS Y PAGO 50/50 (VOUCHER 1 Y 2)
-- =============================================================================

CREATE TABLE disponibilidad (
    id             BIGSERIAL PRIMARY KEY,
    ficha_id       BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    unidad_id      BIGINT NOT NULL REFERENCES unidades_oferta(id) ON DELETE CASCADE,
    fecha          DATE NOT NULL,
    bloque_horario VARCHAR(40) NOT NULL DEFAULT 'dia_completo',
    estado         VARCHAR(20) NOT NULL DEFAULT 'libre'
                   CHECK (estado IN ('libre', 'reservado', 'bloqueado')),
    cupo_total     INTEGER NOT NULL DEFAULT 1 CHECK (cupo_total >= 1),
    cupo_reservado INTEGER NOT NULL DEFAULT 0,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (unidad_id, fecha, bloque_horario),
    CHECK (cupo_reservado >= 0 AND cupo_reservado <= cupo_total)
);

CREATE TABLE reservas (
    id                             BIGSERIAL PRIMARY KEY,
    ficha_id                       BIGINT NOT NULL REFERENCES fichas(id) ON DELETE RESTRICT,
    usuario_id                     BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    contenido_id                   BIGINT REFERENCES contenidos(id) ON DELETE SET NULL,
    codigo_reserva                 VARCHAR(24) NOT NULL UNIQUE,
    nombre_contacto                VARCHAR(120) NOT NULL,
    email_contacto                 VARCHAR(180) NOT NULL,
    telefono_contacto              VARCHAR(30) NOT NULL,
    fecha_inicio                   DATE NOT NULL,
    fecha_fin                      DATE NOT NULL,
    num_personas                   INTEGER NOT NULL CHECK (num_personas > 0),
    cupon_id                       BIGINT REFERENCES cupones_descuento(id) ON DELETE SET NULL,
    precio_bruto_clp               NUMERIC(10, 0) NOT NULL CHECK (precio_bruto_clp >= 0),
    descuento_aplicado_clp         NUMERIC(10, 0) NOT NULL DEFAULT 0 CHECK (descuento_aplicado_clp >= 0),
    precio_total                   NUMERIC(10, 0) NOT NULL CHECK (precio_total >= 0),
    monto_anticipo_50_clp          INT NOT NULL DEFAULT 0 CHECK (monto_anticipo_50_clp >= 0),
    monto_saldo_llegada_clp        INT NOT NULL DEFAULT 0 CHECK (monto_saldo_llegada_clp >= 0),
    expira_transferencia_en        TIMESTAMPTZ,
    voucher_2_url                  TEXT,
    voucher_2_confirmado           BOOLEAN NOT NULL DEFAULT FALSE,
    politica_cancelacion_snapshot  VARCHAR(20) NOT NULL DEFAULT 'moderada'
                                   CHECK (politica_cancelacion_snapshot IN ('flexible', 'moderada', 'estricta')),
    -- Trazabilidad SLA de cancelación y reembolso (resp. <=24h corridas, reembolso <=3 días hábiles + comprobante)
    fecha_solicitud_cancelacion    TIMESTAMPTZ,
    fecha_respuesta_cancelacion    TIMESTAMPTZ,
    porcentaje_reembolso_aplicado  SMALLINT
                                   CHECK (porcentaje_reembolso_aplicado IS NULL OR porcentaje_reembolso_aplicado IN (0, 50, 100)),
    fecha_reembolso_efectuado      TIMESTAMPTZ,
    comprobante_reembolso_url      TEXT,
    estado                         VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                                   CHECK (estado IN ('pendiente', 'reservado', 'rechazada', 'cancelada', 'completada', 'expirada')),
    origen                         VARCHAR(20) NOT NULL DEFAULT 'plataforma'
                                   CHECK (origen IN ('plataforma', 'manual')),
    notas                          TEXT,
    consentimiento_privacidad_en   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_en                      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (fecha_fin >= fecha_inicio),
    CHECK (precio_total = precio_bruto_clp - descuento_aplicado_clp),
    CHECK (origen = 'manual' OR usuario_id IS NOT NULL)
);

-- Ítems del carrito de reservas por emprendimiento (modalidad seleccionada + servicios adicionales compatibles)
CREATE TABLE reserva_items (
    id                    BIGSERIAL PRIMARY KEY,
    reserva_id            BIGINT NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
    unidad_id             BIGINT NOT NULL REFERENCES unidades_oferta(id) ON DELETE RESTRICT,
    servicio_adicional_id BIGINT REFERENCES servicios_adicionales(id) ON DELETE RESTRICT,
    cantidad              INTEGER NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    bloque_horario        VARCHAR(40) NOT NULL DEFAULT 'dia_completo',
    precio_unitario_clp   NUMERIC(10, 0) NOT NULL DEFAULT 0 CHECK (precio_unitario_clp >= 0),
    subtotal_clp          NUMERIC(10, 0) NOT NULL CHECK (subtotal_clp >= 0),
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE NULLS NOT DISTINCT (reserva_id, unidad_id, bloque_horario, servicio_adicional_id)
);

-- Trazabilidad de uso de cupones (máx. 1 cupón por reserva, liberación ante rechazo/cancelación)
CREATE TABLE cupon_usos (
    id                   BIGSERIAL PRIMARY KEY,
    cupon_id             BIGINT NOT NULL REFERENCES cupones_descuento(id) ON DELETE RESTRICT,
    reserva_id           BIGINT UNIQUE REFERENCES reservas(id) ON DELETE CASCADE,
    pago_suscripcion_id  BIGINT UNIQUE REFERENCES pagos_suscripcion(id) ON DELETE CASCADE,
    email_beneficiario   VARCHAR(180) NOT NULL,
    monto_descontado_clp NUMERIC(10, 0) NOT NULL CHECK (monto_descontado_clp >= 0),
    estado               VARCHAR(20) NOT NULL DEFAULT 'aplicado'
                         CHECK (estado IN ('aplicado', 'confirmado', 'liberado')),
    creado_en            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK ((reserva_id IS NOT NULL) <> (pago_suscripcion_id IS NOT NULL))
);

CREATE TABLE reserva_dias (
    id                BIGSERIAL PRIMARY KEY,
    reserva_id        BIGINT NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
    disponibilidad_id BIGINT NOT NULL REFERENCES disponibilidad(id) ON DELETE RESTRICT,
    fecha             DATE NOT NULL,
    cupos_tomados     INTEGER NOT NULL DEFAULT 1 CHECK (cupos_tomados > 0),
    UNIQUE (reserva_id, disponibilidad_id)
);

-- Voucher 1: Comprobante de anticipo 50% por transferencia directa Viajero -> PYME
CREATE TABLE comprobantes_reserva (
    id                          BIGSERIAL PRIMARY KEY,
    reserva_id                  BIGINT NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
    subido_por_usuario_id       BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    storage_key_privado         TEXT NOT NULL,
    mime_type                   VARCHAR(60) NOT NULL,
    monto_pagado_real           NUMERIC(10, 0) CHECK (monto_pagado_real IS NULL OR monto_pagado_real >= 0),
    estado                      VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                                CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    validado_por_emprendedor_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observacion                 TEXT,
    creado_en                   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    validado_en                 TIMESTAMPTZ
);

-- Consolidado operativo "Movimientos Pymes" (modelo 100% suscripción con 0% comisión por reserva;
-- Voucher 2 de saldo 50% en llegada se registra directamente en reservas)
CREATE TABLE liquidaciones_comision (
    id                    BIGSERIAL PRIMARY KEY,
    emprendedor_id        BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    periodo_desde         DATE NOT NULL,
    periodo_hasta         DATE NOT NULL,
    monto_base_reservas   NUMERIC(12, 0) NOT NULL CHECK (monto_base_reservas >= 0),
    porcentaje_comision   NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (porcentaje_comision = 0.00),
    monto_comision_total  NUMERIC(12, 0) NOT NULL DEFAULT 0 CHECK (monto_comision_total = 0),
    estado                VARCHAR(25) NOT NULL DEFAULT 'borrador'
                          CHECK (estado IN ('borrador', 'cerrado', 'anulada')),
    fecha_envio_correo    TIMESTAMPTZ,
    storage_key_voucher2  TEXT,
    validado_por_admin_id BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    validado_en           TIMESTAMPTZ,
    CHECK (periodo_hasta >= periodo_desde)
);

CREATE TABLE liquidacion_detalle (
    id                  BIGSERIAL PRIMARY KEY,
    liquidacion_id      BIGINT NOT NULL REFERENCES liquidaciones_comision(id) ON DELETE CASCADE,
    reserva_id          BIGINT NOT NULL UNIQUE REFERENCES reservas(id) ON DELETE RESTRICT,
    monto_reserva       NUMERIC(10, 0) NOT NULL CHECK (monto_reserva >= 0),
    monto_comision_item NUMERIC(10, 0) NOT NULL DEFAULT 0 CHECK (monto_comision_item = 0)
);

-- =============================================================================
-- 5. RESEÑAS MODERADAS, TEXTOS LEGALES, NOTIFICACIONES, AUDITORÍA Y ANALÍTICA
-- =============================================================================

-- Reseñas exclusivas de viajeros con reserva completada (ventana 30 días); visibles solo tras moderación obligatoria de BioTour
CREATE TABLE resenas (
    id                          BIGSERIAL PRIMARY KEY,
    reserva_id                  BIGINT NOT NULL UNIQUE REFERENCES reservas(id) ON DELETE CASCADE,
    ficha_id                    BIGINT NOT NULL REFERENCES fichas(id) ON DELETE CASCADE,
    usuario_id                  BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    -- Calificación general obligatoria (1-5 estrellas), independiente de criterios_especificos_json
    estrellas                   SMALLINT NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
    -- 5 criterios específicos opcionales (atencion_hospitalidad, limpieza_mantenimiento, cumplimiento_ofrecido, calidad_seguridad, relacion_precio_calidad)
    criterios_especificos_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
    comentario                  TEXT,
    -- Derecho a respuesta pública del prestador turístico (T&C v1.0)
    respuesta_emprendedor       TEXT,
    fecha_respuesta_emprendedor TIMESTAMPTZ,
    -- Ventana de 30 días corridos posteriores a la finalización del servicio
    ventana_30_dias_valida      BOOLEAN NOT NULL DEFAULT TRUE,
    estado_moderacion           VARCHAR(25) NOT NULL DEFAULT 'pendiente'
                                CHECK (estado_moderacion IN ('pendiente', 'aprobada', 'oculta', 'eliminada_abuso')),
    visible_publicamente        BOOLEAN NOT NULL DEFAULT FALSE,
    moderado_por_admin_id       BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    moderado_en                 TIMESTAMPTZ,
    creado_en                   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Solicitudes de reincorporación tras suspensión por calidad (< 3,0 con >= 5 evaluaciones verificadas — Cláusula 17 T&C Prestadores)
-- Espera mínima 30 días corridos (salvo revisión inmediata por error/fraude), resolución máx. 10 días hábiles, seguimiento 90 días corridos
CREATE TABLE solicitudes_reincorporacion (
    id                      BIGSERIAL PRIMARY KEY,
    emprendedor_id          BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    fecha_suspension_origen TIMESTAMPTZ NOT NULL,
    fecha_solicitud         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    justificacion_mejoras   TEXT NOT NULL,
    evidencia_mejoras_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    motivo_excepcion_fraude BOOLEAN NOT NULL DEFAULT FALSE,
    estado                  VARCHAR(25) NOT NULL DEFAULT 'pendiente'
                            CHECK (estado IN ('pendiente', 'en_evaluacion', 'aprobada', 'rechazada')),
    fecha_limite_resolucion DATE,
    resuelto_por_admin_id   BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    observacion_resolucion  TEXT,
    resuelto_en             TIMESTAMPTZ,
    fin_seguimiento_90_dias TIMESTAMPTZ,
    creado_en               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (motivo_excepcion_fraude = TRUE OR (fecha_solicitud - fecha_suspension_origen) >= INTERVAL '30 days')
);

-- Textos legales versionados por idioma (ES, EN, PT) — T&C Viajeros (35 cláusulas), T&C Prestadores (29 cláusulas) y Aviso 8.1
CREATE TABLE textos_legales (
    id             BIGSERIAL PRIMARY KEY,
    tipo           VARCHAR(40) NOT NULL
                   CHECK (tipo IN (
                       'terminos_viajeros',
                       'terminos_prestadores',
                       'compromiso_calidad_prestador',
                       'politica_privacidad',
                       'politica_cancelacion'
                   )),
    idioma         VARCHAR(5) NOT NULL DEFAULT 'es'
                   CHECK (idioma IN ('es', 'en', 'pt')),
    version        VARCHAR(20) NOT NULL,
    titulo         VARCHAR(160) NOT NULL,
    contenido      TEXT NOT NULL,
    vigente        BOOLEAN NOT NULL DEFAULT FALSE,
    creado_por_id  BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    creado_en      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tipo, idioma, version)
);

-- Textos legales oficiales v1.0 (Viajeros 35 cláusulas, Prestadores 29 cláusulas y Aviso Obligatorio 8.1)
INSERT INTO textos_legales (tipo, idioma, version, titulo, contenido, vigente) VALUES
(
    'terminos_viajeros',
    'es',
    'v1.0',
    'Términos y Condiciones de Uso — Viajeros (35 cláusulas)',
    'BioTour — Términos y Condiciones para Viajeros v1.0 (35 cláusulas): intermediación tecnológica sin comisión para viajeros; reserva de dirección exacta y contacto directo del prestador hasta confirmar la reserva; transferencia bancaria directa 50/50 (Voucher 1 y Voucher 2); 3 políticas estandarizadas de cancelación (Flexible, Moderada, Estricta) con respuesta máx. 24h corridas y reembolso máx. 3 días hábiles; reseñas verificadas dentro de 30 días corridos con moderación obligatoria de BioTour; derechos del consumidor conforme a la Ley N.º 19.496 y protección de datos Ley N.º 21.719.',
    TRUE
),
(
    'terminos_viajeros',
    'en',
    'v1.0',
    'Terms and Conditions of Use — Travelers (35 clauses)',
    'BioTour — Traveler Terms and Conditions v1.0 (35 clauses): technology intermediation with 0% traveler fee; exact address and direct contact withheld until booking confirmation; direct 50/50 bank transfer; 3 standardized cancellation policies (Flexible, Moderate, Strict) with 24h response and 3 business days refund SLA; verified reviews within 30 calendar days subject to mandatory BioTour moderation; Chilean Consumer Protection Law 19.496 and Data Protection Law 21.719.',
    TRUE
),
(
    'terminos_viajeros',
    'pt',
    'v1.0',
    'Termos e Condições de Uso — Viajantes (35 cláusulas)',
    'BioTour — Termos e Condições para Viajantes v1.0 (35 cláusulas): intermediação tecnológica sem comissão para viajantes; endereço exato e contato direto liberados somente após confirmação da reserva; transferência bancária direta 50/50; 3 políticas padronizadas de cancelamento (Flexível, Moderada, Estrita) com resposta em até 24h e reembolso em até 3 dias úteis; avaliações verificadas em até 30 dias corridos com moderação obrigatória da BioTour; Lei 19.496 e Lei 21.719.',
    TRUE
),
(
    'terminos_prestadores',
    'es',
    'v1.0',
    'Términos y Condiciones para Prestadores Turísticos (29 cláusulas)',
    'BioTour — Términos y Condiciones para Prestadores Turísticos v1.0 (29 cláusulas): registro y cumplimiento normativo SERNATUR; modelo 100% suscripción mensual (0% comisión) con renovación automática desactivable, período de gracia de 5 días corridos tras vencimiento y devolución 100% solo de períodos futuros pagados y no iniciados en máx. 5 días hábiles; cumplimiento obligatorio de reservas confirmadas y políticas estandarizadas de cancelación (respuesta <=24h corridas, reembolso <=3 días hábiles con comprobante); estándares de permanencia por calidad (< 3,0 real con >= 5 evaluaciones verificadas implica suspensión inmediata) y procedimiento de reincorporación (cláusula 17: 30 días de espera, 10 días hábiles de resolución, 90 días de seguimiento).',
    TRUE
),
(
    'compromiso_calidad_prestador',
    'es',
    'v1.0',
    'Compromiso con la calidad — Estándares de permanencia BioTour (Aviso 8.1)',
    'Compromiso con la calidad — Estándares de permanencia BioTour: Activo destacado (4,5–5,0 ★), Activo (4,0–4,4 ★), En observación (3,0–3,9 ★), Suspensión* (< 3,0 ★ con mínimo 5 evaluaciones verificadas). Condición de permanencia: Los prestadores turísticos cuya calificación promedio sea inferior a 3,0 estrellas y cuenten con al menos cinco evaluaciones verificadas serán suspendidos inmediatamente de BioTour. Su eventual reincorporación estará sujeta a evaluación, una vez transcurridos al menos 30 días desde la suspensión. Declaración obligatoria: Declaro haber leído y comprendido los estándares de calidad y las condiciones de permanencia en BioTour.',
    TRUE
)
ON CONFLICT (tipo, idioma, version) DO NOTHING;

CREATE TABLE notificaciones (
    id                    BIGSERIAL PRIMARY KEY,
    usuario_id            BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    reserva_id            BIGINT REFERENCES reservas(id) ON DELETE SET NULL,
    tipo                  VARCHAR(40) NOT NULL
                          CHECK (tipo IN (
                              'nueva_solicitud',
                              'confirmacion',
                              'rechazo',
                              'suscripcion',
                              'aviso',
                              'foto_nueva_24h',
                              'nueva_calificacion',
                              'alerta_permanencia_bajo_3',
                              'suspension_calidad',
                              'solicitud_reincorporacion',
                              'afiliacion_pendiente'
                          )),
    canal                 VARCHAR(20) NOT NULL CHECK (canal IN ('correo', 'whatsapp', 'interno')),
    destinatario_contacto VARCHAR(180) NOT NULL,
    mensaje               TEXT NOT NULL,
    estado                VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                          CHECK (estado IN ('pendiente', 'enviada', 'fallida')),
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    enviado_en            TIMESTAMPTZ
);

CREATE TABLE auditoria (
    id           BIGSERIAL PRIMARY KEY,
    usuario_id   BIGINT REFERENCES usuarios(id) ON DELETE SET NULL,
    accion       VARCHAR(80) NOT NULL,
    entidad      VARCHAR(60) NOT NULL,
    entidad_id   BIGINT NOT NULL,
    detalle_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_origen    INET,
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Derivaciones directas trazables: por defecto hacia WhatsApp oficial BioTour (concierge)
CREATE TABLE contactos_directos (
    id                 BIGSERIAL PRIMARY KEY,
    codigo_seguimiento VARCHAR(24) NOT NULL UNIQUE,
    ficha_id           BIGINT NOT NULL REFERENCES fichas(id) ON DELETE RESTRICT,
    emprendedor_id     BIGINT NOT NULL REFERENCES emprendedores(id) ON DELETE RESTRICT,
    canal              VARCHAR(20) NOT NULL CHECK (canal IN ('whatsapp', 'telefono')),
    destino_tipo       VARCHAR(30) NOT NULL DEFAULT 'biotour_concierge'
                       CHECK (destino_tipo IN ('biotour_concierge', 'emprendedor_autorizado')),
    motivo             VARCHAR(120),
    viajero_nombre     VARCHAR(120),
    estado_seguimiento VARCHAR(25) NOT NULL DEFAULT 'registrado'
                       CHECK (estado_seguimiento IN ('registrado', 'respondido', 'convertido_reserva', 'sin_desenlace')),
    creado_en          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Eventos semi-estructurados del embudo de conversión CTR (vista -> clic_unidad -> inicio_checkout -> reserva_confirmada)
CREATE TABLE eventos_analitica (
    id           BIGSERIAL PRIMARY KEY,
    tipo_evento  VARCHAR(40) NOT NULL
                 CHECK (tipo_evento IN (
                     'vista_ficha',
                     'clic_unidad',
                     'clic_reel',
                     'busqueda_portal',
                     'inicio_reserva',
                     'inicio_checkout',
                     'reserva_confirmada'
                 )),
    ficha_id     BIGINT REFERENCES fichas(id) ON DELETE SET NULL,
    unidad_id    BIGINT REFERENCES unidades_oferta(id) ON DELETE SET NULL,
    contenido_id BIGINT REFERENCES contenidos(id) ON DELETE SET NULL,
    payload      JSONB NOT NULL DEFAULT '{}'::jsonb,
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 6. ÍNDICES DE RENDIMIENTO, UNICIDAD PARCIAL Y BÚSQUEDA (GIN para JSONB)
-- =============================================================================

CREATE INDEX idx_fichas_busqueda          ON fichas (estado, zona_id, categoria_id, precio_base);
CREATE INDEX idx_fichas_atributos_gin     ON fichas USING GIN (atributos_extra);
CREATE INDEX idx_fichas_google_place      ON fichas (google_place_id) WHERE google_place_id IS NOT NULL;
CREATE INDEX idx_emprendedores_permanencia ON emprendedores (estado_permanencia, promedio_calificacion_real);
CREATE INDEX idx_unidades_ficha_activo    ON unidades_oferta (ficha_id, activo);
CREATE INDEX idx_serv_adic_ficha_activo   ON servicios_adicionales (ficha_id, activo);
CREATE INDEX idx_reincorporacion_emp      ON solicitudes_reincorporacion (emprendedor_id, estado, fecha_solicitud DESC);
CREATE INDEX idx_multimedia_ficha_mod     ON ficha_multimedia (ficha_id, estado_moderacion, orden) WHERE eliminado_en IS NULL;
CREATE INDEX idx_disp_unidad_fecha        ON disponibilidad (unidad_id, fecha, bloque_horario, estado);
CREATE INDEX idx_disp_ficha_fecha         ON disponibilidad (ficha_id, fecha, bloque_horario, estado);
CREATE INDEX idx_reservas_ficha_estado    ON reservas (ficha_id, estado, fecha_inicio);
CREATE INDEX idx_reserva_items_reserva    ON reserva_items (reserva_id, unidad_id);
CREATE INDEX idx_suscrip_emp_estado       ON suscripciones_emprendedor (emprendedor_id, estado, fecha_fin);
CREATE INDEX idx_cupones_codigo_activo    ON cupones_descuento (codigo, activo, vigencia_hasta);
CREATE INDEX idx_cupon_usos_email         ON cupon_usos (cupon_id, email_beneficiario, estado);
CREATE INDEX idx_destacados_activos       ON destacados_portada (estado, fecha_inicio, fecha_fin);
CREATE INDEX idx_resenas_ficha_visible    ON resenas (ficha_id, visible_publicamente, estrellas);
CREATE INDEX idx_resenas_criterios_gin    ON resenas USING GIN (criterios_especificos_json);
CREATE INDEX idx_contactos_emp_fecha      ON contactos_directos (emprendedor_id, creado_en DESC);
CREATE INDEX idx_eventos_ficha_fecha      ON eventos_analitica (ficha_id, tipo_evento, creado_en DESC);
CREATE INDEX idx_eventos_payload_gin      ON eventos_analitica USING GIN (payload);
CREATE UNIQUE INDEX idx_lista_negra_email_activo ON lista_negra_usuarios (email_hash) WHERE activo = TRUE;
CREATE UNIQUE INDEX idx_textos_legales_vigente   ON textos_legales (tipo, idioma) WHERE vigente = TRUE;

-- =============================================================================
-- 7. FUNCIONES TRANSACCIONALES ANTI-DOBLE RESERVA MULTI-UNIDAD Y TRIGGERS
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_confirmar_reserva_atomica(
    p_reserva_id      BIGINT,
    p_emprendedor_uid BIGINT,
    p_monto_pagado    NUMERIC
) RETURNS VOID AS $$
DECLARE
    v_reserva           RECORD;
    v_comp_id           BIGINT;
    v_comp_creado_en    TIMESTAMPTZ;
    v_item              RECORD;
    v_dia               RECORD;
    v_total_items       INTEGER := 0;
    v_dias_encontrados  INTEGER := 0;
    v_anticipo_esperado INT;
    v_saldo_esperado    INT;
BEGIN
    SELECT r.id,
           r.ficha_id,
           r.usuario_id,
           r.origen,
           r.fecha_inicio,
           r.fecha_fin,
           r.precio_total,
           r.monto_anticipo_50_clp,
           r.monto_saldo_llegada_clp,
           r.expira_transferencia_en,
           r.estado
      INTO v_reserva
      FROM reservas r
     WHERE r.id = p_reserva_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La reserva % no existe.', p_reserva_id;
    END IF;

    IF v_reserva.estado <> 'pendiente' THEN
        RAISE EXCEPTION 'La reserva % no se encuentra en estado pendiente (estado actual: %).', p_reserva_id, v_reserva.estado;
    END IF;

    IF v_reserva.origen = 'plataforma' AND v_reserva.usuario_id IS NULL THEN
        RAISE EXCEPTION 'Las reservas realizadas en plataforma requieren un viajero autenticado.';
    END IF;

    -- Verificar existencia de Voucher 1 y vigencia de la ventana de 15 minutos
    SELECT id, creado_en
      INTO v_comp_id, v_comp_creado_en
      FROM comprobantes_reserva
     WHERE reserva_id = p_reserva_id
       AND estado = 'pendiente'
     ORDER BY id DESC
     LIMIT 1
     FOR UPDATE;

    IF v_reserva.origen = 'plataforma' AND v_comp_id IS NULL THEN
        RAISE EXCEPTION 'Sin comprobante Voucher 1 adjunto, la reserva % no puede confirmarse.', p_reserva_id;
    END IF;

    IF v_reserva.expira_transferencia_en IS NOT NULL THEN
        IF (v_comp_id IS NULL AND NOW() > v_reserva.expira_transferencia_en)
           OR (v_comp_id IS NOT NULL AND v_comp_creado_en > v_reserva.expira_transferencia_en) THEN
            UPDATE reservas
               SET estado = 'expirada',
                   actualizado_en = NOW()
             WHERE id = p_reserva_id;
            RAISE EXCEPTION 'La ventana de 15 minutos para transferir el anticipo expiró en la reserva %.', p_reserva_id;
        END IF;
    END IF;

    -- Validar esquema 50/50 (Voucher 1 = 50% anticipo, Voucher 2 = 50% saldo al llegar)
    v_anticipo_esperado := ROUND(v_reserva.precio_total * 0.50)::INT;
    v_saldo_esperado := v_reserva.precio_total::INT - v_anticipo_esperado;

    IF v_reserva.monto_anticipo_50_clp > 0
       AND (v_reserva.monto_anticipo_50_clp + v_reserva.monto_saldo_llegada_clp) <> v_reserva.precio_total::INT THEN
        RAISE EXCEPTION 'El desglose 50/50 de la reserva % no coincide con el total (% CLP).', p_reserva_id, v_reserva.precio_total;
    END IF;

    IF p_monto_pagado < v_anticipo_esperado THEN
        RAISE EXCEPTION 'El monto pagado (% CLP) es inferior al anticipo 50%% requerido (% CLP).', p_monto_pagado, v_anticipo_esperado;
    END IF;

    -- Bloqueo pesimista determinista por cada modalidad/unidad (excluyendo servicios adicionales compatibles)
    FOR v_item IN
        SELECT ri.unidad_id, ri.cantidad, ri.bloque_horario
          FROM reserva_items ri
         WHERE ri.reserva_id = p_reserva_id
           AND ri.servicio_adicional_id IS NULL
         ORDER BY ri.unidad_id, ri.bloque_horario
    LOOP
        v_total_items := v_total_items + 1;
        v_dias_encontrados := 0;

        FOR v_dia IN
            SELECT id, fecha, estado, cupo_total, cupo_reservado
              FROM disponibilidad
             WHERE unidad_id = v_item.unidad_id
               AND bloque_horario = v_item.bloque_horario
               AND fecha BETWEEN v_reserva.fecha_inicio AND v_reserva.fecha_fin
             ORDER BY fecha
             FOR UPDATE
        LOOP
            v_dias_encontrados := v_dias_encontrados + 1;
            IF v_dia.estado = 'bloqueado' OR (v_dia.cupo_reservado + v_item.cantidad) > v_dia.cupo_total THEN
                RAISE EXCEPTION 'Conflicto de disponibilidad en fecha % para unidad % (bloque %).',
                    v_dia.fecha, v_item.unidad_id, v_item.bloque_horario;
            END IF;

            UPDATE disponibilidad
               SET cupo_reservado = cupo_reservado + v_item.cantidad,
                   estado = CASE WHEN (cupo_reservado + v_item.cantidad) >= cupo_total THEN 'reservado' ELSE 'libre' END,
                   actualizado_en = NOW()
             WHERE id = v_dia.id;

            INSERT INTO reserva_dias (reserva_id, disponibilidad_id, fecha, cupos_tomados)
            VALUES (p_reserva_id, v_dia.id, v_dia.fecha, v_item.cantidad)
            ON CONFLICT (reserva_id, disponibilidad_id) DO NOTHING;
        END LOOP;

        IF v_dias_encontrados = 0 THEN
            RAISE EXCEPTION 'No existe disponibilidad cargada para unidad % en el rango solicitado.', v_item.unidad_id;
        END IF;
    END LOOP;

    IF v_total_items = 0 THEN
        RAISE EXCEPTION 'La reserva % no contiene ítems en reserva_items.', p_reserva_id;
    END IF;

    UPDATE comprobantes_reserva
       SET monto_pagado_real = p_monto_pagado,
           estado = 'aprobado',
           validado_por_emprendedor_id = p_emprendedor_uid,
           validado_en = NOW()
     WHERE reserva_id = p_reserva_id AND estado = 'pendiente';

    UPDATE reservas
       SET estado = 'reservado',
           monto_anticipo_50_clp = CASE WHEN monto_anticipo_50_clp = 0 THEN v_anticipo_esperado ELSE monto_anticipo_50_clp END,
           monto_saldo_llegada_clp = CASE WHEN monto_saldo_llegada_clp = 0 THEN v_saldo_esperado ELSE monto_saldo_llegada_clp END,
           actualizado_en = NOW()
     WHERE id = p_reserva_id;

    UPDATE cupon_usos
       SET estado = 'confirmado'
     WHERE reserva_id = p_reserva_id AND estado = 'aplicado';

    INSERT INTO auditoria (usuario_id, accion, entidad, entidad_id, detalle_json)
    VALUES (
        p_emprendedor_uid,
        'APROBAR_RESERVA_VOUCHER1',
        'reservas',
        p_reserva_id,
        jsonb_build_object(
            'monto_pagado_real', p_monto_pagado,
            'anticipo_50_clp', v_anticipo_esperado,
            'saldo_llegada_clp', v_saldo_esperado,
            'nuevo_estado', 'reservado'
        )
    );
END;
$$ LANGUAGE plpgsql SET search_path = public, pg_temp;

-- Regla contable de consolidado: solo se incorporan reservas confirmadas o completadas (0% comisión)
CREATE OR REPLACE FUNCTION fn_validar_reserva_liquidable() RETURNS TRIGGER AS $$
DECLARE
    v_estado VARCHAR(20);
BEGIN
    SELECT estado INTO v_estado FROM reservas WHERE id = NEW.reserva_id;
    IF v_estado NOT IN ('reservado', 'completada') THEN
        RAISE EXCEPTION 'Solo se consolidan reservas confirmadas o completadas (reserva % en estado %).', NEW.reserva_id, v_estado;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public, pg_temp;

CREATE TRIGGER trg_liquidacion_solo_confirmadas
    BEFORE INSERT ON liquidacion_detalle
    FOR EACH ROW EXECUTE FUNCTION fn_validar_reserva_liquidable();

-- Solo viajeros verificados cuya reserva esté completada (y dentro de 30 días corridos) pueden emitir reseñas
CREATE OR REPLACE FUNCTION fn_validar_resena_completada() RETURNS TRIGGER AS $$
DECLARE
    v_res RECORD;
BEGIN
    SELECT usuario_id, ficha_id, estado
      INTO v_res
      FROM reservas
     WHERE id = NEW.reserva_id;

    IF NOT FOUND OR v_res.estado <> 'completada' THEN
        RAISE EXCEPTION 'Solo se permiten reseñas sobre reservas en estado completada (reserva %).', NEW.reserva_id;
    END IF;

    IF v_res.usuario_id IS DISTINCT FROM NEW.usuario_id OR v_res.ficha_id <> NEW.ficha_id THEN
        RAISE EXCEPTION 'La reseña no corresponde al viajero o ficha de la reserva %.', NEW.reserva_id;
    END IF;

    IF NEW.ventana_30_dias_valida IS NOT TRUE THEN
        RAISE EXCEPTION 'La ventana de 30 días corridos para evaluar la reserva % ha expirado.', NEW.reserva_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public, pg_temp;

CREATE TRIGGER trg_resena_reserva_completada
    BEFORE INSERT ON resenas
    FOR EACH ROW EXECUTE FUNCTION fn_validar_resena_completada();

-- =============================================================================
-- 8. TABLA UNIFICADA DE PAGOS 100% (IVA 19% + 0% Transferencia / 2% Pasarela)
--    Privacidad comercial estricta: Admin BioTour NO consulta montos de terceros.
-- =============================================================================
CREATE TABLE public.pagos (
    id_pago               BIGSERIAL PRIMARY KEY,
    reserva_id            BIGINT REFERENCES public.reservas(id) ON DELETE CASCADE,
    reserva_codigo        VARCHAR(40) NOT NULL,
    viajero_uid           UUID NOT NULL,
    emprendedor_uid       UUID NOT NULL,
    pago_servicio         VARCHAR(20) NOT NULL DEFAULT 'reserva'
                          CHECK (pago_servicio IN ('reserva', 'suscripcion')),
    metodo                VARCHAR(20) NOT NULL
                          CHECK (metodo IN ('transferencia', 'mercadopago', 'kushki')),
    monto_neto_clp        NUMERIC(12,0) NOT NULL CHECK (monto_neto_clp > 0),
    iva_clp               NUMERIC(12,0) NOT NULL CHECK (iva_clp >= 0),
    comision_pasarela_clp NUMERIC(12,0) NOT NULL DEFAULT 0 CHECK (comision_pasarela_clp >= 0),
    monto_total_clp       NUMERIC(12,0) NOT NULL CHECK (monto_total_clp > 0),
    estado_validacion     VARCHAR(30) NOT NULL DEFAULT 'pendiente_validacion'
                          CHECK (estado_validacion IN ('pendiente_validacion', 'validado_inmediato', 'aprobado', 'rechazado')),
    referencia_externa    TEXT,
    storage_key_privado   TEXT,
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_pagos_viajero_emp ON public.pagos (viajero_uid, emprendedor_uid, creado_en DESC);


-- =============================================================================
-- 9. SEGURIDAD DEFENSIVA INTEGRAL: RLS EN EL 100% DE LAS 38 TABLAS + STORAGE
--    Compatible con Supabase Security Advisor (0 alertas ERROR).
-- =============================================================================
REVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM anon;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emprendedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lista_negra_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planes_suscripcion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suscripciones_emprendedor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos_suscripcion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_contenido_mensual ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zonas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intereses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unidades_oferta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios_adicionales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modalidad_servicios_compatibles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cupones_descuento ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_multimedia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_intereses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contenidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verificaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destacados_portada ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disponibilidad ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reserva_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cupon_usos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reserva_dias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comprobantes_reserva ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liquidaciones_comision ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liquidacion_detalle ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_reincorporacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.textos_legales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contactos_directos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos_analitica ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura pública para catálogo y tablas de referencia
CREATE POLICY "rls_zonas_select_publico" ON public.zonas FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_categorias_select_publico" ON public.categorias FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_intereses_select_publico" ON public.intereses FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_servicios_select_publico" ON public.servicios FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_planes_suscripcion_select_publico" ON public.planes_suscripcion FOR SELECT TO anon, authenticated USING (activo = TRUE);
CREATE POLICY "rls_fichas_select_publico" ON public.fichas FOR SELECT TO anon, authenticated USING (estado = 'publicado');
CREATE POLICY "rls_unidades_oferta_select_publico" ON public.unidades_oferta FOR SELECT TO anon, authenticated USING (activo = TRUE);
CREATE POLICY "rls_servicios_adicionales_select_publico" ON public.servicios_adicionales FOR SELECT TO anon, authenticated USING (activo = TRUE);
CREATE POLICY "rls_modalidad_servicios_compatibles_select_publico" ON public.modalidad_servicios_compatibles FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_ficha_multimedia_select_publico" ON public.ficha_multimedia FOR SELECT TO anon, authenticated USING (estado_moderacion = 'aprobada');
CREATE POLICY "rls_ficha_intereses_select_publico" ON public.ficha_intereses FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_ficha_servicios_select_publico" ON public.ficha_servicios FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_contenidos_select_publico" ON public.contenidos FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_destacados_portada_select_publico" ON public.destacados_portada FOR SELECT TO anon, authenticated USING (estado = 'activo');
CREATE POLICY "rls_disponibilidad_select_publico" ON public.disponibilidad FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "rls_resenas_select_publico" ON public.resenas FOR SELECT TO anon, authenticated USING (visible_publicamente = TRUE);
CREATE POLICY "rls_textos_legales_select_publico" ON public.textos_legales FOR SELECT TO anon, authenticated USING (TRUE);

-- Política estricta de privacidad comercial en public.pagos (solo viajero o emprendedor; Admin bloqueado)
CREATE POLICY "rls_pagos_select_partes" ON public.pagos FOR SELECT TO authenticated USING ((SELECT auth.uid()) = viajero_uid OR (SELECT auth.uid()) = emprendedor_uid);
CREATE POLICY "rls_pagos_insert_partes" ON public.pagos FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = viajero_uid OR (SELECT auth.uid()) = emprendedor_uid);
CREATE POLICY "rls_pagos_update_emprendedor" ON public.pagos FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = emprendedor_uid) WITH CHECK ((SELECT auth.uid()) = emprendedor_uid);

-- Políticas administrativas (app_metadata.app_role = admin) en tablas operativas y de catálogo
CREATE POLICY "rls_usuarios_admin_all" ON public.usuarios FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_emprendedores_admin_all" ON public.emprendedores FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_lista_negra_usuarios_admin_all" ON public.lista_negra_usuarios FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_planes_suscripcion_admin_all" ON public.planes_suscripcion FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_suscripciones_emprendedor_admin_all" ON public.suscripciones_emprendedor FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_pagos_suscripcion_admin_all" ON public.pagos_suscripcion FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_solicitudes_contenido_mensual_admin_all" ON public.solicitudes_contenido_mensual FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_zonas_admin_all" ON public.zonas FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_categorias_admin_all" ON public.categorias FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_intereses_admin_all" ON public.intereses FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_servicios_admin_all" ON public.servicios FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_fichas_admin_all" ON public.fichas FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_unidades_oferta_admin_all" ON public.unidades_oferta FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_servicios_adicionales_admin_all" ON public.servicios_adicionales FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_modalidad_servicios_compatibles_admin_all" ON public.modalidad_servicios_compatibles FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_cupones_descuento_admin_all" ON public.cupones_descuento FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_ficha_multimedia_admin_all" ON public.ficha_multimedia FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_ficha_intereses_admin_all" ON public.ficha_intereses FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_ficha_servicios_admin_all" ON public.ficha_servicios FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_contenidos_admin_all" ON public.contenidos FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_verificaciones_admin_all" ON public.verificaciones FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_destacados_portada_admin_all" ON public.destacados_portada FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_disponibilidad_admin_all" ON public.disponibilidad FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_reservas_admin_all" ON public.reservas FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_reserva_items_admin_all" ON public.reserva_items FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_cupon_usos_admin_all" ON public.cupon_usos FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_reserva_dias_admin_all" ON public.reserva_dias FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_comprobantes_reserva_admin_all" ON public.comprobantes_reserva FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_liquidaciones_comision_admin_all" ON public.liquidaciones_comision FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_liquidacion_detalle_admin_all" ON public.liquidacion_detalle FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_resenas_admin_all" ON public.resenas FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_solicitudes_reincorporacion_admin_all" ON public.solicitudes_reincorporacion FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_textos_legales_admin_all" ON public.textos_legales FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_notificaciones_admin_all" ON public.notificaciones FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_auditoria_admin_all" ON public.auditoria FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_contactos_directos_admin_all" ON public.contactos_directos FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');
CREATE POLICY "rls_eventos_analitica_admin_all" ON public.eventos_analitica FOR ALL TO authenticated USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin') WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');

-- Políticas de autogestión para usuarios autenticados sobre sus propios registros
CREATE POLICY "rls_usuarios_self_select" ON public.usuarios FOR SELECT TO authenticated USING (auth_user_id = (SELECT auth.uid()));
CREATE POLICY "rls_usuarios_self_update" ON public.usuarios FOR UPDATE TO authenticated USING (auth_user_id = (SELECT auth.uid())) WITH CHECK (auth_user_id = (SELECT auth.uid()));
CREATE POLICY "rls_notificaciones_self_select" ON public.notificaciones FOR SELECT TO authenticated USING (usuario_id IN (SELECT id FROM public.usuarios WHERE auth_user_id = (SELECT auth.uid())));

-- Políticas RLS sobre bucket privado de comprobantes en Supabase Storage
DROP POLICY IF EXISTS rls_storage_pagos_select ON storage.objects;
CREATE POLICY rls_storage_pagos_select
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'biotour-comprobantes-privado'
    AND EXISTS (
      SELECT 1 FROM public.pagos p
      WHERE p.storage_key_privado = storage.objects.name
        AND (p.viajero_uid = (SELECT auth.uid()) OR p.emprendedor_uid = (SELECT auth.uid()))
    )
  );

DROP POLICY IF EXISTS rls_storage_pagos_insert ON storage.objects;
CREATE POLICY rls_storage_pagos_insert
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'biotour-comprobantes-privado'
    AND (storage.foldername(name))[1] IN ('pagos', 'vouchers_1', 'vouchers_2')
    AND (storage.foldername(name))[2] = (SELECT auth.uid())::text
  );

COMMIT;
