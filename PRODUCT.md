# PRODUCT.md — BioTour Phase 3 UX Brief & 5-State Specification

## 1. Problem, Goal, and Hypothesis

- **Problem:** Tourism entrepreneurs in the Biobío Province operate across two distinct legal realities: formalized businesses with *Inicio de Actividades* (able to collect VAT/IVA and accept online bookings) and informal micro-entrepreneurs (legally restricted from automated booking/VAT collection). Meanwhile, administrators must monitor territorial growth (e.g., an entrepreneur scaling from 1 to 10 cabins) without accessing private third-party sales revenue, and travelers need transparent pricing (net + 19% IVA + 2% gateway surcharge vs. bank transfer).
- **Goal:** Deliver a single commercial-grade, WCAG 2.2 AA responsive web platform where formalized businesses accept bookings via instant payment gateway (Mercado Pago / Kushki) or next-day bank transfer, non-formalized entrepreneurs showcase their offer as a landing page with direct WhatsApp contact and a guided *BioTour Emprende* formalization path (*Empresa en un Día*), and BioTour administration tracks operational growth without exposing private sales amounts.
- **Hypothesis:** Separating formalized vs. non-formalized flows upfront via *"Emprende con nosotros"* and presenting transparent tax/fee breakdowns at checkout will reduce legal friction, increase onboarding completion, and improve traveler trust.

### Evidence Separation
- **OBSERVED EVIDENCE:** Stakeholder requirements from Catalina Carrasco, faculty technical review (`apuntes.md`), field interviews in Santa Bárbara and Quilaco, official T&C v1.0, and Edge CDP runtime verification (`0` JS errors, `0` horizontal overflow).
- **UNVALIDATED HYPOTHESIS:** Quantitative SUS score (`>= 80`) and rural onboarding task completion rate (`>= 80%`) with external entrepreneurs remain hypotheses until post-deploy usability sessions are executed.

---

## 2. Information Architecture & Core User Flows (ASCII)

```text
[Header 75px] Logo | Hospedajes | Experiencias y servicios | Emprende con nosotros | ES·EN·PT | Iniciar sesión
     |
     +--> [Portal Público]
     |       |-- Buscador dual (14 comunas) -> Catálogo -> Ficha Única
     |       |      |-- IF es_empresa = TRUE  --> [Reservar] -> Auth-Gate -> Checkout Pagos:
     |       |      |                                 (a) Pasarela (Mercado Pago / Kushki): Neto + IVA 19% + 2% -> Validación inmediata
     |       |      |                                 (b) Transferencia: Neto + IVA 19% + Cuenta -> Revisión día siguiente
     |       |      |-- IF es_empresa = FALSE --> [Vitrina Informativa] (sin reservas/IVA) -> Botón WhatsApp directo
     |       |
     |       +--> [Emprende con nosotros / BioTour Emprende]
     |               |-- Pregunta: "¿Tienes inicio de actividades?"
     |               |-- Sí (Empresa)  --> Registro + Aviso 8.1 + Plan mensual (Mercado Pago)
     |               |-- No (Vitrina)  --> Enlace formalización (Empresa en un Día) + Registro modo Vitrina (WhatsApp)
     |
     +--> [Panel Emprendedor] Calendario | Reservas | Mi Oferta | Galería | Plan y Marketing | Configuración
     |
     +--> [Panel Admin BioTour]
             |-- 1. Hoy (4 KPIs propios + SVG ingresos BioTour + cola solo alertas > 0)
             |-- 2. Emprendimientos (Hoja de cálculo con buscar/filtrar/agrupar + Donut SVG + CSV + Afiliaciones)
             |-- 3. Calidad (Moderación 24h con switch Vista previa/Tabla + Reseñas, Permanencia <3.0 y Lista Negra)
             |-- 4. Comercial (Suscripciones + Portada 15d + CSV + Videos Plan 2 + Cupones + Consultas WhatsApp)
             |-- 5. Cobertura y Auditoría (Barras 14 comunas + Bitácora filtrable por período + CSV)
             +-- 6. Configuración (Cuenta bancaria BioTour + 3 Planes + Categorías + Cloud Supabase)
```

