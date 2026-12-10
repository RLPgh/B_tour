-- ============================================================================
-- BioTour (Fase 3) — Script SQL Hardened para Supabase SQL Editor
-- Incorpora nuevos requerimientos tributarios, pasarelas y privacidad Admin:
--   1) Discriminador es_empresa (inicio de actividades) -> reservas vs vitrina
--   2) Tabla unificada public.pagos (Mercado Pago, Kushki, Transferencia + IVA 19% + 2%)
--   3) Vista Admin de crecimiento operativo SIN montos CLP de ventas de terceros
--   4) RLS en TODAS las tablas public + app_metadata + storage.objects
-- ============================================================================

-- 1. Tablas núcleo
CREATE TABLE IF NOT EXISTS public.planes_suscripcion (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  precio_clp NUMERIC(10,0) CHECK (precio_clp IS NULL OR precio_clp >= 0),
  porcentaje_comision_asociado NUMERIC(4,2) NOT NULL DEFAULT 0 CHECK (porcentaje_comision_asociado = 0),
  metodo_cobro_plan VARCHAR(40) NOT NULL DEFAULT 'mercadopago',
  capacidades_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_planes_capacidades_gin
  ON public.planes_suscripcion USING GIN (capacidades_json);

CREATE TABLE IF NOT EXISTS public.fichas (
  id BIGSERIAL PRIMARY KEY,
  emprendedor_uid UUID NOT NULL,
  titulo VARCHAR(180) NOT NULL UNIQUE,
  comuna VARCHAR(80) NOT NULL,
  tipo VARCHAR(40) NOT NULL CHECK (tipo IN ('alojamiento', 'evento_dia')),
  es_empresa BOOLEAN NOT NULL DEFAULT FALSE,
  unidades_iniciales INT NOT NULL DEFAULT 1 CHECK (unidades_iniciales >= 1),
  unidades_actuales INT NOT NULL DEFAULT 1 CHECK (unidades_actuales >= 1),
  atributos_extra JSONB NOT NULL DEFAULT '{}'::jsonb,
  estado VARCHAR(30) NOT NULL DEFAULT 'publicado'
);

CREATE INDEX IF NOT EXISTS idx_fichas_atributos_gin
  ON public.fichas USING GIN (atributos_extra);

CREATE TABLE IF NOT EXISTS public.ficha_multimedia (
  id BIGSERIAL PRIMARY KEY,
  ficha_id BIGINT NOT NULL REFERENCES public.fichas(id) ON DELETE CASCADE,
  seccion_galeria VARCHAR(40) NOT NULL CHECK (seccion_galeria IN ('alojamiento', 'experiencia', 'instalaciones')),
  storage_key TEXT NOT NULL UNIQUE,
  estado_moderacion VARCHAR(30) NOT NULL DEFAULT 'pendiente' CHECK (estado_moderacion IN ('pendiente', 'aprobada', 'rechazada')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla unificada de pagos (reemplaza la antigua tabla de transferencias)
CREATE TABLE IF NOT EXISTS public.pagos (
  id_pago BIGSERIAL PRIMARY KEY,
  reserva_codigo VARCHAR(40) NOT NULL,
  viajero_uid UUID NOT NULL,
  emprendedor_uid UUID NOT NULL,
  pago_servicio VARCHAR(40) NOT NULL DEFAULT 'reserva' CHECK (pago_servicio IN ('reserva', 'suscripcion_plan')),
  metodo VARCHAR(30) NOT NULL CHECK (metodo IN ('mercadopago', 'kushki', 'transferencia')),
  monto_neto_clp NUMERIC(10,0) NOT NULL CHECK (monto_neto_clp > 0),
  iva_clp NUMERIC(10,0) NOT NULL CHECK (iva_clp >= 0),
  comision_pasarela_clp NUMERIC(10,0) NOT NULL DEFAULT 0 CHECK (comision_pasarela_clp >= 0),
  monto_total_clp NUMERIC(10,0) NOT NULL CHECK (monto_total_clp > 0),
  estado_validacion VARCHAR(40) NOT NULL CHECK (estado_validacion IN ('validado_inmediato', 'en_revision_dia_siguiente', 'rechazado')),
  referencia_externa TEXT,
  storage_key_privado TEXT UNIQUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reserva_codigo, pago_servicio, metodo)
);

-- Vista operativa para Administración: crecimiento en unidades SIN montos CLP de ventas
CREATE OR REPLACE VIEW public.vw_admin_crecimiento_pymes
WITH (security_invoker = true) AS
SELECT
  f.id AS ficha_id,
  f.titulo,
  f.comuna,
  f.es_empresa,
  CASE WHEN f.es_empresa THEN 'Empresa (Reservas + IVA)' ELSE 'Vitrina (Solo WhatsApp)' END AS modalidad_operativa,
  f.unidades_iniciales,
  f.unidades_actuales,
  (f.unidades_actuales - f.unidades_iniciales) AS crecimiento_unidades
FROM public.fichas f;

-- 2. Revocar escritura anónima y habilitar RLS en TODAS las tablas public
REVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM anon;

ALTER TABLE public.planes_suscripcion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_multimedia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rls_planes_lectura_publica ON public.planes_suscripcion;
CREATE POLICY rls_planes_lectura_publica
  ON public.planes_suscripcion FOR SELECT TO anon, authenticated
  USING (activo = TRUE);

DROP POLICY IF EXISTS rls_fichas_lectura_publica ON public.fichas;
CREATE POLICY rls_fichas_lectura_publica
  ON public.fichas FOR SELECT TO anon, authenticated
  USING (estado = 'publicado');

DROP POLICY IF EXISTS rls_fichas_dueno_gestion ON public.fichas;
CREATE POLICY rls_fichas_dueno_gestion
  ON public.fichas FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = emprendedor_uid OR ((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin')
  WITH CHECK ((SELECT auth.uid()) = emprendedor_uid OR ((SELECT auth.jwt()) -> 'app_metadata' ->> 'app_role') = 'admin');

DROP POLICY IF EXISTS rls_multimedia_aprobada_publica ON public.ficha_multimedia;
CREATE POLICY rls_multimedia_aprobada_publica
  ON public.ficha_multimedia FOR SELECT TO anon, authenticated
  USING (estado_moderacion = 'aprobada');

-- RLS estricto en public.pagos: solo viajero emisor o emprendedor titular (Admin NO ve montos de ventas de terceros)
DROP POLICY IF EXISTS rls_pagos_solo_partes ON public.pagos;
CREATE POLICY rls_pagos_solo_partes
  ON public.pagos FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = viajero_uid
    OR (SELECT auth.uid()) = emprendedor_uid
  );

DROP POLICY IF EXISTS rls_pagos_insert_autenticado ON public.pagos;
CREATE POLICY rls_pagos_insert_autenticado
  ON public.pagos FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = viajero_uid
    OR (SELECT auth.uid()) = emprendedor_uid
  );

DROP POLICY IF EXISTS rls_pagos_update_emprendedor ON public.pagos;
CREATE POLICY rls_pagos_update_emprendedor
  ON public.pagos FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = emprendedor_uid)
  WITH CHECK ((SELECT auth.uid()) = emprendedor_uid);

-- 3. Políticas RLS en Supabase Storage (bucket privado biotour-comprobantes-privado)
DROP POLICY IF EXISTS rls_storage_pagos_select ON storage.objects;
CREATE POLICY rls_storage_pagos_select
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'biotour-comprobantes-privado'
    AND EXISTS (
      SELECT 1 FROM public.pagos p
      WHERE p.storage_key_privado = storage.objects.name
        AND (
          p.viajero_uid = (SELECT auth.uid())
          OR p.emprendedor_uid = (SELECT auth.uid())
        )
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

-- 4. Datos semilla de demostración (staging / evidencia — idempotentes)
INSERT INTO public.planes_suscripcion (nombre, precio_clp, porcentaje_comision_asociado, metodo_cobro_plan, capacidades_json)
VALUES
  ('Plan 1 — Presencia Digital', 24990, 0, 'mercadopago', '{"comision_pct":0,"google_calendar_sync":true,"max_fotos":12,"video_mensual_redes":false}'::jsonb),
  ('Plan 2 — Impulso BioTour', 119990, 0, 'mercadopago', '{"comision_pct":0,"google_calendar_sync":true,"max_fotos":25,"video_mensual_redes":true,"analitica_ctr":true}'::jsonb),
  ('Plan 3 — BioTour a tu Medida', NULL, 0, 'mercadopago', '{"comision_pct":0,"google_calendar_sync":true,"estrategia_personalizada":true,"analitica_ctr":true}'::jsonb)
ON CONFLICT (nombre) DO NOTHING;

-- Ejemplo A: Empresa formalizada (es_empresa = TRUE -> reservas + IVA + pasarela)
INSERT INTO public.fichas (emprendedor_uid, titulo, comuna, tipo, es_empresa, unidades_iniciales, unidades_actuales, atributos_extra)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Complejo Turístico Huicaleifu',
  'Santa Bárbara',
  'alojamiento',
  TRUE,
  1,
  10,
  '{"modalidades":["Cabaña 4p","Cabaña 6p"],"adicionales_compatibles":["Tinaja Termal","Desayuno Campestre"],"politica_cancelacion":"Moderada"}'::jsonb
)
ON CONFLICT (titulo) DO NOTHING;

-- Ejemplo B: Sin inicio de actividades (es_empresa = FALSE -> solo vitrina + WhatsApp)
INSERT INTO public.fichas (emprendedor_uid, titulo, comuna, tipo, es_empresa, unidades_iniciales, unidades_actuales, atributos_extra)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  'Cabañas y Sabores Señora Juanita',
  'Quilaco',
  'alojamiento',
  FALSE,
  1,
  3,
  '{"modalidad_contacto":"whatsapp_directo","en_formalizacion":true}'::jsonb
)
ON CONFLICT (titulo) DO NOTHING;

