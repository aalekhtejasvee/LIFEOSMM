// =====================================================================
// LifeOS local AI — works fully offline (no GEMINI_API_KEY needed).
// Produces Hinglish, structured, useful responses. When a Gemini key
// IS configured, /api/ai/chat uses the real model instead.
// =====================================================================

import type { Blueprint, GoalCategory, Milestone } from "../localstore";
import { daysBetween, todayISO } from "../dates";

const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(arr: T[]): T => arr[rand(arr.length)];

// ------------------------------------------------------------ onboarding
export function mockBlueprint(input: {
  fullName: string;
  primaryGoal: string;
  biggestPain: string;
  interests: string[];
}): Blueprint {
  const name = (input.fullName || "friend").split(" ")[0];
  const goal = input.primaryGoal || "apna best version";
  const pain = input.biggestPain || "consistency nahi mil paana";

  const pillarBank: Record<string, Blueprint["pillars"][number]> = {
    career: {
      title: "Skill → Income Flywheel",
      why: `Aapka target "${goal}" hai. Iske liye ek clear weekly output habit banana zaroori hai — skill practice + 1 visible deliverable har week.`,
      actions: ["Roz 1 hr focused practice (phone off)", "Har Friday: 1 deliverable complete", "2x/week networking — 5 min sirf"],
    },
    finance: {
      title: "Money Clarity",
      why: "Pehle paisa dekhna hai, phir badhana. Weekly money review se 80% leakage pata chalta hai.",
      actions: ["Sabhi kharch LifeOS me log karo", "15% auto-save setup", "Sunday: 15-min money review"],
    },
    health: {
      title: "Body Base",
      why: `Energy hi asli capital hai. ${pain} ko todne ke liye body consistency pehle stable hogi.`,
      actions: ["10k steps roz", "7.5 hr sleep ka non-negotiable", "3x strength + 2x walk/week"],
    },
    relationship: {
      title: "Connection Engine",
      why: "Relationships improve hoti hain jab time intentional hota hai — random nahi.",
      actions: ["1 deep conversation/day (20 min)", "Weekend: 1 planned family/friend slot", "Phone-free dinner 3x/week"],
    },
    learning: {
      title: "Learning Loop",
      why: `"${goal}" ke liye input se zyada output practice karna hai — 1 hr read + 30 min apply roz.`,
      actions: ["Roz 20 pages / 30 min course", "Sip: 1 concept apne aap me samjhao", "Monthly: 1 project banao"],
    },
    mindfulness: {
      title: "Mental Reset",
      why: `Aapne bataya ${pain} hota hai — 10 min daily reset iska pehla step hai.`,
      actions: ["Subah 10 min breath/meditation", "Raat 3 gratitude lines", "Weekly: 2 hr full offline"],
    },
  };

  const interests = input.interests.length ? input.interests : ["health", "mindfulness"];
  const pillars = interests.slice(0, 4).map((i) => pillarBank[i] ?? pillarBank.mindfulness);
  while (pillars.length < 3) pillars.push(pillarBank.mindfulness);

  return {
    mission: `${name} ka mission: "${goal}" — ek focused routine se, ${pain} ko consistency mein badalke.`,
    pillars,
    first90: [
      "Week 1-2: 2 core habits lock karo (deep work + body base)",
      "Week 3-4: Pehla visible result banao aur track karo",
      "Week 5-8: Routine stable — 5 din/week consistency",
      "Week 9-12: Level up — goals reframe + naya challenge",
    ],
    quote: pick([
      "Discipline is choosing between what you want now and what you want most.",
      "Motivation gets you going. Habit keeps you growing.",
      "You do not rise to the level of your goals. You fall to the level of your systems.",
    ]),
  };
}

// ---------------------------------------------------------------- goals
export function mockGoalBreakdown(goal: {
  title: string;
  description: string | null;
  category: GoalCategory;
  targetDate: string | null;
}): Milestone[] {
  const weeks = goal.targetDate
    ? Math.max(2, Math.min(12, Math.ceil(daysBetween(todayISO(), goal.targetDate) / 7)))
    : 6;
  const n = Math.min(6, Math.max(3, Math.round(weeks / 2)));

  const templates: Record<GoalCategory, string[]> = {
    career: [
      "Foundation: skills + tools ready",
      "1st visible deliverable",
      "Feedback loop + iterate",
      "Momentum: 3x repeatable output",
      "Scale: process systemize karo",
      "Milestone review + next level plan",
    ],
    finance: [
      "Current money audit (income/expense clear)",
      "1 income source start ya expense leak fix",
      "Auto-save / auto-invest setup",
      "Mid-point check: 50% target",
      "Optimize: 1 big improvement",
      "Final push + review",
    ],
    health: [
      "Base habit lock (roz, 21 din)",
      "Intensity +20%",
      "Measurement: 1st baseline vs check",
      "Habit stacking — 2 habits ek saath",
      "Challenge week (PR ya new record)",
      "Sustain plan + review",
    ],
    relationship: [
      "Current state honest audit",
      "1 communication fix implement",
      "Placed time: intentional slots",
      "Mid-point: 1 shared experience",
      "Conflict handling practice",
      "Review + long-term plan",
    ],
    learning: [
      "Resource shortlist + daily slot fix",
      "First output: 1 project/note",
      "Teach 1 concept (Sip)",
      "Mid-project: 2nd deliverable",
      "Combine: 1 integrated project",
      "Final project + portfolio add",
    ],
  };

  const t = templates[goal.category];
  const used = n <= t.length ? [...t].slice(0, n) : t;
  return used.map((title, i) => ({
    title: `${goal.title}: ${title}`,
    done: false,
    week: Math.max(1, Math.round(((i + 1) / n) * weeks)),
  }));
}

