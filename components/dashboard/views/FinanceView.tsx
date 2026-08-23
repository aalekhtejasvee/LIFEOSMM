"use client";

import { useMemo, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ChevronLeft, ChevronRight, Plus, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { financeSummary, formatINR, monthKey, saveData, todayISO, uid, useLocalData, type Txn } from "@/lib/localstore";
import { Button, Card, EmptyState, Input, Label, Modal, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

const CAT_COLORS = ["#6366f1", "#06b6d4", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#ef4444", "#14b8a6"];
const EXPENSE_CATS = ["Food", "Commute", "Shopping", "Subscriptions", "Health", "Entertainment", "Bills", "Other"];
const INCOME_CATS = ["Salary", "Freelance", "Investment", "Other"];

function shiftMonth(mk: string, delta: number) {
  const [y, m] = mk.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(mk: string) {
  const [y, m] = mk.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export default function FinanceView() {
  const data = useLocalData();
  const toast = useToast();
  const [mk, setMk] = useState(monthKey(todayISO()));
  const [addOpen, setAddOpen] = useState(false);

  // form
  const [type, setType] = useState<"expense" | "income">("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATS[0]);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");

  const fin = useMemo(() => financeSummary(data, mk), [data, mk]);
  const rows = useMemo(
    () => data.txns.filter((t) => monthKey(t.date) === mk).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [data.txns, mk]
  );
  const pieData = fin.byCategory.slice(0, 6).map(([name, value]) => ({ name, value }));
  const totalExpense = fin.byCategory.reduce((s, [, v]) => s + v, 0);

  function addTxn() {
    const amt = parseFloat(amount);
    if (!title.trim() || !amt || amt <= 0) {
      toast("Naam aur amount dono chahiye", "error");
      return;
    }
    const t: Txn = { id: uid(), title: title.trim(), amount: amt, type, category, date, note: note.trim() || null };
    saveData((d) => d.txns.push(t));
    setAddOpen(false);
    setTitle("");
    setAmount("");
    setNote("");
    toast(`${type === "expense" ? "Expense" : "Income"} add ho gaya 💸`, "success");
  }

  function deleteTxn(id: string) {
    saveData((d) => {
      d.txns = d.txns.filter((t) => t.id !== id);
    });
    toast("Entry delete ho gayi", "success");
  }

  const cats = type === "expense" ? EXPENSE_CATS : INCOME_CATS;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Finance 💸</h1>
          <p className="mt-1 text-[13px] text-slate-500">Paisa dekho, phir badhao</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.03]">
            <button onClick={() => setMk(shiftMonth(mk, -1))} className="grid h-9 w-9 place-items-center text-slate-400 hover:text-white" aria-label="Prev month">
              <ChevronLeft size={16} />
            </button>
            <span className="min-w-[110px] text-center text-[13px] font-medium text-slate-200">{monthLabel(mk)}</span>
            <button
              onClick={() => setMk(shiftMonth(mk, 1))}
              disabled={mk >= monthKey(todayISO())}
              className="grid h-9 w-9 place-items-center text-slate-400 hover:text-white disabled:opacity-30"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <Button onClick={() => { setAddOpen(true); if (!cats.includes(category)) setCategory(cats[0]); }}>
            <Plus size={16} /> Add
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            <TrendingUp size={13} className="text-emerald-400" /> Income
          </p>
          <p className="mt-1 truncate text-lg font-bold text-emerald-300 sm:text-xl">{formatINR(fin.income)}</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            <TrendingDown size={13} className="text-red-400" /> Expense
          </p>
          <p className="mt-1 truncate text-lg font-bold text-red-300 sm:text-xl">{formatINR(fin.expense)}</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            <Wallet size={13} className="text-brand-accent" /> Balance
          </p>
          <p className={cn("mt-1 truncate text-lg font-bold sm:text-xl", fin.balance >= 0 ? "text-brand-accent" : "text-red-300")}>{formatINR(fin.balance)}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Transactions */}
        <Card className="p-5 lg:col-span-3">
          <h3 className="mb-4 text-[15px] font-semibold text-white">Entries</h3>
          {rows.length === 0 ? (
            <EmptyState icon="💸" title="Is month koi entry nahi" desc="Pehla expense/income add karo — 30 second ka kaam hai." />
          ) : (
            <ul className="space-y-2">
              {rows.slice(0, 30).map((t) => (
                <li key={t.id} className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-bold",
                      t.type === "income" ? "bg-brand-success/15 text-emerald-300" : "bg-brand-danger/10 text-red-300"
                    )}
                  >
                    {t.type === "income" ? "IN" : "OUT"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-slate-200">{t.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {t.category} · {new Date(t.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      {t.note ? ` · ${t.note}` : ""}
                    </p>
                  </div>
                  <span className={cn("text-[13.5px] font-bold", t.type === "income" ? "text-emerald-300" : "text-red-300")}>
                    {t.type === "income" ? "+" : "−"}
                    {formatINR(t.amount)}
                  </span>
                  <button onClick={() => deleteTxn(t.id)} className="hidden text-slate-600 transition hover:text-red-300 group-hover:block" aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
              {rows.length > 30 && <li className="pt-1 text-center text-[12px] text-slate-600">+{rows.length - 30} aur entries…</li>}
            </ul>
          )}
        </Card>

        {/* Category donut */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-2 text-[15px] font-semibold text-white">Kahan ja raha hai paisa?</h3>
          {pieData.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-slate-500">Expense add karo, category breakdown yahan dikhega 📊</p>
          ) : (
            <>
              <div className="relative h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                      formatter={(v: number) => formatINR(v)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500">Total</p>
                    <p className="text-[15px] font-bold text-white">{formatINR(totalExpense)}</p>
                  </div>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5">
                {fin.byCategory.map(([name, value], i) => (
                  <li key={name} className="flex items-center gap-2.5 text-[13px]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CAT_COLORS[i % CAT_COLORS.length] }} />
                    <span className="flex-1 text-slate-300">{name}</span>
                    <span className="font-semibold text-slate-200">{formatINR(value)}</span>
                    <span className="w-10 text-right text-[11px] text-slate-500">{totalExpense ? Math.round((value / totalExpense) * 100) : 0}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Nayi entry add karo">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/[0.03] p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setType(t); setCategory((t === "expense" ? EXPENSE_CATS : INCOME_CATS)[0]); }}
                className={cn(
                  "rounded-lg py-2 text-[13px] font-semibold capitalize transition",
                  type === t ? (t === "expense" ? "bg-brand-danger/25 text-red-200" : "bg-brand-success/25 text-emerald-200") : "text-slate-400"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <div>
            <Label>{type === "expense" ? "Kya liya/kharcha" : "Kya aaya"}</Label>
            <Input placeholder={type === "expense" ? "e.g. chai, uber, groceries" : "e.g. salary, freelance"} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Amount (₹)</Label>
              <Input type="number" min="1" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <Label>Date</Label>
              <Input type="date" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {cats.map((c) => (
                <option key={c} value={c} className="bg-[#161625]">{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Note (optional)</Label>
            <Input placeholder="Kuch yaad rakhna hai?" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={addTxn}>Save karo</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
