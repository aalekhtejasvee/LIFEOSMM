"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFormState } from "react-dom";
import { Loader2 } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { forgotPassword, type AuthState } from "@/app/(auth)/actions";

const initial: AuthState = {};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [state, formAction] = useFormState(forgotPassword, initial);
  const [email, setEmail] = useState("");
  const [demoMsg, setDemoMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  function demoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDemoMsg(null);
    if (!email.trim()) {
      setDemoMsg({ tone: "error", text: "Email daalo." });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // demo mode: no email service — just confirm account existence
      const raw = window.localStorage.getItem("lifeos_users_v1");
      const users = raw ? JSON.parse(raw) : [];
      const found = users.some((u: { email: string }) => u.email === email.trim().toLowerCase());
      setDemoMsg(
        found
          ? { tone: "success", text: "Reset link bhej diya! (Demo mode — real email nahi jayega, par yahi flow hai.)" }
          : { tone: "success", text: "Reset link bhej diya! (Demo mode — email verify karne ka option demo me nahi hai, naya account bana lo.)" }
      );
    }, 500);
  }

  if (isDemoMode) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white">Password reset 🔑</h1>
        <p className="mt-1 text-sm text-slate-400">Email daalo, hum reset link bhej denge.</p>

        <form onSubmit={demoSubmit} className="mt-6 space-y-4">
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="input-field" placeholder="you@example.com" />
          {demoMsg && (
            <p className={demoMsg.tone === "success" ? "rounded-lg border border-brand-success/25 bg-brand-success/10 px-3 py-2 text-sm text-emerald-300" : "rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-3 py-2 text-sm text-red-300"}>
              {demoMsg.text}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Reset link bhejo"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          <Link href="/login" className="text-brand-accent hover:underline">
            ← Login pe wapas
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Password reset 🔑</h1>
      <p className="mt-1 text-sm text-slate-400">Email daalo, hum reset link bhej denge.</p>

      <form action={formAction} className="mt-6 space-y-4">
        <input name="email" type="email" required className="input-field" placeholder="you@example.com" />

        {state.error && <p className="rounded-lg bg-brand-danger/10 px-3 py-2 text-sm text-red-300">{state.error}</p>}
        {state.message && <p className="rounded-lg bg-brand-success/10 px-3 py-2 text-sm text-emerald-300">{state.message}</p>}

        <button type="submit" className="btn-primary w-full">
          Reset link bhejo
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        <Link href="/login" className="text-brand-accent hover:underline">
          ← Login pe wapas
        </Link>
      </p>
    </div>
  );
}
