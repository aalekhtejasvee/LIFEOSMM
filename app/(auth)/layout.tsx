import Link from "next/link";
import { BrainCircuit, ArrowLeft } from "lucide-react";
import { isDemoMode } from "@/lib/config";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="relative grid min-h-screen place-items-center bg-background px-6 py-12 text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-140px] h-[420px] w-[640px] -translate-x-1/2 rounded-full bg-brand-primary/20 blur-[130px]"
      />
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-slate-100">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-lg shadow-brand-primary/30">
              <BrainCircuit size={17} className="text-white" />
            </span>
            LifeOS
          </Link>
          <div className="flex items-center gap-3">
            {isDemoMode && (
              <span className="rounded-full border border-brand-warning/30 bg-brand-warning/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                Demo Mode
              </span>
            )}
            <Link
              href="/"
              className="flex items-center gap-1 text-[13px] text-slate-500 transition hover:text-slate-300"
            >
              <ArrowLeft size={14} /> Home
            </Link>
          </div>
        </div>
        <div className="glass-card p-7 sm:p-8">{children}</div>
        <p className="mt-5 text-center text-[12px] text-slate-600">
          Aapka data safe hai — demo mode me sirf aapke browser me rehta hai.
        </p>
      </div>
    </main>
  );
}
