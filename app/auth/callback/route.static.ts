// Static-export stub — the real callback requires the Supabase server client.
// In demo mode OAuth never happens.
export async function GET() {
  return new Response(
    "<!doctype html><meta charset='utf-8'><title>LifeOS</title><script>location.replace('/login')</script>",
    { status: 200, headers: { "Content-Type": "text/html" } }
  );
}