INSERT INTO public.ficha_multimedia (ficha_id, seccion_galeria, storage_key, estado_moderacion)
SELECT id, 'alojamiento', 'fichas/huicaleifu/portada-demo.jpg', 'aprobada'
FROM public.fichas
WHERE titulo = 'Complejo Turístico Huicaleifu'
ON CONFLICT (storage_key) DO NOTHING;

-- Pago 1: Pasarela Kushki / Mercado Pago (Neto 100.000 + IVA 19.000 + recargo 2% = 2.000 -> 121.000, validación inmediata)
INSERT INTO public.pagos (
  reserva_codigo, viajero_uid, emprendedor_uid, pago_servicio, metodo,
  monto_neto_clp, iva_clp, comision_pasarela_clp, monto_total_clp, estado_validacion, referencia_externa
)
VALUES (
  'BT-2026-0318',
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'reserva',
  'kushki',
  100000,
  19000,
  2000,
  121000,
  'validado_inmediato',
  'KSH-98451200'
)
ON CONFLICT (reserva_codigo, pago_servicio, metodo) DO NOTHING;

-- Pago 2: Transferencia bancaria (Neto 100.000 + IVA 19.000 -> 119.000, revisión al día siguiente)
INSERT INTO public.pagos (
  reserva_codigo, viajero_uid, emprendedor_uid, pago_servicio, metodo,
  monto_neto_clp, iva_clp, comision_pasarela_clp, monto_total_clp, estado_validacion, storage_key_privado
)
VALUES (
  'BT-2026-0319',
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'reserva',
  'transferencia',
  100000,
  19000,
  0,
  119000,
  'en_revision_dia_siguiente',
  'pagos/33333333-3333-3333-3333-333333333333/BT-2026-0319-transferencia.jpg'
)
ON CONFLICT (reserva_codigo, pago_servicio, metodo) DO NOTHING;

