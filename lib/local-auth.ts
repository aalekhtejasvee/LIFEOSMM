// =====================================================================
// LifeOS Demo auth — browser-only sign in (used when Supabase is not
// configured). Keeps sessions + accounts in localStorage.
// =====================================================================

import { loadData, saveData, resetAllData, uid, type LocalData } from "./localstore";
import { seedDemoData } from "./seed";

const USERS_KEY = "lifeos_users_v1";
const SESSION_KEY = "lifeos_session_v1";

interface LocalUser {
  id: string;
  email: string;
  password: string; // demo only — plain text (not for production)
  fullName: string;
  createdAt: string;
}

interface Session {
  userId: string;
  email: string;
  fullName: string;
}

function readUsers(): LocalUser[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(USERS_KEY) ?? "[]") as LocalUser[];
  } catch {
    return [];
  }
}

function writeUsers(users: LocalUser[]) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

function writeSession(s: Session | null) {
  try {
    if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function isAuthed(): boolean {
  return getSession() !== null;
}

export type AuthResult = { ok: true; session: Session } | { ok: false; error: string };

export function register(email: string, password: string, fullName: string): AuthResult {
  const e = email.trim().toLowerCase();
  if (!e || !password) return { ok: false, error: "Email aur password dono chahiye." };
  if (password.length < 6) return { ok: false, error: "Password kam se kam 6 characters ka ho." };
  const users = readUsers();
  if (users.some((u) => u.email === e)) return { ok: false, error: "Is email se account pehle se bana hua hai. Login karo." };

  const user: LocalUser = { id: uid(), email: e, password, fullName: fullName.trim() || e.split("@")[0], createdAt: new Date().toISOString() };
  writeUsers([...users, user]);

  const d = loadData();
  if (!d.profile) {
    saveData((data) => {
      data.profile = {
        id: user.id,
        fullName: user.fullName,
        email: e,
        age: null,
        occupation: null,
        primaryGoal: null,
        biggestPain: null,
        interests: [],
        blueprint: null,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
    });
  }

  const session: Session = { userId: user.id, email: e, fullName: user.fullName };
  writeSession(session);
  return { ok: true, session };
}

export function login(email: string, password: string): AuthResult {
  const e = email.trim().toLowerCase();
  const user = readUsers().find((u) => u.email === e);
  if (!user) return { ok: false, error: "Is email ka account nahi mila. Pehle signup karo." };
  if (user.password !== password) return { ok: false, error: "Password galat hai, dobara try karo." };

  const session: Session = { userId: user.id, email: e, fullName: user.fullName };
  writeSession(session);
  return { ok: true, session };
}

export function logout() {
  writeSession(null);
}

/** Pre-seeded explorer account with rich sample data. */
export function loginDemo(): AuthResult {
  const email = "demo@lifeos.app";
  resetAllData();
  const d: LocalData = seedDemoData(email);
  saveData((data) => {
    data.profile = d.profile;
    data.goals = d.goals;
    data.habits = d.habits;
    data.checkins = d.checkins;
    data.txns = d.txns;
    data.decisions = d.decisions;
    data.messages = d.messages;
  });

  const users = readUsers().filter((u) => u.email !== email);
  users.push({ id: d.profile!.id, email, password: "demo123", fullName: "Aarav Sharma", createdAt: new Date().toISOString() });
  writeUsers(users);

  const session: Session = { userId: d.profile!.id, email, fullName: "Aarav Sharma" };
  writeSession(session);
  return { ok: true, session };
}
