"use client";

import { useEffect, useRef, useState } from "react";
import { BrainCircuit, Send, Sparkles, Trash2 } from "lucide-react";
import { mockChat } from "@/lib/ai/mock";
import { saveData, useLocalData, type ChatMessage } from "@/lib/localstore";
import { Input, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Aaj ka mood low hai",
  "Mera focus nahi bana raha",
  "Paise ka tension hai",
  "Streak toot gayi, demotivated",
];

export default function ChatView() {
  const data = useLocalData();
  const toast = useToast();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const messages = data.messages;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing]);

  async function send(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || typing) return;
    setInput("");
    const userMsg: ChatMessage = { role: "user", content: msg, at: new Date().toISOString() };
    saveData((d) => d.messages.push(userMsg));
    setTyping(true);

    let reply: string | null = null;
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          history: data.messages.slice(-8),
          profileName: data.profile?.fullName ?? null,
        }),
      });
      const json = await res.json();
      reply = json?.reply ?? null;
    } catch {
      reply = null;
    }
    if (!reply) {
      // offline fallback (simulate a little thinking time)
      await new Promise((r) => setTimeout(r, 500));
      reply = mockChat({
        messages: data.messages.slice(-6),
        message: msg,
        profileName: data.profile?.fullName ?? null,
      });
    }
    const aiMsg: ChatMessage = { role: "assistant", content: reply, at: new Date().toISOString() };
    saveData((d) => d.messages.push(aiMsg));
    setTyping(false);
  }

  function clearChat() {
    saveData((d) => {
      d.messages = [
        {
          role: "assistant",
          content: "Fresh start! Kya baat karni hai? 💬",
          at: new Date().toISOString(),
        },
      ];
    });
    toast("Chat clear ho gayi", "success");
  }

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col md:h-[calc(100vh-120px)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Coach 🤖</h1>
          <p className="mt-1 text-[13px] text-slate-500">Mood, goals, money — kisi bhi cheez pe baat karo</p>
        </div>
        <button onClick={clearChat} className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-500 transition hover:bg-brand-danger/15 hover:text-red-300" aria-label="Clear chat">
          <Trash2 size={15} />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-white/[0.06] bg-white/[0.015] p-4">
        {messages.length === 0 && (
          <div className="grid h-full place-items-center">
            <div className="text-center">
              <p className="text-4xl">💬</p>
              <p className="mt-3 text-[14px] text-slate-400">Bolo, sun raha hoon</p>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            {m.role === "assistant" && (
              <span className="mr-2 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary">
                <BrainCircuit size={15} className="text-white" />
              </span>
            )}
            <div
              className={cn(
                "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed",
                m.role === "user"
                  ? "rounded-br-md bg-gradient-to-r from-brand-primary to-brand-secondary text-white"
                  : "rounded-tl-md border border-white/[0.07] bg-white/[0.04] text-slate-200"
              )}
            >
              {m.content}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <span className="mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary">
              <BrainCircuit size={15} className="text-white" />
            </span>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.04] px-4 py-3.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500 [animation-delay:300ms]" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* suggestions */}
      {messages.length <= 1 && !typing && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[12px] text-slate-300 transition hover:border-brand-primary/40 hover:text-white"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* input */}
      <div className="mt-3 flex gap-2">
        <Input
          placeholder="Apna dil ki baat likho…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || typing}
          className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:opacity-40"
          aria-label="Send"
        >
          <Send size={17} />
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1 text-center text-[11px] text-slate-600">
        <Sparkles size={11} /> Demo AI — local model. Real Gemini key lagaoge toh asli AI chalu.
      </p>
    </div>
  );
}
