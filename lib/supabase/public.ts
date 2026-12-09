import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_KEY } from "./config";

// Client senza sessione: legge solo i contenuti PUBBLICATI (policy RLS), quindi le
// pagine pubbliche restano cacheabili/statiche (ISR).
export function supabasePublic() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
