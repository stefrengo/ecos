// URL e chiave PUBBLICABILE di Supabase: per progettazione sono pubbliche (la
// sicurezza è garantita dalle policy RLS sul database), quindi possono stare nel
// codice. Si possono comunque sovrascrivere con variabili d'ambiente su Vercel.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bgtjauoceoulvqyznrdm.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_mdHCZDnjfnBiqr_sOKZEFA_nc7dlCZX";
