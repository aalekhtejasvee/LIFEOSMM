"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFormState } from "react-dom";
import { Loader2 } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { register } from "@/lib/local-auth";
import { signup as serverSignup, loginWithGoogle, type AuthState } from "@/app/(auth)/actions";
import { SubmitButton } from "./AuthButton";

const initial: AuthState = {};

export function SignupForm() {
  const router = useRouter();
  const [state, formAction] = useFormState(serverSignup, initial);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function demoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (!name.trim() && !email.trim() && !pass) {
      setErr("Naam, email aur password — teeno chahiye.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = register(email, pass, name);
      setLoading(false);
      if (res.ok) {
        setMsg("Account ban gaya! 🎉 Ab apna Life Blueprint banate hai.");
        setTimeout(() => router.push("/onboarding"), 900);
      } else {
        setErr(res.error);
      }
    }, 500);
  }

  if (isDemoMode) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white">LifeOS join karo 🚀</h1>
        <p className="mt-1 text-sm text-slate-400">Apni best life build karne ki shuruaat karo.</p>

        <form onSubmit={demoSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Naam</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="input-field" placeholder="Aapka naam" />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" className="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">Password</label>
            <input value={pass} onChange={(e) => setPass(e.target.value)} required type="password" className="input-field" placeholder="Kam se kam 6 characters" />
          </div>

          {err && <p className="rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-3 py-2 text-sm text-red-300">{err}</p>}
          {msg && <p className="rounded-lg border border-brand-success/25 bg-brand-success/10 px-3 py-2 text-sm text-emerald-300">{msg}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Account banao"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Pehle se account hai?{" "}
          <Link href="/login" className="font-medium text-brand-accent hover:underline">
            Login karo
          </Link>
        </p>
      </div>
    );
  }

  // Real Supabase mode
  return (
    <div>
      <h1 className="text-2xl font-bold">LifeOS join karo 🚀</h1>
      <p className="mt-1 text-sm text-slate-400">Apni best life build karne ki shuruaat karo.</p>

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Naam</label>
          <input name="full_name" type="text" className="input-field" placeholder="Aapka naam" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">Email</label>
          <input name="email" type="email" required className="input-field" placeholder="you@example.com" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">Password</label>
          <input name="password" type="password" required className="input-field" placeholder="Kam se kam 6 characters" />
        </div>

        {state.error && <p className="rounded-lg bg-brand-danger/10 px-3 py-2 text-sm text-red-300">{state.error}</p>}
        {state.message && <p className="rounded-lg bg-brand-success/10 px-3 py-2 text-sm text-emerald-300">{state.message}</p>}

        <SubmitButton>Account banao</SubmitButton>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-white/10" /> ya <span className="h-px flex-1 bg-white/10" />
      </div>

      <form action={loginWithGoogle}>
        <button type="submit" className="btn-ghost w-full">
          <span>🔵</span> Google se signup karo
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Pehle se account hai?{" "}
        <Link href="/login" className="text-brand-accent hover:underline">
          Login karo
        </Link>
      </p>
    </div>
  );
}
