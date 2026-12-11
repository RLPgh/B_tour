/* ==========================================================================
   BioTour — Public Supabase Client Configuration
   SECURITY: Only place the public anon / publishable key here.
   NEVER place service_role or database passwords in frontend code.
   Row-level data protection is enforced server-side by PostgreSQL RLS.
   ========================================================================== */

(function (global) {
  'use strict';

  global.BIOTOUR_SUPABASE_CONFIG = {
    url: 'PEGA_AQUI_TU_SUPABASE_URL',
    anonKey: 'PEGA_AQUI_TU_ANON_O_PUBLISHABLE_KEY',
    publicBucket: 'biotour-multimedia-publico',
    privateBucket: 'biotour-comprobantes-privado'
  };
})(window);
