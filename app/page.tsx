import Link from "next/link";
import {
  BrainCircuit,
  CalendarCheck,
  Flame,
  MessageCircle,
  Scale,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Goals Manager",
    desc: "AI aapke goals ko weekly milestones aur daily micro-actions mein todh deta hai.",
    tone: "text-indigo-300 bg-brand-primary/15",
  },
  {
    icon: Flame,
    title: "Habit Tracker",
    desc: "Streak counter + GitHub-style heatmap se consistency build karo.",
    tone: "text-amber-300 bg-brand-warning/15",
  },
  {
    icon: CalendarCheck,
    title: "Daily Check-in",
    desc: "Morning intention aur night reflection — AI roz ka focus suggest karta hai.",
    tone: "text-emerald-300 bg-brand-success/15",
  },
  {
    icon: Wallet,
    title: "Finance Tracker",
    desc: "“Chai pe 20 rupaye gaye” — log karo, aur AI patterns dikhayega.",
    tone: "text-cyan-300 bg-brand-accent/15",
  },
  {
    icon: Scale,
    title: "Decision AI",
    desc: "Koi dilemma? AI pros/cons, risk level aur recommendation deta hai.",
    tone: "text-violet-300 bg-violet-500/15",
  },
  {
    icon: TrendingUp,
    title: "Pattern Intelligence",
    desc: "Mood vs productivity, kharch ke patterns — AI weekly insights nikalta hai.",
    tone: "text-pink-300 bg-pink-500/15",
  },
];

const steps = [
  {
    n: "01",
    title: "2 minute onboarding",
    desc: "Apna #1 goal, obstacle aur focus areas batao. Bas itna kaafi hai.",
  },
  {
    n: "02",
    title: "AI Life Blueprint",
    desc: "AI aapke liye personalized blueprint banata hai — pillars, 90-day plan, pehla goal + habits.",
  },
  {
    n: "03",
    title: "Roz ka operating system",
    desc: "Check-in karo, habits complete karo, AI se baat karo. LifeOS baaki sab handle karta hai.",
  },
];