// -------------------------------------------------------------- daily focus
export function mockDailyFocus(input: {
  mood: number | null;
  energy: number | null;
  intention: string | null;
  topGoal: string | null;
  pendingHabits: string[];
}): { focus: string; actions: string[] } {
  const { mood, energy, intention, topGoal, pendingHabits } = input;
  const low = (mood ?? 3) <= 2 || (energy ?? 3) <= 2;
  const high = (mood ?? 3) >= 4 && (energy ?? 3) >= 4;

  const focus =
    intention && (low || high)
      ? `Aaj ka anchor: "${intention}". ${low ? "Energy low hai — isliye sirf 1 cheez deep, baaki light. " : "Energy acchi hai — aaj ka best day, isko use karo. "}`
      : topGoal
        ? `"${topGoal}" pe aaj ka ek concrete step lete hai — 25 min sirf, timer lagao.`
        : "Aaj ka focus: 1 cheez choose karo aur uspe 25 min do. Baaki sab baad me.";

  const actions: string[] = [];
  if (low) actions.push("10 min walk ya stretch — mood reset ke liye");
  if (pendingHabits.length) actions.push(`Habits pending: ${pendingHabits.slice(0, 3).join(", ")} — 10 min slot banao`);
  actions.push("25-min focus block: phone another room");
  if (high) actions.push("Best energy = best kaam: sabse important task abhi lo");
  actions.push("Raat 30 sec: kya aaj seekha? 1 line likho");
  return { focus, actions: actions.slice(0, 3) };
}

// -------------------------------------------------------------- decisions
export function mockDecision(input: {
  question: string;
  context: string | null;
  options: string[];
}): {
  options: { text: string; pros: string[]; cons: string[] }[];
  risk: "low" | "medium" | "high";
  recommendation: string;
} {
  const prosBank = ["Long-term value zyada", "Nayi skill/learning aati hai", "Confidence + control badhta hai", "Time pe return milta hai"];
  const consBank = ["Short-term discomfort", "Pehle 2-3 weeks mushkil", "Risk of over-commitment", "Immediate cost zyada"];

  const options = input.options.slice(0, 3).map((text, i) => ({
    text,
    pros: [pick(prosBank), prosBank[(i + 1) % prosBank.length]].filter((v, ix, a) => a.indexOf(v) === ix),
    cons: [consBank[(i * 2) % consBank.length], consBank[(i * 2 + 1) % consBank.length]].filter((v, ix, a) => a.indexOf(v) === ix),
  }));

  const riskyWords = ["quit", "sabbatical", "startup", "invest", "khatra", "bade", "all-in", "borrow"];
  const risky = riskyWords.some((w) => (input.question + " " + (input.context ?? "")).toLowerCase().includes(w));
  const risk: "low" | "medium" | "high" = input.options.length > 2 || risky ? (risky ? "high" : "medium") : "low";

  const rec =
    options.length >= 2
      ? `Meri view: "${options[0].text}" ko pehle try karo — lekin 2-week trial ke saath, full commitment se pehle. Isme downside limited hai aur learning fast milti hai. Agar 2 hafta me 1 clear signal nahi mila, toh "${options[1].text}" pe move karo. Decision ko "permanent" mat banao — "reversible" banao.`
      : options.length === 1
        ? `Sirf ek option diya hai: "${options[0].text}". Isko 1-week trial me test karo — kya daily cost sustainable hai? Haan toh commit karo, nahi toh option badlo.`
        : "Options clear nahi — pehle 2 concrete options likho, phir decision lo.";

  return { options, risk, recommendation: rec };
}