-- ============================================================================
-- CONSULTAS DE EVIDENCIA PARA CAPTURAS DEL INFORME (Ejecutar una por una)
-- ============================================================================

-- [EVIDENCIA 1A — Consulta híbrida JSONB + GIN en PostgreSQL]
SELECT
  nombre,
  precio_clp,
  metodo_cobro_plan,
  capacidades_json->>'max_fotos' AS max_fotos,
  capacidades_json->>'video_mensual_redes' AS video_mensual
FROM public.planes_suscripcion
WHERE capacidades_json @> '{"google_calendar_sync": true}'::jsonb;

-- [EVIDENCIA 1B — Relación SQL <-> Supabase Storage + Discriminador es_empresa]
SELECT f.titulo, f.comuna, f.es_empresa, m.seccion_galeria, m.storage_key
FROM public.fichas f
LEFT JOIN public.ficha_multimedia m ON m.ficha_id = f.id;

-- [EVIDENCIA 1C — Vista Admin de crecimiento operativo SIN montos CLP de ventas]
SELECT * FROM public.vw_admin_crecimiento_pymes;

-- [EVIDENCIA 2A — RLS AUTORIZADO: Emprendedor A (dueño) SÍ ve sus pagos (2 filas)]
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
SELECT id_pago, reserva_codigo, metodo, monto_neto_clp, iva_clp, comision_pasarela_clp, monto_total_clp, estado_validacion
FROM public.pagos;
ROLLBACK;

-- [EVIDENCIA 2B — RLS BLOQUEADO (IDOR A01): Emprendedor B (ajeno) recibe 0 filas]
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';
SELECT id_pago, reserva_codigo, metodo, monto_total_clp FROM public.pagos;
ROLLBACK;
