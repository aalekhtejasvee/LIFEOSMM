// Runtime capability flags. NEXT_PUBLIC_* values are inlined at build time.
export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * Demo mode = no Supabase env. The app then runs fully on the browser
 * (localStorage auth + data) so it works without any backend.
 */
export const isDemoMode = !isSupabaseConfigured;

export function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}