// ---------------------------------------------------------------- chat
const MOOD_LOW = ["thak", "stress", "tension", "bura", "depress", "sad", "demotivat", "exhaust", "burnout", "udass", "pareshan", "anxiety", "anxious"];
const MONEY = ["paisa", "money", "budget", "expense", "kharch", "income", "salary", "save", "pais", "rupee", "₹"];
const GOAL = ["goal", "target", "plan", "focus", "productivity", "karne", "karna", "achieve"];

export function mockChat(input: {
  messages: { role: string; content: string }[];
  message: string;
  profileName: string | null;
}): string {
  const m = input.message.toLowerCase();
  const name = input.profileName?.split(" ")[0] ?? "buddy";

  if (MOOD_LOW.some((w) => m.includes(w)))
    return `${name}, yeh sun ke thoda heavy laga. Sabse pehli cheez: aaj ka standard "normal day" nahi, "survive day" hai — isme koi problem nahi.\n\n3 quick steps:\n1. Abhi 5 min bahar walk ya fresh water — reset.\n2. Aaj ka 1 sabse chota kaam chuno, sirf woh karo.\n3. Raat me 3 cheezein likho jo aaj theek the (chhoti bhi chalegi).\n\nAur agar 3-4 din se yahi feel hai, toh kisi close person ya counselor se baat karna weakness nahi, smart move hai. Main yahan hoon — batao, aur kya chal raha hai?`;

  if (MONEY.some((w) => m.includes(w)))
    return `Paise ka sawaal? Main LifeOS me aapka full money data dekh sakta hoon (Finance tab). Quick framework:\n\n1. **Dekho** — is month ka total kharch aur top 3 categories.\n2. **Roko** — 1 sabse zyada wala leak identify karo (subscriptions? food? impulse?).\n3. **Auto** — har month day-1 pe 15% auto-save, baaki me jeena.\n\nFinance tab me jaake "Add entry" se 3 din ka kharch log karo — pattern khud dikhega. Kya specific cheez hai jo pareshan kar rahi hai?`;

  if (m.includes("habit") || m.includes("streak") || m.includes("routine"))
    return `Habits ke liye 3 golden rules:\n\n1. **Chhota shuru** — "20 pages" nahi, "1 page". Easy habit kabhi break nahi hoti.\n2. **Anchor** — "coffee ke baad", "brush ke baad" — existing routine se jodo.\n3. **2-day rule** — 2 din skip karna allowed, 3 din nahi.\n\nStreak tootne ke baad guilt mat lo — sirf agli log karo. Streak number nahi, direction matter karta hai. 💪\n\nKonsi habit pe kaam kar rahe ho?`;

  if (GOAL.some((w) => m.includes(w)))
    return `Focus ke liye "1-3-5 rule" try karo:\n\n- **1** badi cheez aaj (jo goal push kare)\n- **3** medium (maintain)\n- **5** chhoti (admin)\n\nAur har subah ek hi line: "Aaj ka #1 kaam ___ hai". Baaki din usi ke around arrange hota hai.\n\nGoals tab me dekho — kaunsa goal pehle 10% me hai? Wahi aaj ka focus hai. 🔥`;

  if (m.includes("decision") || m.includes("dilemma") || m.includes("confuse") || m.includes("confusion"))
    return `Decision paralysis common hai — iska matlab hai matter important hai, galat nahi. 🧠\n\nTry karo: Decisions tab me jaake apna sawaal likho, 2-3 options do. Main pros/cons + risk level + concrete recommendation bana dunga — "2-week reversible trial" ka approach.\n\nYa yahi batana — main short version de deta hoon.`;

  if (m.includes("hello") || m.includes("hi") || m.includes("hey") || m.includes("namaste") || m.includes("hii") || m === "h")
    return `Hey ${name}! 👋 Kya chal raha hai aaj?\n\n- Mood kaisa hai? (1-5)\n- Koi goal pe stuck?\n- Ya bas baat karni hai?\n\nBolo — main LifeOS ka AI hoon, yahi kaam hai mera.`;

  const generic = [
    `Theek hai, samjha. ${name}, isko aur thoda detail me batao — context milta hi suggestion behtar hoga. Kya hum Goals ya Habits pe ek concrete step nikaalein?`,
    `Interesting point hai. Meri soch: isme do cheezein hain — ek aapka current state, doosra desired state. Inme gap kya hai, woh pehle define karo.\n\nChaho toh isko ek Goal bana do (Goals tab → New goal), main breakdown de dunga. Ya Decisions tab me decision analysis le lo.`,
    `Noted! Yeh type ke sawaalon me main hamesha "smallest next step" suggest karta hoon — ek aisa step jo 15 min me complete ho jaye. Motivation action ke baad aati hai, pehle nahi.\n\nAaj ke liye koi 15-min step propose karo, main usse plan me fit kar deta hoon.`,
  ];
  return generic[rand(generic.length)];
}
