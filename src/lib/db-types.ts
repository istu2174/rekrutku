export const STAGES = ["baru", "disaring", "interview", "diterima", "ditolak"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  baru: "Baru",
  disaring: "Disaring",
  interview: "Interview",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

export type AiStatus = "analyzing" | "done" | "failed";

export const EMPLOYMENT_TYPES = ["Penuh waktu", "Paruh waktu", "Kontrak", "Magang"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const GENDER_REQS = ["semua", "perempuan", "laki-laki"] as const;
export type GenderReq = (typeof GENDER_REQS)[number];
export const GENDER_REQ_LABEL: Record<GenderReq, string> = {
  semua: "Semua pelamar",
  perempuan: "Khusus perempuan",
  "laki-laki": "Khusus laki-laki",
};

export type Company = {
  id: string;
  name: string;
  owner_id: string;
  is_demo: boolean;
  created_at: string;
};

export type Job = {
  id: string;
  company_id: string;
  title: string;
  slug: string;
  location: string;
  employment_type: EmploymentType;
  description: string;
  requirements: string[];
  gender_req: GenderReq;
  status: "open" | "closed";
  created_at: string;
};

export type Candidate = {
  id: string;
  job_id: string;
  company_id: string;
  seq: number;
  name: string;
  email: string;
  phone: string | null;
  cv_path: string;
  stage: Stage;
  ai_status: AiStatus;
  ai_error: string | null;
  score: number | null;
  summary: string | null;
  strengths: string[];
  gaps: string[];
  skills: string[];
  years_experience: number | null;
  notes: string;
  result_token: string | null;
  is_seed: boolean;
  created_at: string;
  updated_at: string;
};

export type QuotaResult = "ok" | "ip" | "company" | "global";
