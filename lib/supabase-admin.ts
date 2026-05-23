import { createClient } from '@supabase/supabase-js';
import { env } from './env';

if (!env.SUPABASE_SERVICE_KEY || !env.NEXT_PUBLIC_SUPABASE_URL) {
  // allow runtime to handle missing keys in dev; keep type-safe checks
}

export const supabaseAdmin = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  env.SUPABASE_SERVICE_KEY ?? '',
  { auth: { persistSession: false } }
);

export default supabaseAdmin;
