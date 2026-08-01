import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("Environment Supabase belum diisi. Salin .env.example menjadi .env.local.");
}

export const supabase = createClient(url, key);
