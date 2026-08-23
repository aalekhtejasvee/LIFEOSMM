"use client";

import { useState } from "react";
import { Download, LogOut, Pencil, RotateCcw, Save, Shield, Sparkles, User } from "lucide-react";
import { isDemoMode, isSupabaseConfigured } from "@/lib/config";
import { loadDemoIfPossible } from "../dataActions";
import { resetAllData, saveData, useLocalData } from "@/lib/localstore";
import { Button, Card, Input, Label, SectionTitle, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function SettingsView({ onLogout }: { onLogout: () => void }) {
  const data = useLocalData();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(data.profile?.fullName ?? "");
  const [occupation, setOccupation] = useState(data.profile?.occupation ?? "");
  const [primaryGoal, setPrimaryGoal] = useState(data.profile?.primaryGoal ?? "");
  const [confirmReset, setConfirmReset] = useState(false);

  function saveProfile() {
    saveData((d) => {
      if (d.profile) {
        d.profile.fullName = name.trim() || d.profile.fullName;
        d.profile.occupation = occupation.trim() || null;
        d.profile.primaryGoal = primaryGoal.trim() || null;
      }
    });
    setEditing(false);
    toast("Profile save ho gaya ✅", "success");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(loadDataJSON(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lifeos-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Data download ho gaya 📦", "success");
  }

  function loadDataJSON() {
    return JSON.parse(window.localStorage.getItem("lifeos_data_v1") ?? "{}");
  }

  function doReset() {
    resetAllData();
    setConfirmReset(false);
    toast("Saara data reset ho gaya", "success");
    window.location.href = "/login";
  }

  function loadDemo() {
    loadDemoIfPossible();
    toast("Sample data load ho gayi! 🎉", "success");
    window.location.href = "/dashboard";
  }

  const p = data.profile;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings ⚙️</h1>
        <p className="mt-1 text-[13px] text-slate-500">Profile, data aur app control</p>
      </div>

      {/* Profile */}
      <Card className="p-5">
        <SectionTitle
          action={
            editing ? (
              <Button onClick={saveProfile} className="px-3 py-1.5 text-[12px]">
                <Save size={13} /> Save
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => setEditing(true)} className="px-3 py-1.5 text-[12px]">
                <Pencil size={13} /> Edit
              </Button>
            )
          }
        >
          <span className="flex items-center gap-2">
            <User size={15} className="text-brand-accent" /> Profile
          </span>
        </SectionTitle>
        <div className="mt-4 grid gap-4">
          <div>
            <Label>Naam</Label>
            <Input value={editing ? name : (p?.fullName ?? "—")} onChange={(e) => setName(e.target.value)} disabled={!editing} />
          </div>
          <div>
            <Label>Occupation</Label>
            <Input value={editing ? occupation : (p?.occupation ?? "—")} onChange={(e) => setOccupation(e.target.value)} disabled={!editing} placeholder="e.g. Software Engineer" />
          </div>
          <div>
            <Label>Primary goal</Label>
            <Input value={editing ? primaryGoal : (p?.primaryGoal ?? "—")} onChange={(e) => setPrimaryGoal(e.target.value)} disabled={!editing} placeholder="Aapka #1 mission" />
          </div>
        </div>
      </Card>

      {/* Life blueprint */}
      {p?.blueprint && (
        <Card className="p-5">
          <SectionTitle
            action={
              <span className="flex items-center gap-1.5 rounded-full border border-brand-primary/25 bg-brand-primary/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
                <Sparkles size={11} /> AI Blueprint
              </span>
            }
          >
            Your life blueprint
          </SectionTitle>
          <p className="mt-3 rounded-xl border border-brand-primary/20 bg-brand-primary/[0.06] p-4 text-[13.5px] italic leading-relaxed text-slate-200">
            “{p.blueprint.mission}”
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {p.blueprint.pillars.map((pillar) => (
              <div key={pillar.title} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-[13.5px] font-semibold text-white">{pillar.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-500">{pillar.why}</p>
                <ul className="mt-2 space-y-1">
                  {pillar.actions.map((a) => (
                    <li key={a} className="flex items-start gap-1.5 text-[12px] text-slate-300">
                      <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-brand-accent" /> {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] italic text-slate-600">— {p.blueprint.quote}</p>
        </Card>
      )}

      {/* Data */}
      <Card className="p-5">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Download size={15} className="text-brand-accent" /> Data
          </span>
        </SectionTitle>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="ghost" onClick={exportData}>
            <Download size={15} /> Export JSON
          </Button>
          <Button variant="ghost" onClick={loadDemo}>
            <RotateCcw size={15} /> Load sample data
          </Button>
          {!confirmReset ? (
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} /> Reset all data
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-red-300">Pakka? Saara data delete hoga.</span>
              <Button variant="danger" onClick={doReset}>
                Haan, reset karo
              </Button>
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                Nahi
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* About / mode */}
      <Card className="p-5">
        <SectionTitle>
          <span className="flex items-center gap-2">
            <Shield size={15} className="text-brand-accent" /> App mode
          </span>
        </SectionTitle>
        <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-slate-400">
          {isDemoMode ? (
            <>
              <p>
                <span className={cn("font-semibold", "text-amber-300")}>Demo Mode active hai</span> — Supabase connect nahi hai, isliye saara data aapke browser ke localStorage me save hota hai.
              </p>
              <p>
                Real mode ke liye <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[12px] text-slate-300">.env.local</code> me Supabase env vars daalo (README dekho) — phir auth + cloud sync chalu ho jayega.
              </p>
              <p className="text-slate-500">
                Gemini key nahi hai, isliye AI features local offline model pe chal rahe hain. <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[12px]">GEMINI_API_KEY</code> daaloge toh asli Gemini chalega.
              </p>
            </>
          ) : (
            <p>
              <span className="font-semibold text-emerald-300">Supabase connected</span> — cloud auth + data active. {isSupabaseConfigured ? "Backend live hai." : ""}
            </p>
          )}
        </div>
      </Card>

      {/* Logout */}
      <Card className="flex items-center justify-between p-5">
        <div>
          <p className="text-[14px] font-semibold text-white">Logout</p>
          <p className="text-[12px] text-slate-500">Safe milte hain, {p?.fullName?.split(" ")[0]} 👋</p>
        </div>
        <Button variant="danger" onClick={onLogout}>
          <LogOut size={15} /> Logout
        </Button>
      </Card>
    </div>
  );
}