function HeroMock() {
  return (
    <div className="relative mx-auto mt-14 max-w-4xl">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-r from-brand-primary/25 via-brand-secondary/20 to-brand-accent/25 blur-2xl" />
      <div className="glass-card overflow-hidden shadow-2xl">
        {/* window bar */}
        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-400/70" />
          <span className="h-3 w-3 rounded-full bg-amber-400/70" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
          <span className="ml-3 rounded-md bg-white/[0.05] px-3 py-1 text-[11px] text-slate-500">lifeos.app/dashboard</span>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-5 sm:p-6">
          {/* left: checkin */}
          <div className="space-y-3 sm:col-span-3">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Daily check-in</p>
              <div className="mt-2.5 flex gap-1.5">
                {["😞", "", "😐", "🙂", "😄"].map((m, i) => (
                  <span key={i} className={`grid h-9 flex-1 place-items-center rounded-lg border text-base ${i === 3 ? "border-brand-primary bg-brand-primary/25" : "border-white/[0.08] bg-white/[0.03] opacity-50"}`}>
                    {m}
                  </span>
                ))}
              </div>
              <div className="mt-3 rounded-xl border border-brand-primary/25 bg-brand-primary/10 p-3">
                <p className="flex items-center gap-1 text-[10px] font-semibold text-brand-accent">
                  <Sparkles size={10} /> AI DAILY FOCUS
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">
                  “Aaj ka anchor: portfolio site live karna. 9:00-10:30 deep work block — phone off, ek hi task.”
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Habits today</p>
              <div className="mt-2.5 space-y-1.5">
                {[
                  { icon: "🏃", t: "Morning walk", done: true },
                  { icon: "📖", t: "Read 20 pages", done: true },
                  { icon: "🎯", t: "Deep work 90 min", done: false },
                ].map((h) => (
                  <div key={h.t} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[12px] ${h.done ? "border-brand-success/25 bg-brand-success/[0.08]" : "border-white/[0.07] bg-white/[0.02]"}`}>
                    <span className="text-sm">{h.icon}</span>
                    <span className={h.done ? "text-slate-400 line-through" : "text-slate-200"}>{h.t}</span>
                    {h.done && <CheckCircle2 size={14} className="ml-auto text-emerald-400" />}
                    {!h.done && <span className="ml-auto flex items-center gap-0.5 text-[10px] font-bold text-amber-300">🔥 12</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* right: stats */}
          <div className="space-y-3 sm:col-span-2">
            {[
              { label: "Best streak", value: "14 din", tone: "text-amber-300", icon: "🔥" },
              { label: "Goal progress", value: "64%", tone: "text-indigo-300", icon: "🎯" },
              { label: "Net this month", value: "+₹8,240", tone: "text-emerald-300", icon: "💸" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.05] text-base">{s.icon}</span>
                <div>
                  <p className={`text-[15px] font-bold ${s.tone}`}>{s.value}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">{s.label}</p>
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-brand-primary/20 bg-gradient-to-br from-brand-primary/15 to-brand-secondary/5 p-3.5">
              <p className="flex items-center gap-1 text-[10px] font-semibold text-brand-accent">
                <MessageCircle size={10} /> AI COACH
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">
                “Mood dip detect hua — aaj ka goal: 10 min walk + 1 chhota win. Bas itna hi. 💪”
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-slate-100">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-white/[0.05] bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-lg shadow-brand-primary/30">
              <BrainCircuit size={18} className="text-white" />
            </span>
            LifeOS
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white">
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary px-4 py-2 text-sm font-medium text-white shadow-lg shadow-brand-primary/25 transition hover:shadow-brand-primary/40 hover:brightness-110"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl px-6 pb-16 pt-16 text-center sm:pt-24">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-60px] -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-brand-primary/20 blur-[130px]"
        />
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[13px] text-slate-300">
          <Sparkles size={13} className="text-brand-accent" />
          AI-powered · Hinglish UI · Mobile first
        </span>
        <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl">
          Aapki poori life,{" "}
          <span className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent bg-clip-text text-transparent">
            ek jagah
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-slate-400">
          LifeOS ek AI-powered personal operating system hai — goals, habits, finances, decisions aur mental clarity, sab kuch ek smart
          dashboard mein. Sirf 2 minute ka onboarding.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary px-6 py-3.5 text-[15px] font-semibold text-white shadow-xl shadow-brand-primary/30 transition hover:shadow-brand-primary/50 hover:brightness-110"
          >
            Free mein shuru karo
            <ArrowRight size={17} className="transition group-hover:translate-x-0.5" />
          </Link>
          <Link href="/login" className="rounded-xl border border-white/10 px-6 py-3.5 text-[15px] font-medium text-slate-200 transition hover:bg-white/[0.05]">
            Sample data dekho
          </Link>
        </div>
        <HeroMock />
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-center text-[13px] font-semibold uppercase tracking-widest text-brand-accent">Features</p>
        <h2 className="mt-2 text-center text-2xl font-bold sm:text-3xl">Sab kuch jo aapko chahiye 🚀</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-primary/30 hover:bg-white/[0.04] hover:shadow-xl hover:shadow-brand-primary/10"
            >
              <div className={`mb-4 grid h-12 w-12 place-items-center rounded-xl ${f.tone}`}>
                <f.icon size={22} />
              </div>
              <h3 className="mb-2 text-[16px] font-semibold text-white">{f.title}</h3>
              <p className="text-[13.5px] leading-relaxed text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-center text-[13px] font-semibold uppercase tracking-widest text-brand-accent">How it works</p>
        <h2 className="mt-2 text-center text-2xl font-bold sm:text-3xl">2 minute me setup, saari life ka system</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="relative rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6">
              <span className="bg-gradient-to-br from-brand-primary to-brand-secondary bg-clip-text text-4xl font-black text-transparent">{s.n}</span>
              <h3 className="mt-3 text-[16px] font-semibold text-white">{s.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center sm:p-14">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-brand-primary/20 via-transparent to-brand-accent/10" />
          <h2 className="text-2xl font-bold sm:text-3xl">Apni best life build karne ke liye ready ho?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] text-slate-400">
            Aaj hi LifeOS join karo. Onboarding sirf 2 minute ka hai — aur sample data ke saath explore bhi kar sakte ho.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary px-7 py-3.5 text-[15px] font-semibold text-white shadow-xl shadow-brand-primary/30 transition hover:shadow-brand-primary/50 hover:brightness-110"
          >
            Account banao — Free <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] py-8 text-center text-[13px] text-slate-600">
        © {new Date().getFullYear()} LifeOS — Made with ❤️ in India
      </footer>
    </main>
  );
}
