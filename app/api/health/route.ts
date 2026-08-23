import { NextResponse } from "next/server";

// Quick check that env is wired up (does NOT expose secret values).
export async function GET() {
  return NextResponse.json({
    status: "ok",
    config: {
      supabase_url: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      supabase_anon_key: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      gemini_key: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}
