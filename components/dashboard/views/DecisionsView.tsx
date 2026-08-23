"use client";

import { useState } from "react";
import { Check, Lightbulb, Plus, Scale, Sparkles, Trash2 } from "lucide-react";
import { saveData, uid, useLocalData, type Decision } from "@/lib/localstore";
import { mockDecision } from "@/lib/ai/mock";
import { Badge, Button, Card, EmptyState, Input, Label, Modal, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

const RISK_TONE = { low: "success", medium: "warning", high: "danger" } as const;

export default function DecisionsView() {
  const data = useLocalData();
  const toast = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [opt, setOpt] = useState(["", "", ""]);
  const [analyzing, setAnalyzing] = useState(false);

  function createDecision() {
    const options = opt.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || options.length < 1) {
      toast("Sawaal + kam se kam 1 option chahiye", "error");
      return;
    }
    setAnalyzing(true);
    setTimeout(() => {
      const analysis = mockDecision({ question: question.trim(), context: context.trim() || null, options });
      const d: Decision = {
        id: uid(),
        question: question.trim(),
        context: context.trim() || null,
        options: analysis.options,
        risk: analysis.risk,
        recommendation: analysis.recommendation,
        finalChoice: null,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      saveData((dd) => dd.decisions.unshift(d));
      setAnalyzing(false);
      setAddOpen(false);
      setQuestion("");
      setContext("");
      setOpt(["", "", ""]);
      toast("AI analysis ready! 🧠", "success");
    }, 900);
  }

  function choose(decisionId: string, optionText: string) {
    saveData((d) => {
      const dec = d.decisions.find((x) => x.id === decisionId);
      if (dec) {
        dec.finalChoice = optionText;
        dec.status = "decided";
      }
    });
    toast("Decision lock ho gaya! 💪", "success");
  }

  function deleteDecision(id: string) {
    saveData((d) => {
      d.decisions = d.decisions.filter((x) => x.id !== id);
    });
    toast("Decision delete ho gaya", "success");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Decisions 🧭</h1>
          <p className="mt-1 text-[13px] text-slate-500">Dilemma ho? AI sochta hai, aap decide karte ho</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus size={16} /> Naya dilemma
        </Button>
      </div>

      {data.decisions.length === 0 ? (
        <EmptyState
          icon="🧭"
          title="Koi dilemma pending nahi"
          desc="Koi bade decision pe soch rahe ho? Sawaal likho, options do — AI pros/cons aur recommendation dega."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Dilemma add karo
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.decisions.map((dec) => (
            <Card key={dec.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={RISK_TONE[dec.risk]}>{dec.risk} risk</Badge>
                    {dec.status === "decided" && (
                      <Badge tone="success">
                        <Check size={11} /> decided
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-2 text-[15.5px] font-semibold text-white">{dec.question}</h3>
                  {dec.context && <p className="mt-1 text-[13px] text-slate-500">{dec.context}</p>}
                </div>
                <button onClick={() => deleteDecision(dec.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-600 transition hover:bg-brand-danger/15 hover:text-red-300" aria-label="Delete">
                  <Trash2 size={15} />
                </button>
              </div>

              {/* options */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {dec.options.map((o, i) => {
                  const chosen = dec.finalChoice === o.text;
                  return (
                    <div
                      key={i}
                      className={cn(
                        "rounded-2xl border p-4 transition",
                        chosen ? "border-brand-success/40 bg-brand-success/[0.08]" : "border-white/[0.08] bg-white/[0.02]"
                      )}
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <p className="text-[13.5px] font-semibold text-white">{o.text}</p>
                        {dec.status === "pending" && (
                          <Button variant="subtle" className="shrink-0 px-3 py-1.5 text-[12px]" onClick={() => choose(dec.id, o.text)}>
                            Isko choose
                          </Button>
                        )}
                        {chosen && <Check size={16} className="shrink-0 text-emerald-400" />}
                      </div>
                      <div className="space-y-1.5">
                        {o.pros.map((p) => (
                          <p key={p} className="flex items-start gap-1.5 text-[12.5px] text-slate-400">
                            <span className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" /> {p}
                          </p>
                        ))}
                        {o.cons.map((c) => (
                          <p key={c} className="flex items-start gap-1.5 text-[12.5px] text-slate-500">
                            <span className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" /> {c}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* recommendation */}
              <div className="mt-4 rounded-2xl border border-brand-primary/25 bg-gradient-to-br from-brand-primary/15 to-brand-secondary/5 p-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-brand-accent">
                  <Lightbulb size={13} /> AI recommendation
                </p>
                <p className="text-[13.5px] leading-relaxed text-slate-200">{dec.recommendation}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Naya dilemma" wide>
        <div className="space-y-4">
          <div>
            <Label>Sawaal kya hai?</Label>
            <Input placeholder='e.g. "Kya main job chhodke freelance karoon?"' value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <div>
            <Label>Context (optional)</Label>
            <Textarea placeholder="Situation, numbers, feelings… jitna detail, utna behtar analysis" value={context} onChange={(e) => setContext(e.target.value)} />
          </div>
          <div>
            <Label>Options (2-3)</Label>
            <div className="space-y-2">
              {opt.map((o, i) => (
                <Input key={i} placeholder={`Option ${i + 1}`} value={o} onChange={(e) => setOpt(opt.map((x, xi) => (xi === i ? e.target.value : x)))} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-brand-primary/25 bg-brand-primary/[0.07] px-4 py-3">
            <p className="text-[13px] text-slate-300">
              <Scale size={13} className="mr-1.5 inline text-brand-accent" /> AI pros/cons + risk + recommendation banayega
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={createDecision} disabled={analyzing}>
              <Sparkles size={15} /> {analyzing ? "AI soch raha hai…" : "Analyze karo"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
