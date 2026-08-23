// =====================================================================
// LifeOS sample-data seeder — "Explore with sample data" demo account.
// =====================================================================

import {
  todayISO,
  uid,
  type Checkin,
  type Decision,
  type Goal,
  type Habit,
  type LocalData,
  type Txn,
} from "./localstore";

// deterministic PRNG so the demo looks the same-ish every time
function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return todayISO(d);
}

const HABIT_SEEDS: [string, string, string, string][] = [
  ["Morning walk", "20 min walk before 8am", "🏃", "#22c55e"],
  ["Read 20 pages", "Koi bhi self-growth book", "📖", "#6366f1"],
  ["No sugar", "Shakkar-free din", "🥤", "#f59e0b"],
  ["Deep work 90 min", "Phone off, single task", "🎯", "#06b6d4"],
];

const MOODS = [4, 5, 3, 4, 4, 2, 3, 4, 5, 4];
const INTENTIONS = [
  "Aaj focus sirf ek hi project pe rahega",
  "Kal ki meeting se pehle saare numbers ready kar dunga",
  "Aaj naya din, naya attempt — 10k steps",
  "Deep work block protect karunga",
  "Aaj sirf 2 important cheezein complete karunga",
  "Sharma family ke saath quality time",
  "Portfolio update karunga aaj",
  "Gym miss nahi hoga aaj",
  "Email inbox zero se pehle sleep",
  "Client proposal final aaj",
];
const WINS = [
  "90 min ka deep work block pura kiya",
  "Client call smooth chala",
  "3 hours bina phone scroll ke",
  "Gym routine complete",
  "Proposal bhej diya, aapahat nahi",
  "Sawaal ka jawab 100% confident se diya",
  "Naya skill ka pehla step liya",
  "Weekend bina guilt ke rested",
];
const CHALLENGES = [
  "Scrolled zyada phone",
  "Energy dopahar me toot gayi",
  "Ek meeting late ho gayi",
  "Bhook control nahi hua",
  "Focus wapas laana mushkil tha",
  "Zyada kaam liya, ab backlog badha",
];
const GRATITUDE = [
  "Family ka support, chai aur ek achha din",
  "Sath me kaam karne wale dost",
  "Sardi me gora kapda aur garam chai",
  "Seekhne ko milne wale naye opportunities",
  "Khud ka pehle ke 10 min meditation",
  "Achhe din ke baad ka sukoon",
];

const SPEND_CATS: [string, number, number][] = [
  ["Food", 200, 1200],
  ["Commute", 40, 250],
  ["Subscriptions", 199, 399],
  ["Shopping", 300, 2500],
  ["Health", 150, 900],
];

