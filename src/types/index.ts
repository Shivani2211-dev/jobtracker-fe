export type Status = "Applied" | "Interview" | "Offer" | "Rejected";

export type User = {
  id: number;
  email: string;
  full_name: string;
  resume_text?: string | null;
  resume_filename?: string | null;
  resume_summary?: string | null;
  resume_skills?: string | null;
};

export type Job = {
  id: number;
  company: string;
  title: string;
  status: Status;
  location?: string | null;
  url?: string | null;
  description: string;
  notes?: string | null;
  fit_score?: number | null;
  ai_feedback?: string | null;
  created_at: string;
  updated_at: string;
};

export type AIAnalysisResult = {
  fit_score: number;
  strengths: string[];
  gaps: string[];
  suggested_edits: string[];
  summary: string;
};

export type Application = {
  id: number;
  company: string;
  title: string;
  status: Status;
  job_id?: number | null;
  source?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  follow_up_date?: string | null;
  reminder_note?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type AnalyticsSummary = {
  total_jobs: number;
  total_applications: number;
  status_counts: Record<string, number>;
  average_fit_score: number;
  follow_ups_due: number;
};

export type ResumeParseResult = {
  resume_text: string;
  summary: string;
  skills: string[];
};

export const STATUS_CONFIG: Record<Status, { label: string; color: string }> = {
  Applied: { label: "Applied", color: "bg-blue-600" },
  Interview: { label: "Interview", color: "bg-amber-500" },
  Offer: { label: "Offer", color: "bg-emerald-600" },
  Rejected: { label: "Rejected", color: "bg-rose-600" },
};


export type TailoredBullet = {
  text: string;
  evidence: string;
  matched_keywords: string[];
};

export type RejectedBullet = {
  text: string;
  reason: string;
};

export type TailorResult = {
  source: "ai" | "extractive";
  bullets: TailoredBullet[];
  rejected: RejectedBullet[];
  missing_keywords: string[];
  generated: number;
  unsupported_rate: number;
};
