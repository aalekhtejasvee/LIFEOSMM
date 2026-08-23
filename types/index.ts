// ===== LifeOS shared types (mirror of Supabase schema) =====

export interface Profile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  age: number | null;
  occupation: string | null;
  primary_goal: string | null;
  biggest_pain: string | null;
  life_blueprint: Record<string, unknown> | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type GoalCategory =
  | "career"
  | "finance"
  | "health"
  | "relationship"
  | "learning";

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: GoalCategory | null;
  target_date: string | null;
  progress: number;
  status: "active" | "completed" | "paused";
  ai_breakdown: Record<string, unknown> | null;
  milestones: Milestone[] | null;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  title: string;
  done: boolean;
  week?: number;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  frequency: "daily" | "weekly";
  target_count: number;
  streak: number;
  longest_streak: number;
  category: string | null;
  color: string;
  icon: string;
  is_active: boolean;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  completed_at: string;
  note: string | null;
  created_at: string;
}

export interface DailyCheckin {
  id: string;
  user_id: string;
  date: string;
  mood: number | null;
  mood_label: string | null;
  energy_level: number | null;
  morning_intention: string | null;
  ai_daily_focus: string | null;
  wins: string[] | null;
  challenges: string[] | null;
  night_reflection: string | null;
  gratitude: string[] | null;
  tomorrow_commitment: string | null;
  created_at: string;
}

export interface Finance {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string | null;
  date: string;
  note: string | null;
  created_at: string;
}

export interface Decision {
  id: string;
  user_id: string;
  question: string;
  context: string | null;
  options: string[] | null;
  ai_analysis: Record<string, unknown> | null;
  ai_recommendation: string | null;
  user_final_decision: string | null;
  outcome: string | null;
  status: "pending" | "decided" | "reviewed";
  created_at: string;
}

export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface Pattern {
  id: string;
  user_id: string;
  pattern_type: "habit" | "mood" | "finance" | "productivity";
  title: string;
  description: string | null;
  insight: string | null;
  severity: "positive" | "warning" | "critical";
  data_points: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
}