export function seedDemoData(email = "demo@lifeos.app"): LocalData {
  const rnd = lcg(42);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];

  // ---- habits with ~80% adherence over 45 days, one broken streak ----
  const habits: Habit[] = HABIT_SEEDS.map(([title, description, icon, color], hi) => {
    const logs: string[] = [];
    for (let d = 45; d >= 0; d--) {
      const r = rnd();
      const adherence = hi === 0 ? 0.92 : hi === 3 ? 0.7 : 0.82;
      // force a visible gap for habit 2
      const gap = hi === 1 && d >= 6 && d <= 9;
      if (!gap && r < adherence) logs.push(isoDaysAgo(d));
    }
    return {
      id: uid(),
      title,
      description,
      icon,
      color,
      frequency: "daily" as const,
      targetCount: 7,
      logs,
      isActive: true,
      createdAt: isoDaysAgo(45),
    };
  });

  // ---- checkins last 10 days ----
  const checkins: Checkin[] = MOODS.map((mood, i) => {
    const d = 9 - i;
    const energy = Math.max(1, Math.min(5, mood + (rnd() > 0.5 ? 1 : -1)));
    return {
      id: uid(),
      date: isoDaysAgo(d),
      mood,
      energy,
      intention: INTENTIONS[i],
      aiFocus: `Aaj ka theme: "${INTENTIONS[i]}" — isko 9:00-10:30 deep work block me lock karo. Baaki ka din me 2x 5 min break lo.`,
      wins: pick(WINS),
      challenges: pick(CHALLENGES),
      reflection: "Overall din thoda busy tha, lekin direction sahi rahi.",
      gratitude: pick(GRATITUDE),
      tomorrow: "Kal pehle deep work, phir meetings.",
    };
  });

  // ---- goals ----
  const goals: Goal[] = [
    {
      id: uid(),
      title: "Freelance career shift",
      description: "Current job ke saath-saath ek stable freelance stream build karna.",
      category: "career",
      targetDate: isoDaysAgo(-60),
      progress: 55,
      status: "active",
      createdAt: isoDaysAgo(40),
      milestones: [
        { title: "Portfolio site live karo", done: true, week: 1 },
        { title: "3 outreach emails roz", done: true, week: 2 },
        { title: "Pehla paid client close karo", done: true, week: 4 },
        { title: "Monthly ₹25k recurring", done: false, week: 6 },
        { title: "Second client + ₹50k/month", done: false, week: 8 },
      ],
    },
    {
      id: uid(),
      title: "10k steps roz",
      description: "Fitness base banana — roz ka 10k steps target.",
      category: "health",
      targetDate: isoDaysAgo(-30),
      progress: 40,
      status: "active",
      createdAt: isoDaysAgo(35),
      milestones: [
        { title: "Week 1: 8k steps ka base", done: true, week: 1 },
        { title: "Week 2-3: 10k average", done: true, week: 3 },
        { title: "Week 4: 2x 30 min strength", done: false, week: 4 },
      ],
    },
    {
      id: uid(),
      title: "₹1,00,000 emergency fund",
      description: "Income ke 15% rozana save karna.",
      category: "finance",
      targetDate: isoDaysAgo(-120),
      progress: 30,
      status: "active",
      createdAt: isoDaysAgo(30),
      milestones: [
        { title: "Auto-transfer setup (15%)", done: true, week: 1 },
        { title: "₹25,000 saved", done: true, week: 4 },
        { title: "₹50,000 saved", done: false, week: 8 },
        { title: "₹1,00,000 saved", done: false, week: 12 },
      ],
    },
  ];

  // ---- finance ~45 days ----
  const txns: Txn[] = [];
  for (let d = 45; d >= 1; d--) {
    const date = isoDaysAgo(d);
    const day = new Date(date + "T00:00:00").getDay();
    // weekend-ish bigger food spend
    if (rnd() < 0.62) {
      const [category, min, max] = pick(SPEND_CATS);
      txns.push({
        id: uid(),
        title: category === "Food" ? pick(["Swiggy", "Chai + samosa", "Lunch out", "Groceries"]) : pick([category, category, category + ""]),
        amount: Math.round((min + rnd() * (max - min)) / 10) * 10,
        type: "expense",
        category,
        date,
        note: null,
      });
    }
    if (day === 0) {
      // Sunday salary-ish
      txns.push({ id: uid(), title: "Salary / project payout", amount: 42000, type: "income", category: "Income", date, note: "Monthly" });
    }
    if (d % 12 === 4) {
      txns.push({ id: uid(), title: "Freelance payout", amount: Math.round(8000 + rnd() * 12000), type: "income", category: "Freelance", date, note: null });
    }
  }
  txns.sort((a, b) => (a.date < b.date ? 1 : -1));

  // ---- decisions ----
  const decisions: Decision[] = [
    {
      id: uid(),
      question: "Kya main 3 months ke liye sabbatical lekar startup join karoon?",
      context: "Salary 20% kam hai, lekin equity + learning huge hai. Family stable hai.",
      options: [
        {
          text: "Haan, sabbatical leke join karo",
          pros: ["High growth learning curve", "Equity upside", "Network expand"],
          cons: ["Cash flow 20% kam", "Job search risk baad me"],
        },
        {
          text: "Nahi, current job pe focus raho",
          pros: ["Stable income", "Freelance pipeline safe"],
          cons: ["Learning curve slow", "Equity opportunity miss"],
        },
      ],
      risk: "medium",
      recommendation:
        "6 months ka financial buffer hai aur freelance pipeline active hai — 3-month sabbatical ka risk manageable hai. Suggestion: join karo, lekin ek exit criterion set karo (e.g. 60 din me koi measurable progress nahi toh wapas job search).",
      finalChoice: "Haan, sabbatical leke join karo",
      status: "decided",
      createdAt: isoDaysAgo(12),
    },
  ];

  const profileId = "demo-user-001";

  return {
    profile: {
      id: profileId,
      fullName: "Aarav Sharma",
      email,
      age: 26,
      occupation: "Software Engineer → Freelancer",
      primaryGoal: "6 months me stable freelance income",
      biggestPain: "Scatter focus — 10 cheezein ek saath shuru",
      interests: ["career", "fitness", "finance", "mindfulness"],
      blueprint: {
        mission: "Ek focused, fit aur financially independent professional banana — ek baar me sirf ek goal pe full attention.",
        pillars: [
          {
            title: "Deep Work Engine",
            why: "Aapki productivity scatter ho rahi hai — ek fixed 90-min deep work block sab ke upar aayega.",
            actions: ["Roz 9:00-10:30 deep work (phone off)", "Sirf 1 primary task per block", "Friday: weekly review 30 min"],
          },
          {
            title: "Money Machine",
            why: "Emergency fund + freelance income = asli independence.",
            actions: ["15% auto-save har month start", "3 outreach emails roz", "Quarter me 1 pricing review"],
          },
          {
            title: "Body Base",
            why: "Energy consistency = focus consistency.",
            actions: ["10k steps roz", "2x 30 min strength", "Sugar-free 5 din/week"],
          },
          {
            title: "Mental Reset",
            why: "Burnout se pehle prevent karna.",
            actions: ["10 min meditation subah", "Sunday: 2 hr offline time", "Roz 3 gratitude lines"],
          },
        ],
        first90: [
          "Week 1-2: Deep work block establish karo + habit tracker start",
          "Week 3-4: Pehla paid freelance client close",
          "Week 5-8: ₹25k emergency fund + 10k steps consistency",
          "Week 9-12: Second client + 1 full sabbatical decision review",
        ],
        quote: "Discipline is choosing between what you want now and what you want most.",
      },
      onboardingCompleted: true,
      createdAt: isoDaysAgo(45),
    },
    goals,
    habits,
    checkins,
    txns,
    decisions,
    messages: [
      {
        role: "assistant",
        content:
          "Namaste Aarav! Main LifeOS ka AI hoon 🤖 — mood, goals, habits, money, kisi bhi cheez pe baat karo. Aaj kya chal raha hai?",
        at: new Date(Date.now() - 3600e3).toISOString(),
      },
    ],
  };
}
