"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  doneToday,
  financeSummary,
  formatINR,
  goalProgress,
  habitStreak,
  monthKey,
  saveData,
  todayISO,
  uid,
  useLocalData,
  type Habit,
} from "@/lib/localstore";
import { mockDailyFocus } from "@/lib/ai/mock";
import { Badge, Button, Card, Input, SectionTitle, useToast } from "@/components/ui";
import type { Route } from "../DashboardShell";
import { cn } from "@/lib/utils";

const MOODS = ["😞", "😕", "😐", "🙂", "😄"];
const MOOD_LABEL = ["Low", "Mehenga", "Theek", "Accha", "Great"];

export default function TodayView({ name, go }: { name: string; go: (r: Route) => void }) {
  const data = useLocalData();
  const toast = useToast();
  const today = todayISO();
  const [intention, setIntention] = useState("");
  const [focusLoading, setFocusLoading] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const dateStr = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  const checkin = data.checkins.find((c) => c.date === today);
  const activeHabits = data.habits.filter((h) => h.isActive);
  const doneCount = activeHabits.filter((h) => doneToday(h)).length;
  const topGoal = [...data.goals].filter((g) => g.status === "active").sort((a, b) => goalProgress(b) - goalProgress(a))[0];

  const bestStreak = useMemo(() => Math.max(0, ...data.habits.map(habitStreak)), [data.habits]);
  const fin = useMemo(() => financeSummary(data, monthKey(today)), [data, today]);

  function ensureCheckin(d: { checkins: import("@/lib/localstore").Checkin[] }) {
    let c = d.checkins.find((x) => x.date === today);
    if (!c) {
      c = { id: uid(), date: today, mood: null, energy: null, intention: null, aiFocus: null, wins: "", challenges: "", reflection: "", gratitude: "", tomorrow: "" };
      d.checkins.push(c);
    }
    return c;
  }

  function toggleHabit(h: Habit) {
    const wasDone = doneToday(h);
    saveData((d) => {
      const hab = d.habits.find((x) => x.id === h.id);
      if (!hab) return;
      hab.logs = wasDone ? hab.logs.filter((l) => l !== today) : [...hab.logs, today];
    });
    toast(wasDone ? `"${h.title}" undo ho gaya` : `"${h.title}" done! 🔥`, "success");
  }

  async function getFocus() {
    setFocusLoading(true);
    const pending = activeHabits.filter((h) => !doneToday(h)).map((h) => h.title);
    let reply: string | null = null;
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: intention || "aaj ka daily focus banao",
          history: [],
          profileName: data.profile?.fullName ?? null,
          meta: {
            type: "daily-focus",
            mood: checkin?.mood ?? null,
            energy: checkin?.energy ?? null,
            intention,
            topGoal: topGoal?.title ?? null,
            pendingHabits: pending,
          },
        }),
      });
      const json = await res.json();
      reply = json?.reply ?? null;
    } catch {
      reply = null;
    }
    if (!reply) {
      const local = mockDailyFocus({
        mood: checkin?.mood ?? null,
        energy: checkin?.energy ?? null,
        intention: intention || null,
        topGoal: topGoal?.title ?? null,
        pendingHabits: pending,
      });
      reply = local.focus + "\n\n" + local.actions.map((a) => "• " + a).join("\n");
    }
    const finalReply = reply;
    saveData((d) => {
      const c = ensureCheckin(d);
      c.aiFocus = finalReply;
      if (intention) c.intention = intention;
    });
    toast("Aaj ka AI focus ready! ✨", "success");
    setFocusLoading(false);
  }

  function saveField(field: "wins" | "challenges" | "reflection" | "gratitude" | "tomorrow", value: string) {
    saveData((d) => {
      ensureCheckin(d)[field] = value;
    });
  }

  function setMood(mood: number) {
    saveData((d) => {
      ensureCheckin(d).mood = mood;
    });
    toast(`Mood: ${MOOD_LABEL[mood - 1]}`, "success");
  }

  function setEnergy(e: number) {
    saveData((d) => {
      ensureCheckin(d).energy = e;
    });
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <p className="text-[13px] font-medium text-brand-accent">{dateStr}</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          {greeting}, {name} <span className="align-middle">{hour < 17 ? "☀️" : "🌙"}</span>
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-warning/15 text-amber-300">
            <Flame size={19} />
          </div>
          <div>
            <p className="text-lg font-bold text-white">{bestStreak} din</p>
            <p className="text-[11px] text-slate-500">Best streak</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-success/15 text-emerald-300">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {doneCount}/{activeHabits.length}
            </p>
            <p className="text-[11px] text-slate-500">Habits today</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-primary/15 text-indigo-300">
            <Target size={19} />
          </div>
          <div>
            <p className="text-lg font-bold text-white">{data.goals.filter((g) => g.status === "active").length}</p>
            <p className="text-[11px] text-slate-500">Active goals</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <div className={cn("grid h-10 w-10 place-items-center rounded-xl", fin.balance >= 0 ? "bg-brand-success/15 text-emerald-300" : "bg-brand-danger/15 text-red-300")}>
            {fin.balance >= 0 ? <TrendingUp size={19} /> : <TrendingDown size={19} />}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-white">{formatINR(fin.balance)}</p>
            <p className="text-[11px] text-slate-500">Net this month</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Check-in */}
        <Card className="p-5 lg:col-span-3">
          <SectionTitle
            action={
              <Badge tone="accent">
                <Sparkles size={11} /> Daily check-in
              </Badge>
            }
          >
            Kya chal raha hai aaj?
          </SectionTitle>

          {/* mood + energy */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[13px] font-medium text-slate-400">Mood</p>
              <div className="flex gap-1.5">
                {MOODS.map((m, i) => (
                  <button
                    key={m}
                    onClick={() => setMood(i + 1)}
                    className={cn(
                      "grid h-11 flex-1 place-items-center rounded-xl border text-xl transition",
                      checkin?.mood === i + 1
                        ? "scale-105 border-brand-primary bg-brand-primary/20"
                        : "border-white/10 bg-white/[0.03] opacity-60 hover:opacity-100"
                    )}
                    aria-label={MOOD_LABEL[i]}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium text-slate-400">
                <Zap size={12} className="mr-1 inline" /> Energy
              </p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((e) => (
                  <button
                    key={e}
                    onClick={() => setEnergy(e)}
                    className={cn(
                      "h-11 flex-1 rounded-xl border transition",
                      (checkin?.energy ?? 0) >= e
                        ? "border-brand-accent/40 bg-gradient-to-b from-brand-accent/40 to-brand-accent/10"
                        : "border-white/10 bg-white/[0.03]"
                    )}
                    aria-label={`Energy ${e}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* intention + AI focus */}
          <div className="mt-4">
            <p className="mb-2 text-[13px] font-medium text-slate-400">Aaj ki intention</p>
            <div className="flex gap-2">
              <Input
                placeholder="Aaj sirf ek hi cheez: __________"
                value={intention || checkin?.intention || ""}
                onChange={(e) => setIntention(e.target.value)}
              />
              <Button onClick={getFocus} disabled={focusLoading} className="shrink-0">
                <Sparkles size={15} />
                {focusLoading ? "Bana raha…" : "AI Focus"}
              </Button>
            </div>
          </div>

          {checkin?.aiFocus && (
            <div className="mt-4 rounded-2xl border border-brand-primary/25 bg-gradient-to-br from-brand-primary/15 to-brand-secondary/5 p-4">
              <p className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-brand-accent">
                <Sparkles size={13} /> AI Daily Focus
              </p>
              <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-slate-200">{checkin.aiFocus}</p>
            </div>
          )}

          {/* evening part */}
          <details className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4" open={hour >= 17}>
            <summary className="cursor-pointer select-none text-[13px] font-semibold text-slate-300">
              🌙 Night reflection — din ka wrap-up
            </summary>
            <div className="mt-4 grid gap-4">
              <div>
                <p className="mb-1.5 text-[12px] font-medium text-slate-400">Aaj ka win 🏆</p>
                <Input defaultValue={checkin?.wins ?? ""} onBlur={(e) => saveField("wins", e.target.value)} placeholder="Chhota bhi chalega…" />
              </div>
              <div>
                <p className="mb-1.5 text-[12px] font-medium text-slate-400">Kya challenging tha?</p>
                <Input defaultValue={checkin?.challenges ?? ""} onBlur={(e) => saveField("challenges", e.target.value)} placeholder="Honest answer…" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[12px] font-medium text-slate-400">Gratitude 💛</p>
                  <Input defaultValue={checkin?.gratitude ?? ""} onBlur={(e) => saveField("gratitude", e.target.value)} placeholder="3 cheezein jo achhi thin" />
                </div>
                <div>
                  <p className="mb-1.5 text-[12px] font-medium text-slate-400">Kal ka commitment</p>
                  <Input defaultValue={checkin?.tomorrow ?? ""} onBlur={(e) => saveField("tomorrow", e.target.value)} placeholder="Kal ka #1 kaam" />
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Habits today */}
          <Card className="p-5">
            <SectionTitle
              action={
                <button onClick={() => go("habits")} className="text-[12px] font-medium text-brand-accent hover:underline">
                  Sab dekho →
                </button>
              }
            >
              Aaj ke habits
            </SectionTitle>
            {activeHabits.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-slate-500">
                Koi habit nahi.{" "}
                <button onClick={() => go("habits")} className="font-medium text-brand-accent hover:underline">
                  Pehli habit add karo
                </button>{" "}
                💪
              </p>
            ) : (
              <ul className="space-y-2">
                {activeHabits.map((h) => {
                  const done = doneToday(h);
                  return (
                    <li key={h.id}>
                      <button
                        onClick={() => toggleHabit(h)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition",
                          done ? "border-brand-success/30 bg-brand-success/10" : "border-white/[0.07] bg-white/[0.02] hover:border-white/20"
                        )}
                      >
                        {done ? <CheckCircle2 size={19} className="shrink-0 text-emerald-400" /> : <Circle size={19} className="shrink-0 text-slate-600" />}
                        <span className="min-w-0 flex-1">
                          <span className={cn("block truncate text-[13.5px] font-medium", done ? "text-emerald-200 line-through opacity-70" : "text-slate-200")}>
                            {h.icon && <span className="mr-1.5">{h.icon}</span>}
                            {h.title}
                          </span>
                        </span>
                        {habitStreak(h) > 0 && (
                          <span className="flex items-center gap-0.5 text-[12px] font-bold text-amber-300">
                            <Flame size={12} />
                            {habitStreak(h)}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Top goal */}
          <Card className="p-5">
            <SectionTitle
              action={
                <button onClick={() => go("goals")} className="text-[12px] font-medium text-brand-accent hover:underline">
                  Goals →
                </button>
              }
            >
              <span className="flex items-center gap-2">
                <CalendarDays size={15} className="text-brand-accent" /> Focus goal
              </span>
            </SectionTitle>
            {topGoal ? (
              <div>
                <p className="text-[14.5px] font-semibold text-white">{topGoal.title}</p>
                <p className="mb-3 mt-0.5 text-[12px] text-slate-500">
                  {topGoal.category} · {goalProgress(topGoal)}% complete
                </p>
                <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-accent transition-all duration-700"
                    style={{ width: `${goalProgress(topGoal)}%` }}
                  />
                </div>
                {topGoal.milestones.filter((m) => !m.done)[0] && (
                  <p className="rounded-xl bg-white/[0.04] px-3 py-2.5 text-[12.5px] text-slate-300">
                    Next: <span className="font-medium text-white">{topGoal.milestones.find((m) => !m.done)!.title}</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="py-3 text-center text-[13px] text-slate-500">
                Koi goal nahi. <button onClick={() => go("goals")} className="font-medium text-brand-accent hover:underline">Goal set karo</button> 🎯
              </p>
            )}
          </Card>

          {/* Quick add */}
          <div className="grid grid-cols-3 gap-3">
            <button onClick={() => go("finance")} className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] py-4 text-[12px] font-medium text-slate-300 transition hover:border-brand-accent/40 hover:bg-white/[0.05]">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-accent/15 text-cyan-300"><Plus size={17} /></span>
              Add expense
            </button>
            <button onClick={() => go("goals")} className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] py-4 text-[12px] font-medium text-slate-300 transition hover:border-brand-primary/40 hover:bg-white/[0.05]">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-primary/15 text-indigo-300"><Target size={17} /></span>
              New goal
            </button>
            <button onClick={() => go("habits")} className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] py-4 text-[12px] font-medium text-slate-300 transition hover:border-brand-warning/40 hover:bg-white/[0.05]">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-warning/15 text-amber-300"><Flame size={17} /></span>
              New habit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