---

## 3. Mandatory 5-State Matrix

| Screen / Flow | `default` | `empty` | `loading` | `error` | `edge / partial` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Catálogo Público** | Grilla responsiva con tarjetas, chips WCAG de calificación e insignia de tipo (`Reserva online` vs `Vitrina WhatsApp`). | Mensaje claro *"No encontramos ofertas con esos filtros"* + botón 1-clic *"Limpiar filtros"*. | Esqueleto de tarjetas con delay `200ms` preservando altura (sin CLS). | Aviso inline recuperable con botón *"Reintentar"* manteniendo filtros elegidos. | Títulos largos truncados limpiamente a 2 líneas; zoom 200% y viewport `360px` sin scroll horizontal. |
| **Ficha Única** | Galería, modalidades, adicionales, política de cancelación y bloque de reserva (si `es_empresa = true`). | Ficha sin reseñas muestra `"Nuevo en BioTour"` + `"Sin evaluaciones todavía"`. | Indicador de recálculo discreto (`>= 150ms`) al cambiar modalidad/fechas. | Error inline junto al campo inválido (ej. fechas invertidas o formato archivo rechazado). | Si `es_empresa = false`: oculta checkout/IVA y muestra bloque *Vitrina informativa* + CTA **WhatsApp**. |
| **Checkout (`pagos`)** | Selector `Pasarela (Mercado Pago / Kushki)` vs `Transferencia`, desglose neto + IVA 19% (+2% solo pasarela). | Carrito vacío redirige con aviso claro al selector de modalidades. | Estado `disabled` + texto *"Conectando con pasarela..."* evitando doble envío. | Mensaje de rechazo de pasarela o archivo inválido sin perder la selección del carrito. | Pasarela valida al instante (`validado_inmediato`); transferencia queda en `en_revision_dia_siguiente`. |
| **BioTour Emprende** | Dos tarjetas claras: *"Soy empresa (Inicio de Actividades)"* vs *"Aún no me formalizo (Solo vitrina / Empresa en un Día)"*. | N/A (siempre presenta ambas opciones). | Transición suave al abrir redirección externa de *Empresa en un Día*. | Aviso si falta aceptar Aviso 8.1 o T&C antes de habilitar el botón principal. | Cambio de estado `es_empresa = false -> true` desbloquea reservas sin perder la ficha creada. |
| **Panel Admin (Hoja de Cálculo)** | Tablas planas (máx. 1 nivel de superficie) con búsqueda, filtros, agrupación por Comuna/Plan/Tipo, período, gráficos SVG y exportación Excel CSV (UTF-8 BOM + anti-formula injection). | *"Sin registros para los filtros seleccionados"* + botón *"Limpiar filtros"* + botón Exportar deshabilitado (`0 filas`). | Transición limpia sin parpadeo al filtrar o cambiar pestaña. | Diálogo de confirmación antes de eliminar + toast con botón **Deshacer** para acciones reversibles rápidas. | **Cero montos CLP de ventas de terceros** visibles o exportables en cualquier pestaña; vista móvil con scroll horizontal contenido en `.table-wrap`. |

---

## 4. Usability KPIs (Study Plan Targets)

| KPI | Target | Measurement Method |
| :--- | :---: | :--- |
| **Task Completion Rate** | `>= 80%` unassisted | Guided session with stakeholder + representative users |
| **Time on Task (Onboarding / Quote)** | `<= 120 s` | Stopwatch per core task (`Emprende`, `Calendario`, `Checkout`) |
| **Critical Error Rate** | `<= 10%` | Count of blocking/wrong-path selections |
| **System Usability Scale (SUS)** | `>= 75` (target `80+`) | 10-item post-session questionnaire |
