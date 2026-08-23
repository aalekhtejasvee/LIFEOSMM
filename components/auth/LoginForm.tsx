"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { login, loginDemo } from "@/lib/local-auth";
import { login as serverLogin, loginWithGoogle, type AuthState } from "@/app/(auth)/actions";
import { useFormState } from "react-dom";
import { SubmitButton } from "./AuthButton";

const initial: AuthState = {};

export function LoginForm() {
  const router = useRouter();
  const [state, formAction] = useFormState(serverLogin, initial);
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPass, setDemoPass] = useState("");
  const [demoErr, setDemoErr] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [cbErr, setCbErr] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("error");
    if (q) {
      setCbErr(true);
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  function demoSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDemoErr(null);
    setDemoLoading(true);
    setTimeout(() => {
      const res = login(demoEmail, demoPass);
      setDemoLoading(false);
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setDemoErr(res.error);
      }
    }, 400);
  }

  function demoExplore() {
    loginDemo();
    router.push("/dashboard");
  }

  if (isDemoMode) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white">Wapas aagaye! 👋</h1>
        <p className="mt-1 text-sm text-slate-400">Apne LifeOS account mein login karo.</p>

        <form onSubmit={demoSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Email</label>
            <input value={demoEmail} onChange={(e) => setDemoEmail(e.target.value)} required className="input-field" placeholder="you@example.com" type="email" />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">Password</label>
            <input value={demoPass} onChange={(e) => setDemoPass(e.target.value)} required className="input-field" placeholder="••••••••" type="password" />
          </div>

          {demoErr && <p className="rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-3 py-2 text-sm text-red-300">{demoErr}</p>}

          <button
            type="submit"
            disabled={demoLoading}
            className="btn-primary w-full"
          >
            {demoLoading ? <Loader2 size={16} className="animate-spin" /> : "Login"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-white/10" /> ya <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          onClick={demoExplore}
          className="group flex w-full items-center justify-center gap-2 rounded-xl border border-brand-accent/30 bg-gradient-to-r from-brand-primary/15 to-brand-accent/10 px-4 py-3 font-medium text-brand-accent transition hover:from-brand-primary/25 hover:to-brand-accent/20"
        >
          <Sparkles size={16} />
          Sample data ke saath explore karo
        </button>

        <p className="mt-6 text-center text-sm text-slate-400">
          Account nahi hai?{" "}
          <Link href="/signup" className="font-medium text-brand-accent hover:underline">
            Signup karo
          </Link>
        </p>
      </div>
    );
  }

  // Real Supabase mode
  return (
    <div>
      {cbErr && (
        <p className="mb-4 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-3 py-2 text-sm text-red-300">
          Auth callback failed. Dobara try karo, ya Google provider ki settings check karo.
        </p>
      )}
      <h1 className="text-2xl font-bold">Wapas aagaye! 👋</h1>
      <p className="mt-1 text-sm text-slate-400">Apne LifeOS account mein login karo.</p>

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Email</label>
          <input name="email" type="email" required className="input-field" placeholder="you@example.com" />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm text-slate-300">Password</label>
            <Link href="/forgot-password" className="text-xs text-brand-accent hover:underline">
              Bhool gaye?
            </Link>
          </div>
          <input name="password" type="password" required className="input-field" placeholder="••••••••" />
        </div>

        {state.error && (
          <p className="rounded-lg bg-brand-danger/10 px-3 py-2 text-sm text-red-300">{state.error}</p>
        )}

        <SubmitButton>Login</SubmitButton>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-white/10" /> ya <span className="h-px flex-1 bg-white/10" />
      </div>

      <form action={loginWithGoogle}>
        <button type="submit" className="btn-ghost w-full">
          <span>🔵</span> Google se login karo
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Account nahi hai?{" "}
        <Link href="/signup" className="text-brand-accent hover:underline">
          Signup karo
        </Link>
      </p>
    </div>
  );
}
