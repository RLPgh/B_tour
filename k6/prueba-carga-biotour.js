// BioTour (Fase 3) — Prueba de Carga Real k6 (50 Usuarios Virtuales Concurrentes)
// SEGURIDAD: Usar SOLO la publishable/anon key de Supabase (NUNCA service_role).
//
// 1) Prueba sobre Frontend Cloudflare Pages:
//    k6 run -e BASE_URL="https://biotour-biobio.pages.dev" prueba-carga-biotour.js
//
// 2) Prueba combinada Frontend + Supabase PostgREST (catálogo + verificación RLS):
//    $env:SUPABASE_ANON_KEY="tu_anon_key_publica"
//    k6 run -e BASE_URL="https://biotour-biobio.pages.dev" -e SUPABASE_URL="https://xxxx.supabase.co" prueba-carga-biotour.js

import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "20s", target: 25 },
    { duration: "40s", target: 50 },
    { duration: "20s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const baseUrl = __ENV.BASE_URL || "https://biotour-biobio.pages.dev";
  const resWeb = http.get(baseUrl);
  check(resWeb, {
    "Web HTTP 200 OK": (r) => r.status === 200,
    "Web tiempo < 800 ms": (r) => r.timings.duration < 800,
  });

  if (__ENV.SUPABASE_URL && __ENV.SUPABASE_ANON_KEY) {
    const headers = {
      apikey: __ENV.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${__ENV.SUPABASE_ANON_KEY}`,
    };
    const resCat = http.get(
      `${__ENV.SUPABASE_URL}/rest/v1/fichas?select=id,titulo,comuna&estado=eq.publicado`,
      { headers }
    );
    check(resCat, {
      "Supabase Catálogo 200 OK": (r) => r.status === 200,
    });

    // Verifica que el rol anon NO recibe filas de comprobantes privados (RLS activo)
    const resPriv = http.get(
      `${__ENV.SUPABASE_URL}/rest/v1/comprobantes_reserva?select=reserva_codigo`,
      { headers }
    );
    check(resPriv, {
      "RLS bloquea vouchers a anon (0 filas)": (r) => r.status === 200 && r.body === "[]",
    });
  }

  sleep(1);
}
