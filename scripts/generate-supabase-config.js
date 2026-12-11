'use strict';

const fs = require('fs');
const path = require('path');

const targetPath = path.join(
  __dirname,
  '..',
  'web-biotour-final',
  'services',
  'supabaseConfig.js'
);

const url = (process.env.SUPABASE_URL || '').trim();
const anonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
const publicBucket = (process.env.SUPABASE_PUBLIC_BUCKET || 'biotour-multimedia-publico').trim();
const privateBucket = (process.env.SUPABASE_PRIVATE_BUCKET || 'biotour-comprobantes-privado').trim();

if (!url || !anonKey) {
  console.log('[BioTour Build] SUPABASE_URL or SUPABASE_ANON_KEY not set; keeping local placeholder config.');
  process.exit(0);
}

const config = {
  url,
  anonKey,
  publicBucket,
  privateBucket
};

const output = `/* Auto-generated during Cloudflare build from environment variables */
(function (global) {
  'use strict';
  global.BIOTOUR_SUPABASE_CONFIG = ${JSON.stringify(config, null, 2)};
})(window);
`;

fs.writeFileSync(targetPath, output, 'utf8');
console.log('[BioTour Build] Generated web-biotour-final/services/supabaseConfig.js for', url);
