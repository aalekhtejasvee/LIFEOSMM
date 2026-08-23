"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BrainCircuit,
  Flame,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Target,
  Wallet,
  Sparkles,
  Scale,
  LogOut,
  Menu,
} from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { getSession, logout } from "@/lib/local-auth";
import { useLocalData } from "@/lib/localstore";
import { cn } from "@/lib/utils";
import { Badge, ToastProvider, useToast } from "@/components/ui";
import TodayView from "./views/TodayView";
import GoalsView from "./views/GoalsView";
import HabitsView from "./views/HabitsView";
import FinanceView from "./views/FinanceView";
import DecisionsView from "./views/DecisionsView";
import ChatView from "./views/ChatView";
import InsightsView from "./views/InsightsView";
import SettingsView from "./views/SettingsView";

export type Route = "today" | "goals" | "habits" | "finance" | "decisions" | "chat" | "insights" | "settings";

const NAV: { id: Route; label: string; icon: typeof Target }[] = [
  { id: "today", label: "Today", icon: LayoutDashboard },
  { id: "goals", label: "Goals", icon: Target },
  { id: "habits", label: "Habits", icon: Flame },
  { id: "finance", label: "Finance", icon: Wallet },
  { id: "decisions", label: "Decisions", icon: Scale },
  { id: "chat", label: "AI Coach", icon: MessageCircle },
  { id: "insights", label: "Insights", icon: Sparkles },
  { id: "settings", label: "Settings", icon: Settings },
];

const MOBILE_TABS: Route[] = ["today", "goals", "habits", "finance", "chat"];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-lg shadow-brand-primary/30">
        <BrainCircuit size={17} className="text-white" />
      </span>
      <span className="text-[15px] font-bold tracking-tight text-white">LifeOS</span>
    </Link>
  );
}

export default function DashboardShell() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}

function Shell() {
  const router = useRouter();
  const toast = useToast();
  const data = useLocalData();
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<Route>("today");
  const [moreOpen, setMoreOpen] = useState(false);

  // Auth + onboarding gate (demo mode)
  useEffect(() => {
    if (!isDemoMode) {
      setReady(true);
      return;
    }
    const session = getSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    if (data.profile && !data.profile.onboardingCompleted) {
      router.replace("/onboarding");
      return;
    }
    setReady(true);
  }, [data.profile, router]);

  function doLogout() {
    if (isDemoMode) {
      logout();
      toast("Logged out — milte hain!", "success");
      router.replace("/login");
      return;
    }
    import("@/app/(auth)/actions").then(({ signout }) => signout());
  }

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="grid h-14 w-14 animate-pulse place-items-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary">
            <BrainCircuit size={26} className="text-white" />
          </span>
          <p className="text-sm text-slate-500">LifeOS load ho raha hai…</p>
        </div>
      </div>
    );
  }

  const name = data.profile?.fullName?.split(" ")[0] ?? "there";

  return (
    <div className="min-h-screen bg-background text-slate-100">
        {/* ---------- Desktop sidebar ---------- */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/[0.06] bg-[#12121f]/80 backdrop-blur-xl md:flex">
          <div className="px-5 py-5">
            <Logo />
          </div>
          <nav className="flex-1 space-y-1 px-3">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setRoute(id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  route === id
                    ? "bg-gradient-to-r from-brand-primary/25 to-brand-secondary/10 text-white shadow-inner"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                )}
              >
                <Icon size={17} className={cn(route === id && "text-brand-accent")} />
                {label}
              </button>
            ))}
          </nav>
          <div className="border-t border-white/[0.06] p-4">
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-accent to-brand-primary text-sm font-bold text-white">
                {name[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{data.profile?.fullName ?? name}</p>
                <p className="truncate text-[11px] text-slate-500">{data.profile?.email}</p>
              </div>
            </div>
            <button
              onClick={doLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </aside>

        {/* ---------- Mobile top bar ---------- */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.06] bg-[#0f0f1a]/90 px-4 py-3 backdrop-blur-xl md:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            {isDemoMode && <Badge tone="warning">Demo</Badge>}
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300"
              aria-label="Menu"
            >
              <Menu size={17} />
            </button>
          </div>
        </header>

        {/* Mobile "more" menu */}
        {moreOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setMoreOpen(false)}>
            <div
              className="absolute right-3 top-16 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#181828] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {NAV.filter((n) => !MOBILE_TABS.includes(n.id)).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setRoute(id);
                    setMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-sm text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                >
                  <Icon size={17} /> {label}
                </button>
              ))}
              <button
                onClick={doLogout}
                className="flex w-full items-center gap-3 border-t border-white/[0.06] px-4 py-3.5 text-sm text-red-300"
              >
                <LogOut size={17} /> Logout
              </button>
            </div>
          </div>
        )}

        {/* ---------- Main ---------- */}
        <main className="px-4 pb-24 pt-4 md:ml-60 md:px-8 md:pb-10 md:pt-6">
          <div className="mx-auto max-w-5xl">
            {route === "today" && <TodayView name={name} go={setRoute} />}
            {route === "goals" && <GoalsView />}
            {route === "habits" && <HabitsView />}
            {route === "finance" && <FinanceView />}
            {route === "decisions" && <DecisionsView />}
            {route === "chat" && <ChatView />}
            {route === "insights" && <InsightsView go={setRoute} />}
            {route === "settings" && <SettingsView onLogout={doLogout} />}
          </div>
        </main>

        {/* ---------- Mobile bottom nav ---------- */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-[#12121f]/95 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5">
            {MOBILE_TABS.map((id) => {
              const item = NAV.find((n) => n.id === id)!;
              const Icon = item.icon;
              return (
                <button
                  key={id}
                  onClick={() => setRoute(id)}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition",
                    route === id ? "text-white" : "text-slate-500"
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-12 place-items-center rounded-xl transition",
                      route === id && "bg-gradient-to-br from-brand-primary/30 to-brand-secondary/20"
                    )}
                  >
                    <Icon size={18} className={cn(route === id && "text-brand-accent")} />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
    </div>
  );
}
