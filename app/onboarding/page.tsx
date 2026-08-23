"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, Check, ChevronRight, Sparkles } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { getSession } from "@/lib/local-auth";
import { mockBlueprint } from "@/lib/ai/mock";
import { mockGoalBreakdown } from "@/lib/ai/mock";
import { saveData, todayISO, uid, useLocalData, type Goal, type GoalCategory, type Habit } from "@/lib/localstore";
import { Button, Input, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";

const INTERESTS = [
  { id: "career", label: "Career", emoji: "💼" },
  { id: "finance", label: "Finance", emoji: "💰" },
  { id: "health", label: "Health", emoji: "🏃" },
  { id: "relationship", label: "Relationship", emoji: "❤️" },
  { id: "learning", label: "Learning", emoji: "📚" },
  { id: "mindfulness", label: "Mindfulness", emoji: "🧘" },
];

const CATS: { id: GoalCategory; label: string }[] = [
  { id: "career", label: "Career" },
  { id: "finance", label: "Finance" },
  { id: "health", label: "Health" },
  { id: "relationship", label: "Relationship" },
  { id: "learning", label: "Learning" },
];

const GEN_MSGS = [
  "Aapke answers padh raha hoon…",
  "Patterns detect kar raha hoon…",
  "Pillars design kar raha hoon…",
  "90-day roadmap bana raha hoon…",
  "Final polish… ✨",
];

export default function OnboardingPage() {
  const router = useRouter();
  const data = useLocalData();
  const session = useMemo(() => (isDemoMode ? getSession() : null), []);

  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const [generating, setGenerating] = useState(false);
  const [genMsg, setGenMsg] = useState(0);
  const [name, setName] = useState(session?.fullName ?? data.profile?.fullName ?? "");
  const [goal, setGoal] = useState(data.profile?.primaryGoal ?? "");
  const [category, setCategory] = useState<GoalCategory>("career");
  const [pain, setPain] = useState(data.profile?.biggestPain ?? "");
  const [interests, setInterests] = useState<string[]>(data.profile?.interests ?? []);
  const [blueprintDone, setBlueprintDone] = useState(false);

  // auth gate
  useEffect(() => {
    if (isDemoMode && !getSession()) router.replace("/login");
  }, [router]);

  // generator animation
  useEffect(() => {
    if (!generating) return;
    const iv = setInterval(() => setGenMsg((m) => Math.min(m + 1, GEN_MSGS.length - 1)), 850);
    return () => clearInterval(iv);
  }, [generating]);

  function toggleInterest(id: string) {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)));
  }

  function generate() {
    setGenerating(true);
    setTimeout(() => {
      const bp = mockBlueprint({
        fullName: name,
        primaryGoal: goal,
        biggestPain: pain,
        interests,
      });
      // create first goal from primary goal
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 84);
      const g: Goal = {
        id: uid(),
        title: goal,
        description: pain ? `Pain point: ${pain}` : null,
        category,
        targetDate: todayISO(targetDate),
        progress: 0,
        status: "active",
        milestones: mockGoalBreakdown({ title: goal, description: null, category, targetDate: todayISO(targetDate) }),
        createdAt: new Date().toISOString(),
      };
      // create 2 starter habits from the first pillar's actions
      const habits: Habit[] = (bp.pillars[0]?.actions ?? []).slice(0, 2).map((title, i) => ({
        id: uid(),
        title: title.split(" — ")[0].split("(")[0].trim().slice(0, 48) || `Pillar habit ${i + 1}`,
        description: "Blueprint se banayi",
        icon: (INTERESTS.find((x) => x.id === bp.pillars[0]?.title) ?? INTERESTS[i])?.emoji ?? "🎯",
        color: ["#6366f1", "#06b6d4"][i % 2],
        frequency: "daily",
        targetCount: 7,
        logs: [],
        isActive: true,
        createdAt: new Date().toISOString(),
      }));

      saveData((d) => {
        if (d.profile) {
          d.profile.fullName = name.trim() || d.profile.fullName;
          d.profile.primaryGoal = goal.trim();
          d.profile.biggestPain = pain.trim() || null;
          d.profile.interests = interests;
          d.profile.blueprint = bp;
          d.profile.onboardingCompleted = true;
        }
        d.goals.push(g);
        d.habits.push(...habits);
        d.messages.push({
          role: "assistant",
          content: `Namaste ${name.split(" ")[0]}! 🎉 Aapka Life Blueprint ready hai. Main aapka personal AI hoon — kabhi bhi "AI Coach" tab pe aao, hum aaj ka best step nikaalein.`,
          at: new Date().toISOString(),
        });
      });
      setGenerating(false);
      setBlueprintDone(true);
      setStep(5);
    }, 4400);
  }

  const canNext =
    (step === 0 && name.trim().length > 1) ||
    (step === 1 && goal.trim().length > 3) ||
    step === 2 ||
    step === 3 ||
    step === 4;

  const bp = data.profile?.blueprint;

  if (!mounted) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="grid h-14 w-14 animate-pulse place-items-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary">
            <BrainCircuit size={26} className="text-white" />
          </span>
          <p className="text-sm text-slate-500">LifeOS taiyar kar raha hai…</p>
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-background px-4 py-10 text-slate-100">
      {/* bg glow */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-120px] h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-brand-primary/20 blur-[130px]" />

      <div className="mx-auto max-w-xl">
        {/* header */}
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary">
              <BrainCircuit size={16} className="text-white" />
            </span>
            <span className="font-bold">LifeOS</span>
          </Link>
          {!generating && !blueprintDone && (
            <button
              onClick={() => {
                saveData((d) => {
                  if (d.profile) {
                    d.profile.fullName = name.trim() || d.profile.fullName;
                    d.profile.primaryGoal = goal.trim() || d.profile.primaryGoal;
                    d.profile.biggestPain = pain.trim() || d.profile.biggestPain;
                    d.profile.interests = interests;
                    d.profile.onboardingCompleted = true;
                  }
                });
                router.push("/dashboard");
              }}
              className="text-[13px] text-slate-500 hover:text-slate-300"
            >
              Skip →
            </button>
          )}
        </div>

        {/* progress */}
        {!blueprintDone && (
          <div className="mb-8 flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={cn("h-1.5 flex-1 rounded-full transition-all duration-500", i <= step ? "bg-gradient-to-r from-brand-primary to-brand-secondary" : "bg-white/[0.08]")} />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 0 — name */}
          {!blueprintDone && step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="glass-card p-7">
              <p className="text-[13px] font-medium text-brand-accent">Step 1 of 5</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Namaste! Pehle introduction 👋</h1>
              <p className="mt-2 text-[14px] text-slate-400">Aapka naam kya hai? (AI aapko is naam se hi address karega)</p>
              <Input className="mt-6" placeholder="Aapka naam" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            </motion.div>
          )}

          {/* STEP 1 — goal */}
          {!blueprintDone && step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="glass-card p-7">
              <p className="text-[13px] font-medium text-brand-accent">Step 2 of 5</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Agli 3-6 mahine me aapki #1 priority? 🎯</h1>
              <p className="mt-2 text-[14px] text-slate-400">Ek hi cheez. Specific — jitna specific, utna better blueprint.</p>
              <Input className="mt-6" placeholder='e.g. "₹50k/month ka freelance income"' value={goal} onChange={(e) => setGoal(e.target.value)} />
              <p className="mb-2 mt-5 text-[13px] font-medium text-slate-400">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-[13px] font-medium transition",
                      category === c.id ? "border-brand-primary bg-brand-primary/20 text-white" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 2 — pain */}
          {!blueprintDone && step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="glass-card p-7">
              <p className="text-[13px] font-medium text-brand-accent">Step 3 of 5</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Sabse bada obstacle kya hai? 🧱</h1>
              <p className="mt-2 text-[14px] text-slate-400">Honest answer do — yeh AI blueprint ka core input hai.</p>
              <Textarea className="mt-6" placeholder='e.g. "Focus scatter hota hai, 10 cheezein ek saath shuru kar deta hoon"' value={pain} onChange={(e) => setPain(e.target.value)} />
            </motion.div>
          )}

          {/* STEP 3 — interests */}
          {!blueprintDone && step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="glass-card p-7">
              <p className="text-[13px] font-medium text-brand-accent">Step 4 of 5</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Kahan focus rakhna hai? (max 4)</h1>
              <p className="mt-2 text-[14px] text-slate-400">Blueprint ke pillars in areas se banenge.</p>
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {INTERESTS.map((i) => (
                  <button
                    key={i.id}
                    onClick={() => toggleInterest(i.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border px-4 py-3.5 text-[13.5px] font-medium transition",
                      interests.includes(i.id) ? "border-brand-primary bg-brand-primary/15 text-white" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                    )}
                  >
                    <span className="text-lg">{i.emoji}</span> {i.label}
                    {interests.includes(i.id) && <Check size={14} className="ml-auto text-brand-accent" />}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 4 — review */}
          {!blueprintDone && step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="glass-card p-7">
              <p className="text-[13px] font-medium text-brand-accent">Step 5 of 5</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Sab ready? 🚀</h1>
              <div className="mt-5 space-y-3">
                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">Naam</p>
                  <p className="text-[14px] font-medium text-white">{name}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">#1 Goal</p>
                  <p className="text-[14px] font-medium text-white">{goal}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">Obstacle</p>
                  <p className="text-[14px] font-medium text-white">{pain || "—"}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">Focus areas</p>
                  <p className="text-[14px] font-medium text-white">{interests.map((i) => INTERESTS.find((x) => x.id === i)?.emoji + " ").join("") || "—"}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* GENERATING */}
          {generating && (
            <motion.div key="gen" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="glass-card flex flex-col items-center p-12 text-center">
              <span className="grid h-16 w-16 animate-pulse place-items-center rounded-3xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-xl shadow-brand-primary/30">
                <BrainCircuit size={30} className="text-white" />
              </span>
              <h1 className="mt-6 text-xl font-bold text-white">Blueprint bana raha hoon…</h1>
              <p className="mt-2 text-[13px] text-slate-400">{GEN_MSGS[genMsg]}</p>
              <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full w-1/2 animate-[slide_1.2s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary" />
              </div>
            </motion.div>
          )}

          {/* BLUEPRINT REVEAL */}
          {blueprintDone && bp && (
            <motion.div key="bp" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-4">
              <div className="glass-card overflow-hidden p-7">
                <div className="flex items-center gap-2 text-brand-accent">
                  <Sparkles size={16} />
                  <p className="text-[12px] font-semibold uppercase tracking-wider">Your Life Blueprint</p>
                </div>
                <p className="mt-4 rounded-2xl border border-brand-primary/25 bg-brand-primary/[0.08] p-5 text-[15px] font-medium italic leading-relaxed text-white">
                  “{bp.mission}”
                </p>

                <div className="mt-6 space-y-4">
                  {bp.pillars.map((pillar, i) => (
                    <motion.div key={pillar.title} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 * i }} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                      <p className="text-[15px] font-bold text-white">{i + 1}. {pillar.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{pillar.why}</p>
                      <ul className="mt-3 space-y-1.5">
                        {pillar.actions.map((a) => (
                          <li key={a} className="flex items-start gap-2 text-[13px] text-slate-300">
                            <Check size={14} className="mt-0.5 shrink-0 text-brand-accent" /> {a}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-brand-accent/25 bg-brand-accent/[0.06] p-5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-brand-accent">First 90 days</p>
                  <ol className="mt-2 space-y-1.5">
                    {bp.first90.map((f, i) => (
                      <li key={f} className="text-[13px] text-slate-300">
                        <span className="mr-2 font-bold text-brand-accent">{i + 1}.</span>
                        {f}
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="mt-5 text-center text-[12px] italic text-slate-600">— {bp.quote}</p>
              </div>

              <div className="glass-card p-5 text-center">
                <p className="text-[14px] text-slate-300">
                  🎉 <span className="font-semibold text-white">Bonus:</span> AI ne aapka pehla goal ({goal.slice(0, 40)}…) aur 2 starter habits bhi bana diye.
                </p>
              </div>

              <Button onClick={() => router.push("/dashboard")} className="w-full py-3.5 text-[15px]">
                LifeOS explore karo <ChevronRight size={17} />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* nav buttons */}
        {!blueprintDone && !generating && (
          <div className="mt-5 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
              ← Pichla
            </Button>
            {step < 4 ? (
              <Button onClick={() => setStep(step + 1)} disabled={!canNext}>
                Aage <ChevronRight size={15} />
              </Button>
            ) : (
              <Button onClick={generate}>
                <Sparkles size={15} /> Blueprint banao
              </Button>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </main>
  );
}
