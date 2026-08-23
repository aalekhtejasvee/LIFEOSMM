import { loginDemo } from "@/lib/local-auth";

/**
 * Load the pre-seeded demo account. Works from any page (Settings,
 * login page, onboarding skip) — creates session + rich sample data.
 */
export function loadDemoIfPossible(): void {
  const res = loginDemo();
  if (!res.ok) throw new Error(res.error);
}
