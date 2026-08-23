"use client";

import { useState } from "react";
import { CalendarDays, Check, ChevronDown, ChevronUp, Flag, Plus, Sparkles, Trash2, Trophy } from "lucide-react";
import { goalProgress, saveData, todayISO, uid, useLocalData, type Goal, type GoalCategory } from "@/lib/localstore";
import { mockGoalBreakdown } from "@/lib/ai/mock";
import { Badge, Button, Card, EmptyState, Input, Label, Modal, Select, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

const CATEGORIES: { id: GoalCategory; label: string; emoji: string }[] = [
  { id: "career", label: "Career", emoji: "💼" },
  { id: "finance", label: "Finance", emoji: "💰" },
  { id: "health", label: "Health", emoji: "🏃" },
  { id: "relationship", label: "Relationship", emoji: "❤️" },
  { id: "learning", label: "Learning", emoji: "📚" },
];

export default function GoalsView() {
  const data = useLocalData();
  const toast = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // form state
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState<GoalCategory>("career");
  const [target, setTarget] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMilestones, setAiMilestones] = useState<{ title: string; done: boolean; week: number }[]>([]);

  const active = data.goals.filter((g) => g.status !== "completed");
  const completed = data.goals.filter((g) => g.status === "completed");

  function resetForm() {
    setTitle("");
    setDesc("");
    setCategory("career");
    setTarget("");
    setAiMilestones([]);
  }

  function generateBreakdown() {
    if (!title.trim()) {
      toast("Pehle goal ka naam daalo", "error");
      return;
    }
    setAiLoading(true);
    // small delay for UX feel
    setTimeout(() => {
      const ms = mockGoalBreakdown({ title: title.trim(), description: desc || null, category, targetDate: target || null });
      setAiMilestones(ms);
      setAiLoading(false);
      toast("AI breakdown ready! ✨", "success");
    }, 700);
  }

  function createGoal() {
    if (!title.trim()) {
      toast("Goal ka naam chahiye", "error");
      return;
    }
    const goal: Goal = {
      id: uid(),
      title: title.trim(),
      description: desc.trim() || null,
      category,
      targetDate: target || null,
      progress: 0,
      status: "active",
      milestones: aiMilestones,
      createdAt: new Date().toISOString(),
    };
    saveData((d) => d.goals.push(goal));
    setAddOpen(false);
    resetForm();
    toast("Goal set ho gaya! 🎯", "success");
  }

  function toggleMilestone(goalId: string, mi: number) {
    saveData((d) => {
      const g = d.goals.find((x) => x.id === goalId);
      if (!g) return;
      g.milestones[mi].done = !g.milestones[mi].done;
      g.progress = goalProgress(g);
      if (g.milestones.every((m) => m.done)) g.status = "completed";
    });
    toast("Milestone update! 💪", "success");
  }

  function setGoalStatus(goalId: string, status: Goal["status"]) {
    saveData((d) => {
      const g = d.goals.find((x) => x.id === goalId);
      if (g) g.status = status;
    });
  }

  function deleteGoal(goalId: string) {
    saveData((d) => {
      d.goals = d.goals.filter((x) => x.id !== goalId);
    });
    toast("Goal delete ho gaya", "success");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Goals 🎯</h1>
          <p className="mt-1 text-[13px] text-slate-500">Bade sapne, chhote steps</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus size={16} /> New goal
        </Button>
      </div>

      {data.goals.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="Abhi koi goal nahi"
          desc="Pehla goal set karo — AI usse weekly milestones mein todh dega."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Goal set karo
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {active.map((g) => {
            const prog = goalProgress(g);
            const cat = CATEGORIES.find((c) => c.id === g.category);
            const open = expanded === g.id;
            return (
              <Card key={g.id} className="overflow-hidden">
                <button className="w-full p-5 text-left" onClick={() => setExpanded(open ? null : g.id)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[15px] font-semibold text-white">
                          {cat?.emoji} {g.title}
                        </p>
                        <Badge tone="primary">{cat?.label}</Badge>
                        {g.status === "paused" && <Badge tone="warning">Paused</Badge>}
                      </div>
                      {g.description && <p className="mt-1 text-[13px] text-slate-500">{g.description}</p>}
                    </div>
                    {open ? <ChevronUp size={18} className="mt-1 shrink-0 text-slate-500" /> : <ChevronDown size={18} className="mt-1 shrink-0 text-slate-500" />}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-accent transition-all duration-700" style={{ width: `${prog}%` }} />
                    </div>
                    <span className="text-[12px] font-bold text-brand-accent">{prog}%</span>
                  </div>
                  {g.targetDate && (
                    <p className="mt-2 flex items-center gap-1 text-[12px] text-slate-500">
                      <CalendarDays size={12} /> Target: {new Date(g.targetDate + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  )}
                </button>

                {open && (
                  <div className="border-t border-white/[0.06] px-5 py-4">
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-slate-500">Milestones</p>
                    {g.milestones.length === 0 ? (
                      <p className="text-[13px] text-slate-500">Koi milestone nahi — AI breakdown se banao (edit nahi hota demo me, naya goal banao).</p>
                    ) : (
                      <ul className="space-y-2">
                        {g.milestones.map((m, i) => (
                          <li key={i}>
                            <button
                              onClick={() => toggleMilestone(g.id, i)}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition",
                                m.done ? "border-brand-success/25 bg-brand-success/[0.07]" : "border-white/[0.07] bg-white/[0.02] hover:border-white/20"
                              )}
                            >
                              <span
                                className={cn(
                                  "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition",
                                  m.done ? "border-brand-success bg-brand-success text-white" : "border-slate-600"
                                )}
                              >
                                {m.done && <Check size={13} />}
                              </span>
                              <span className={cn("flex-1 text-[13.5px]", m.done ? "text-slate-500 line-through" : "text-slate-200")}>{m.title}</span>
                              <Badge>W{m.week}</Badge>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4 flex gap-2">
                      {g.status === "paused" ? (
                        <Button variant="subtle" onClick={() => setGoalStatus(g.id, "active")}>
                          ▶ Resume
                        </Button>
                      ) : (
                        <Button variant="subtle" onClick={() => setGoalStatus(g.id, "paused")}>
                          ⏸ Pause
                        </Button>
                      )}
                      {g.status !== "completed" && (
                        <Button variant="ghost" onClick={() => setGoalStatus(g.id, "completed")}>
                          <Trophy size={15} /> Complete
                        </Button>
                      )}
                      <Button variant="danger" onClick={() => deleteGoal(g.id)}>
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-slate-500">
            <Trophy size={13} className="mr-1 inline text-amber-300" /> Completed
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {completed.map((g) => (
              <Card key={g.id} className="flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-success/15 text-emerald-300">
                  <Flag size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-slate-200">{g.title}</p>
                  <p className="text-[12px] text-emerald-400">100% — well done! 🎉</p>
                </div>
                <Button variant="danger" onClick={() => deleteGoal(g.id)} className="px-2.5 py-2">
                  <Trash2 size={14} />
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Add goal modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Naya goal set karo" wide>
        <div className="space-y-4">
          <div>
            <Label>Goal kya hai?</Label>
            <Input placeholder="e.g. 6 months me ₹50k/month freelance" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Thoda context (optional)</Label>
            <Textarea placeholder="Kyun? kis cheez ko badalna hai?" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Category</Label>
              <Select value={category} onChange={(e) => setCategory(e.target.value as GoalCategory)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#161625]">
                    {c.emoji} {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Target date (optional)</Label>
              <Input type="date" min={todayISO()} value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-brand-primary/25 bg-brand-primary/[0.07] px-4 py-3">
            <p className="text-[13px] text-slate-300">
              <Sparkles size={13} className="mr-1.5 inline text-brand-accent" />
              AI is goal ko milestones mein todhega
            </p>
            <Button onClick={generateBreakdown} disabled={aiLoading || !title.trim()}>
              <Sparkles size={14} /> {aiLoading ? "Soch raha…" : "AI Breakdown"}
            </Button>
          </div>

          {aiMilestones.length > 0 && (
            <div className="space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">AI breakdown</p>
              {aiMilestones.map((m, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-primary/20 text-[11px] font-bold text-indigo-300">
                    W{m.week}
                  </span>
                  <span className="text-[13.5px] text-slate-200">{m.title}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createGoal}>
              <Flag size={15} /> Goal set karo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
