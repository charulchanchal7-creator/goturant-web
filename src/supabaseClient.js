import { createClient } from '@supabase/supabase-js';

export function getWebSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  if (envUrl && envKey) return { url: envUrl, key: envKey };
  return {
    url: localStorage.getItem('goturant_web_sb_url') || '',
    key: localStorage.getItem('goturant_web_sb_key') || '',
  };
}

export function createWebSupabase() {
  const { url, key } = getWebSupabaseConfig();
  if (!url || !key) return null;
  return createClient(url, key);
}
