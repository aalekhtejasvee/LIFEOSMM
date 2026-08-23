"use client";

import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarCheck, Flame, Sparkles, TrendingUp } from "lucide-react";
import { financeSummary, formatINR, goalProgress, habitStreak, monthKey, saveData, todayISO, useLocalData } from "@/lib/localstore";
import { Badge, Card, SectionTitle, useToast } from "@/components/ui";
import type { Route } from "../DashboardShell";

interface Insight {
  icon: React.ReactNode;
  title: string;
  body: string;
  tone: "positive" | "warning" | "neutral";
}

export default function InsightsView({ go }: { go: (r: Route) => void }) {
  const data = useLocalData();
  const toast = useToast();
  const today = todayISO();

  const insights: Insight[] = useMemo(() => {
    const out: Insight[] = [];

    // 1. habit consistency last 7 days
    const last7: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7.push(todayISO(d));
    }
    const habit7 = data.habits.filter((h) => h.isActive).map((h) => {
      const done = last7.filter((iso) => h.logs.includes(iso)).length;
      return { h, done };
    });
    if (habit7.length) {
      const best = habit7.reduce((a, b) => (b.done > a.done ? b : a));
      const worst = habit7.reduce((a, b) => (b.done < a.done ? b : a));
      if (best.done >= 5)
        out.push({
          icon: <Flame size={18} />,
          title: `"${best.h.title}" — rock solid! 🔥`,
          body: `Last 7 din me ${best.done}/7 complete. Yeh habit ab automatic ban raha hai — isko protect karo, aur ek naya habit iske saath stack karo.`,
          tone: "positive",
        });
      if (worst.done <= 2 && worst.h.id !== best.h.id)
        out.push({
          icon: <TrendingUp size={18} />,
          title: `"${worst.h.title}" thodi chhoti karo`,
          body: `Sirf ${worst.done}/7 din hui. Rule: 2-day break allowed, 3 din nahi. Habit ko aur chhota banao (50%) — consistency wapas pakdo.`,
          tone: "warning",
        });
    }

    // 2. mood trend
    const checkins = [...data.checkins].sort((a, b) => (a.date < b.date ? 1 : -1)).filter((c) => c.mood);
    if (checkins.length >= 3) {
      const last3 = checkins.slice(0, 3).map((c) => c.mood!).reduce((s, m) => s + m, 0) / 3;
      const prev3 = checkins.slice(3, 6);
      const prevAvg = prev3.length ? prev3.map((c) => c.mood!).reduce((s, m) => s + m, 0) / prev3.length : last3;
      const delta = last3 - prevAvg;
      if (delta > 0.4)
        out.push({
          icon: <ArrowUpRight size={18} />,
          title: "Mood trend: upar ja raha hai ☀️",
          body: `Aakhri 3 din ka avg mood (${last3.toFixed(1)}) pichhle din se behtar hai. Jo bhi kar rahe ho — usse continue karo. Energy + mood dono compound hote hain.`,
          tone: "positive",
        });
      else if (delta < -0.4)
        out.push({
          icon: <ArrowDownRight size={18} />,
          title: "Mood dip detect hua",
          body: `Aakhri 3 din ka avg mood (${last3.toFixed(1)}) pichhle din se neeche hai. Aaj ka goal: 10 min walk + 1 chhota win. Baaki sab kal.`,
          tone: "warning",
        });
    }

    // 3. spending pattern
    const fin = financeSummary(data, monthKey(today));
    if (fin.byCategory.length) {
      const top = fin.byCategory[0];
      const pct = fin.expense ? Math.round((top[1] / fin.expense) * 100) : 0;
      out.push({
        icon: <Sparkles size={18} />,
        title: `${top[0]} aapka #1 spender hai (${pct}%)`,
        body: `Is month ${formatINR(top[1])} ${top[0].toLowerCase()} me gaya — total ${formatINR(fin.expense)} ka ${pct}%. Agar yeh 20% kam ho jaye toh ${formatINR(Math.round(top[1] * 0.2))} baaki — ${Math.round(Math.round(top[1] * 0.2) / 30)} din ka extra cushion.`,
        tone: "neutral",
      });
    }

    // 4. check-in consistency
    const checkinDays = new Set(data.checkins.map((c) => c.date));
    const last7Checkins = last7.filter((iso) => checkinDays.has(iso)).length;
    if (last7Checkins >= 4)
      out.push({
        icon: <CalendarCheck size={18} />,
        title: `Check-in consistency: ${last7Checkins}/7 din 💛`,
        body: "Roz ka 2-minute check-in = weekly self-awareness. Yeh habit 90% users ka sabse valuable data source banata hai.",
        tone: "positive",
      });
    else
      out.push({
        icon: <CalendarCheck size={18} />,
        title: `Check-ins: sirf ${last7Checkins}/7 din`,
        body: "Aaj ka check-in karo — mood + 1 line intention. Kal AI focus behtar banega kyunki usse context milega.",
        tone: "warning",
      });

    // 5. goal momentum
    const active = data.goals.filter((g) => g.status === "active");
    const inMotion = active.filter((g) => goalProgress(g) >= 30);
    if (active.length && inMotion.length)
      out.push({
        icon: <TrendingUp size={18} />,
        title: `${inMotion.length}/${active.length} goals solid momentum pe hai`,
        body: `Sabse aage: "${inMotion.sort((a, b) => goalProgress(b) - goalProgress(a))[0].title}" (${goalProgress(inMotion.sort((a, b) => goalProgress(b) - goalProgress(a))[0])}%). Next milestone is week me lock karo.`,
        tone: "positive",
      });
    else if (active.length)
      out.push({
        icon: <TrendingUp size={18} />,
        title: "Goals pe abhi momentum nahi hai",
        body: "Kisi ek goal ka pehla milestone is week me complete karo — momentum wahi se shuru hota hai, perfect planning se nahi.",
        tone: "warning",
      });

    return out;
  }, [data, today]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Insights ✨</h1>
        <p className="mt-1 text-[13px] text-slate-500">Aapke patterns, aapke liye — AI ne data se nikala</p>
      </div>

      {insights.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-4xl">📊</p>
          <p className="mt-3 text-[15px] font-semibold text-slate-300">Data toh aaya nahi abhi</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] text-slate-500">
            Habits log karo, check-ins karo, goals set karo — 3-4 din me AI yahan aapke real patterns dikhayega.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {insights.map((ins, i) => (
            <Card key={i} className="p-5">
              <div className="flex items-start gap-3">
                <span
                  className={
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl " +
                    (ins.tone === "positive"
                      ? "bg-brand-success/15 text-emerald-300"
                      : ins.tone === "warning"
                        ? "bg-brand-warning/15 text-amber-300"
                        : "bg-brand-accent/15 text-cyan-300")
                  }
                >
                  {ins.icon}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14.5px] font-semibold text-white">{ins.title}</h3>
                    {ins.tone === "warning" && <Badge tone="warning">action needed</Badge>}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{ins.body}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="flex flex-col items-center gap-3 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <h3 className="text-[15px] font-semibold text-white">Aaj koi naya step lena hai?</h3>
          <p className="text-[13px] text-slate-500">Insights ka matlab action me hi hai.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => go("goals")}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[13px] font-medium text-slate-200 transition hover:bg-white/[0.07]"
          >
            Goals dekho
          </button>
          <button
            onClick={() => {
              toast("AI Coach se baat karo — wahi best action plan banayega 🤖", "success");
              go("chat");
            }}
            className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary px-4 py-2.5 text-[13px] font-medium text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110"
          >
            AI se baat karo
          </button>
        </div>
      </Card>
    </div>
  );
}
