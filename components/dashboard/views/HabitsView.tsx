"use client";

import { useState } from "react";
import { Check, Flame, Plus, Trash2 } from "lucide-react";
import { doneToday, heatmap, habitStreak, longestStreak, saveData, todayISO, uid, useLocalData, type Habit } from "@/lib/localstore";
import { Button, Card, EmptyState, Input, Label, Modal, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

const ICONS = ["", "🏃", "🧘", "💪", "🥤", "", "✍️", "🎸", "💻", "", "", "😴"];
const COLORS = ["#6366f1", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6"];

function cellColor(count: number, base: string) {
  if (count === 0) return "bg-white/[0.05]";
  return base;
}

export default function HabitsView() {
  const data = useLocalData();
  const toast = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [icon, setIcon] = useState("🎯");
  const [color, setColor] = useState(COLORS[0]);
  const [freq, setFreq] = useState<"daily" | "weekly">("daily");

  function createHabit() {
    if (!title.trim()) {
      toast("Habit ka naam chahiye", "error");
      return;
    }
    const h: Habit = {
      id: uid(),
      title: title.trim(),
      description: desc.trim() || null,
      icon,
      color,
      frequency: freq,
      targetCount: freq === "daily" ? 7 : 3,
      logs: [],
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    saveData((d) => d.habits.push(h));
    setAddOpen(false);
    setTitle("");
    setDesc("");
    toast("Habit start! Din 1 shuru 🚀", "success");
  }

  function toggleToday(h: Habit) {
    const was = doneToday(h);
    saveData((d) => {
      const hab = d.habits.find((x) => x.id === h.id);
      if (!hab) return;
      hab.logs = was ? hab.logs.filter((l) => l !== todayISO()) : [...hab.logs, todayISO()];
    });
    toast(was ? "Undo ho gaya" : `Done! ${habitStreak({ ...h, logs: [...h.logs, todayISO()] })} din ka streak 🔥`, "success");
  }

  function deleteHabit(h: Habit) {
    saveData((d) => {
      d.habits = d.habits.filter((x) => x.id !== h.id);
    });
    toast("Habit delete ho gayi", "success");
  }

  function weekDots(h: Habit) {
    const days: { label: string; iso: string; done: boolean; isToday: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = todayISO(d);
      days.push({
        label: "SMTWTFS"[d.getDay()],
        iso,
        done: h.logs.includes(iso),
        isToday: i === 0,
      });
    }
    return days;
  }

  const active = data.habits.filter((h) => h.isActive);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Habits 🔥</h1>
          <p className="mt-1 text-[13px] text-slate-500">Chhote steps, bada result</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus size={16} /> New habit
        </Button>
      </div>

      {data.habits.length === 0 ? (
        <EmptyState
          icon="🔥"
          title="Koi habit nahi"
          desc="Ek chhoti si habit se shuru karo — jaise roz 10 min walk. 21 din me magic hoga."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Pehli habit add karo
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {active.map((h) => {
            const streak = habitStreak(h);
            const best = Math.max(longestStreak(h), streak);
            const rows = heatmap(h);
            const done = doneToday(h);
            return (
              <Card key={h.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-xl" style={{ backgroundColor: h.color + "26" }}>
                      {h.icon || "🎯"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-white">{h.title}</p>
                      <p className="text-[12px] text-slate-500">{h.description || (h.frequency === "daily" ? "Roz karna hai" : `${h.targetCount}x/week`)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {streak > 0 && (
                      <span className="flex items-center gap-1 rounded-full bg-brand-warning/15 px-2.5 py-1 text-[12px] font-bold text-amber-300">
                        <Flame size={13} /> {streak}
                      </span>
                    )}
                    <button onClick={() => deleteHabit(h)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-brand-danger/15 hover:text-red-300" aria-label="Delete habit">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* week dots */}
                <div className="mt-4 flex items-center gap-1.5">
                  {weekDots(h).map((d) => (
                    <div key={d.iso} className="flex flex-1 flex-col items-center gap-1">
                      <button
                        onClick={() => d.isToday && toggleToday(h)}
                        disabled={!d.isToday}
                        className={cn(
                          "grid h-8 w-8 place-items-center rounded-full border text-[11px] font-bold transition",
                          d.done
                            ? "border-transparent text-white"
                            : d.isToday
                              ? "border-dashed border-brand-accent/60 text-brand-accent hover:bg-brand-accent/15"
                              : "border-white/[0.08] text-slate-600"
                        )}
                        style={d.done ? { backgroundColor: h.color } : undefined}
                        aria-label={d.iso}
                      >
                        {d.done ? <Check size={14} /> : d.label}
                      </button>
                    </div>
                  ))}
                </div>

                {/* heatmap */}
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Last ~15 weeks</p>
                  <p className="text-[11px] text-slate-600">
                    Best: <span className="font-bold text-amber-300">{best} din</span>
                  </p>
                </div>
                <div className="mt-2 flex gap-[3px] overflow-x-auto pb-1">
                  {rows.map((row, ri) => (
                    <div key={ri} className="flex flex-col gap-[3px]">
                      {row.map((cell) => (
                        <span
                          key={cell.date}
                          title={cell.date}
                          className={cn("h-[11px] w-[11px] rounded-[3px] transition", cellColor(cell.count, ""))}
                          style={cell.count ? { backgroundColor: h.color } : undefined}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add habit modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Nayi habit add karo">
        <div className="space-y-4">
          <div>
            <Label>Habit ka naam</Label>
            <Input placeholder="e.g. 10 min meditation" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Detail (optional)</Label>
            <Input placeholder="e.g. subah uthte hi" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div>
            <Label>Icon</Label>
            <div className="grid grid-cols-6 gap-1.5">
              {ICONS.map((i) => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={cn(
                    "grid h-10 place-items-center rounded-xl border text-lg transition",
                    icon === i ? "border-brand-primary bg-brand-primary/20" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                  )}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Color</Label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={cn("h-8 w-8 rounded-full border-2 transition", color === c ? "scale-110 border-white" : "border-transparent opacity-70 hover:opacity-100")}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
          <div>
            <Label>Frequency</Label>
            <Select value={freq} onChange={(e) => setFreq(e.target.value as "daily" | "weekly")}>
              <option value="daily" className="bg-[#161625]">Roz (daily)</option>
              <option value="weekly" className="bg-[#161625]">Weekly (3x/week)</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createHabit}>
              <Flame size={15} /> Start karo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
