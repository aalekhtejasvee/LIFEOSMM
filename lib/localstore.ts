// =====================================================================
// LifeOS local data store — powers Demo Mode (no backend needed).
// Persists to localStorage, mirrors supabase/schema.sql shape.
// =====================================================================

import { useSyncExternalStore } from "react";
import { daysBetween, todayISO } from "./dates";

export { daysBetween, todayISO };

export interface LocalProfile {
  id: string;
  fullName: string;
  email: string;
  age: number | null;
  occupation: string | null;
  primaryGoal: string | null;
  biggestPain: string | null;
  interests: string[];
  blueprint: Blueprint | null;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface Blueprint {
  mission: string;
  pillars: { title: string; why: string; actions: string[] }[];
  first90: string[];
  quote: string;
}

export type GoalCategory = "career" | "finance" | "health" | "relationship" | "learning";

export interface Milestone {
  title: string;
  done: boolean;
  week: number;
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  category: GoalCategory;
  targetDate: string | null;
  progress: number; // 0-100
  status: "active" | "completed" | "paused";
  milestones: Milestone[];
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  color: string;
  frequency: "daily" | "weekly";
  targetCount: number; // per week for weekly
  logs: string[]; // ISO dates completed
  isActive: boolean;
  createdAt: string;
}

export interface Checkin {
  id: string;
  date: string; // YYYY-MM-DD
  mood: number | null; // 1-5
  energy: number | null; // 1-5
  intention: string | null;
  aiFocus: string | null;
  wins: string;
  challenges: string;
  reflection: string;
  gratitude: string;
  tomorrow: string;
}

export interface Txn {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string; // YYYY-MM-DD
  note: string | null;
}

export interface DecisionOption {
  text: string;
  pros: string[];
  cons: string[];
}

export interface Decision {
  id: string;
  question: string;
  context: string | null;
  options: DecisionOption[];
  risk: "low" | "medium" | "high";
  recommendation: string;
  finalChoice: string | null;
  status: "pending" | "decided";
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  at: string;
}

export interface LocalData {
  profile: LocalProfile | null;
  goals: Goal[];
  habits: Habit[];
  checkins: Checkin[];
  txns: Txn[];
  decisions: Decision[];
  messages: ChatMessage[];
}

const KEY = "lifeos_data_v1";

// ---------------------------------------------------------------- util
export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function emptyData(): LocalData {
  return { profile: null, goals: [], habits: [], checkins: [], txns: [], decisions: [], messages: [] };
}

// ---------------------------------------------------------------- store
let cache: LocalData | null = null;
const listeners = new Set<() => void>();

export function loadData(): LocalData {
  if (typeof window === "undefined") return emptyData();
  if (!cache) {
    try {
      const raw = window.localStorage.getItem(KEY);
      cache = raw ? { ...emptyData(), ...(JSON.parse(raw) as LocalData) } : emptyData();
    } catch {
      cache = emptyData();
    }
  }
  return cache;
}

function emit() {
  listeners.forEach((fn) => fn());
}

export function saveData(mutator: (d: LocalData) => unknown): LocalData {
  const next = structuredClone(loadData());
  mutator(next);
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage full/blocked — keep in-memory
  }
  emit();
  return next;
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetAllData() {
  cache = emptyData();
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  emit();
}

/** React hook — re-renders on any data change. */
export function useLocalData(): LocalData {
  return useSyncExternalStore(subscribe, () => loadData(), () => emptyData());
}

// ------------------------------------------------------------- streaks
export function habitStreak(h: Habit): number {
  const set = new Set(h.logs);
  let streak = 0;
  const d = new Date();
  // Streak can start today or yesterday (day not over yet)
  if (!set.has(todayISO(d))) d.setDate(d.getDate() - 1);
  while (set.has(todayISO(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function longestStreak(h: Habit): number {
  const days = Array.from(new Set(h.logs)).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const iso of days) {
    const cur = new Date(iso + "T00:00:00");
    if (prev) {
      const diff = Math.round((cur.getTime() - prev.getTime()) / 86400000);
      run = diff === 1 ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
}

export function doneToday(h: Habit, iso = todayISO()): boolean {
  return h.logs.includes(iso);
}

// ------------------------------------------------------------ heatmap
export interface HeatCell {
  date: string;
  count: number;
}

/** Last `weeks` weeks, oldest first, row-major Monday-start weeks. */
export function heatmap(h: Habit, weeks = 15): HeatCell[][] {
  const set = new Set(h.logs);
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (weeks * 7 - 1));
  // Align to Monday
  const dow = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - dow);

  const rows: HeatCell[][] = [];
  const cur = new Date(start);
  const last = todayISO(end);
  while (cur <= end) {
    const row: HeatCell[] = [];
    for (let i = 0; i < 7; i++) {
      const iso = todayISO(cur);
      row.push({ date: iso, count: iso <= last && set.has(iso) ? 1 : 0 });
      cur.setDate(cur.getDate() + 1);
    }
    rows.push(row);
  }
  return rows;
}

// -------------------------------------------------------------- finance
export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function financeSummary(d: LocalData, mk: string) {
  const rows = d.txns.filter((t) => monthKey(t.date) === mk);
  const income = rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const byCategory = new Map<string, number>();
  rows
    .filter((t) => t.type === "expense")
    .forEach((t) => byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount));
  return { income, expense, balance: income - expense, byCategory: Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]) };
}

// -------------------------------------------------------------- helpers
export function goalProgress(g: Goal): number {
  if (g.milestones.length === 0) return g.progress;
  const done = g.milestones.filter((m) => m.done).length;
  return Math.round((done / g.milestones.length) * 100);
}

export function formatINR(n: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

