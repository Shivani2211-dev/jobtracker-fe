import axios from "axios";
import type { AIAnalysisResult, AnalyticsSummary, Application, Job, ResumeParseResult, TailorResult, User } from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// An expired or invalid token: drop it and send the user back to sign in,
// rather than leaving every dashboard request failing quietly. The auth pages
// are exempt so a wrong password still shows its own error message.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error?.response?.status === 401 &&
      !window.location.pathname.startsWith("/auth")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/auth/login");
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  register: async (data: { email: string; full_name: string; password: string }) =>
    (await api.post<{ access_token: string; user: User }>("/auth/register", data)).data,
  login: async (data: { email: string; password: string }) =>
    (await api.post<{ access_token: string; user: User }>("/auth/login", data)).data,
  updateResume: async (resume_text: string) => (await api.put<User>("/auth/resume", { resume_text })).data,
};

export const jobsApi = {
  list: async () => (await api.get<Job[]>("/jobs")).data,
  create: async (data: Partial<Job>) => (await api.post<Job>("/jobs", data)).data,
  update: async (id: number, data: Partial<Job>) => (await api.patch<Job>(`/jobs/${id}`, data)).data,
  remove: async (id: number) => (await api.delete(`/jobs/${id}`)).data,
};

export const analyzeApi = {
  instant: async (data: { job_description: string; resume_text?: string }) =>
    (await api.post<AIAnalysisResult>("/analyze", data)).data,
  job: async (id: number) => (await api.post<AIAnalysisResult>(`/analyze/job/${id}`)).data,
  coverLetter: async (data: { job_description: string; company: string; title: string; resume_text?: string }) =>
    (await api.post<{ cover_letter: string }>("/analyze/cover-letter", data)).data,
  interviewQuestions: async (data: { job_description: string; resume_text?: string }) =>
    (await api.post<{ questions: string[] }>("/analyze/interview-questions", data)).data,
  tailor: async (data: { job_description: string; resume_text?: string }) =>
    (await api.post<TailorResult>("/analyze/tailor", data)).data,
};

export const applicationsApi = {
  list: async () => (await api.get<Application[]>("/applications")).data,
  create: async (data: Partial<Application>) => (await api.post<Application>("/applications", data)).data,
  update: async (id: number, data: Partial<Application>) => (await api.patch<Application>(`/applications/${id}`, data)).data,
  remove: async (id: number) => (await api.delete(`/applications/${id}`)).data,
  analytics: async () => (await api.get<AnalyticsSummary>("/applications/analytics/summary")).data,
};

export const resumeApi = {
  update: async (resume_text: string, resume_filename?: string) =>
    (await api.put<User>("/resume", { resume_text, resume_filename })).data,
  upload: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return (await api.post<User>("/resume/upload", form)).data;
  },
  parse: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return (await api.post<ResumeParseResult>("/resume/parse", form)).data;
  },
};
