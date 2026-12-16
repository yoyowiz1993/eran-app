import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  document.body.innerHTML = '<p style="font:16px sans-serif;padding:24px" dir="rtl">חסרים VITE_SUPABASE_URL ו-VITE_SUPABASE_ANON_KEY בהגדרות הסביבה.</p>';
  throw new Error('Missing Supabase environment variables');
}
export const SB = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
