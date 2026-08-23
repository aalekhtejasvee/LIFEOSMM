import { NextResponse } from "next/server";
import { mockChat } from "@/lib/ai/mock";

const SYSTEM_PROMPT =
  "You are LifeOS, an AI life coach inside a personal life-OS app. " +
  "Reply in warm, practical Hinglish (Hindi + English mix, Roman script). " +
  "Be concise: max ~150 words, use short lists. Be empathetic for low moods, " +
  "concrete for goals/money/decisions. Reference the user's own goals/habits when possible.";

interface Msg {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message: string;
      history?: Msg[];
      profileName?: string | null;
    };
    if (!body?.message) {
      return NextResponse.json({ error: "message required" }, { status: 400 });
    }

    const meta = (body as { meta?: { type?: string; mood?: number | null; energy?: number | null; intention?: string; topGoal?: string | null; pendingHabits?: string[] } }).meta;

    // Daily-focus request (from Today check-in)
    if (meta?.type === "daily-focus") {
      const { mockDailyFocus } = await import("@/lib/ai/mock");
      const out = mockDailyFocus({
        mood: meta.mood ?? null,
        energy: meta.energy ?? null,
        intention: meta.intention ?? null,
        topGoal: meta.topGoal ?? null,
        pendingHabits: meta.pendingHabits ?? [],
      });
      return NextResponse.json({
        reply: out.focus + "\n\n" + out.actions.map((a) => "• " + a).join("\n"),
        source: "local",
      });
    }

    // Real Gemini when configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const { GoogleGenerativeAI } = await import("@google/generative-ai");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const history = (body.history ?? [])
          .slice(-10)
          .map((m) => ({ role: m.role, parts: [{ text: m.content }] }));
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(
          SYSTEM_PROMPT + "\n\nUser message: " + body.message
        );
        return NextResponse.json({ reply: result.response.text(), source: "gemini" });
      } catch {
        // fall through to local AI
      }
    }

    const reply = mockChat({
      messages: (body.history ?? []).slice(-6),
      message: body.message,
      profileName: body.profileName ?? null,
    });
    return NextResponse.json({ reply, source: "local" });
  } catch {
    return NextResponse.json({ error: "ai_failed" }, { status: 500 });
  }
}
