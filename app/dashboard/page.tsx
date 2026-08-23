import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = { title: "Dashboard — LifeOS" };

// In real (Supabase) mode the middleware guards this route.
// In demo mode DashboardShell performs the browser-session gate.
export default function DashboardPage() {
  return <DashboardShell />;
}
