import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/, '')
  .replace(/\/+$/, '');
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = () => {
  return (
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-supabase-url') &&
    supabaseAnonKey.length > 20
  );
};

// Client-side Supabase client (uses anon key with RLS)
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Server-side Supabase client (uses service role key, bypasses RLS)
export function getServiceSupabase() {
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey).trim();
  if (isSupabaseConfigured() && serviceKey) {
    return createClient(supabaseUrl, serviceKey);
  }
  return null;
}
