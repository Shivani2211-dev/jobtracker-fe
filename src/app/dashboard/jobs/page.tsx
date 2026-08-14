"use client";

import { useEffect, useState } from "react";
import { Brain, Building2, LinkIcon, MapPin, Plus, Trash2 } from "lucide-react";
import { analyzeApi, jobsApi } from "@/lib/api";
import type { AIAnalysisResult, Job, Status } from "@/types";
import { STATUS_CONFIG } from "@/types";

const statuses: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Job | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  async function load() {
    const data = await jobsApi.list();
    setJobs(data);
    setSelected((current) => data.find((job) => job.id === current?.id) || data[0] || null);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function create(formData: FormData) {
    await jobsApi.create({
      company: String(formData.get("company")),
      title: String(formData.get("title")),
      status: String(formData.get("status")) as Status,
      location: String(formData.get("location") || ""),
      url: String(formData.get("url") || ""),
      description: String(formData.get("description")),
      notes: String(formData.get("notes") || ""),
    });
    await load();
  }

  async function updateStatus(job: Job, status: Status) {
    const updated = await jobsApi.update(job.id, { status });
    setJobs((items) => items.map((item) => (item.id === job.id ? updated : item)));
    setSelected(updated);
  }

  async function runAnalysis(job: Job) {
    setLoadingAnalysis(true);
    try {
      const result = await analyzeApi.job(job.id);
      setAnalysis(result);
      await load();
    } finally {
      setLoadingAnalysis(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Left Sidebar */}
      <div className="grid content-start gap-5">
        {/* Add Job Form */}
        <form action={create} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Add New Job</h2>
              <p className="mt-1 text-xs text-gray-600">Capture the role details</p>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-600">Company</label>
                <input name="company" placeholder="Company name" required />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-600">Job Title</label>
                <input name="title" placeholder="e.g. Senior Engineer" required />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-600">Status</label>
                <select name="status" defaultValue="Applied">
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-gray-600">Location</label>
                <input name="location" placeholder="e.g. San Francisco, CA" />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-600">Job URL</label>
              <input name="url" placeholder="https://..." type="url" />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-600">Job Description</label>
              <textarea name="description" placeholder="Paste the full job description..." required rows={6} />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-600">Notes</label>
              <textarea name="notes" placeholder="Add any relevant notes..." rows={3} />
            </div>
            <button className="rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2.5 font-semibold text-white shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 hover:from-blue-700 hover:to-blue-800">
              Save Job
            </button>
          </div>
        </form>

        {/* Jobs List */}
        <div className="grid gap-3">
          {jobs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 py-8 text-center">
              <Building2 className="mx-auto mb-3 h-8 w-8 text-gray-400" />
              <p className="text-sm font-medium text-gray-600">No jobs added yet</p>
            </div>
          ) : (
            jobs.map((job) => (
              <button
                key={job.id}
                onClick={() => {
                  setSelected(job);
                  setAnalysis(null);
                }}
                className={`rounded-lg border-2 p-4 text-left transition-all ${
                  selected?.id === job.id
                    ? "border-blue-500 bg-blue-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-gray-900">{job.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                      <Building2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{job.company}</span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${
                      job.status === "Applied"
                        ? "bg-blue-500"
                        : job.status === "Interview"
                          ? "bg-green-500"
                          : job.status === "Offer"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                {job.fit_score ? (
                  <p className="mt-3 inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    AI fit: {job.fit_score}%
                  </p>
                ) : null}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        {selected ? (
          <div className="grid gap-6">
            {/* Header */}
            <div className="border-b border-gray-200 pb-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-bold text-gray-900">{selected.title}</h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="h-4 w-4" />
                      {selected.company}
                    </span>
                    {selected.location ? (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        {selected.location}
                      </span>
                    ) : null}
                    {selected.url ? (
                      <a
                        className="flex items-center gap-1.5 text-blue-600 hover:underline"
                        href={selected.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <LinkIcon className="h-4 w-4" />
                        View posting
                      </a>
                    ) : null}
                  </div>
                </div>
                <button
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 font-semibold text-white shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 disabled:opacity-70"
                  disabled={loadingAnalysis}
                  onClick={() => runAnalysis(selected)}
                >
                  <Brain className="h-4 w-4" />
                  {loadingAnalysis ? "Analyzing..." : "AI Score"}
                </button>
              </div>
            </div>

            {/* Status */}
            <div className="grid gap-2">
              <label className="text-sm font-semibold text-gray-700">Pipeline Status</label>
              <select
                value={selected.status}
                onChange={(event) => updateStatus(selected, event.target.value as Status)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-900"
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* Saved Analysis */}
            {selected.fit_score ? (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-blue-700">SAVED AI FIT SCORE</p>
                    <strong className="mt-1 block text-2xl text-blue-900">{selected.fit_score}%</strong>
                  </div>
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-200 to-blue-300">
                    <span className="text-sm font-bold text-blue-900">{selected.fit_score}%</span>
                  </div>
                </div>
                {selected.ai_feedback ? (
                  <p className="mt-3 text-sm text-blue-800">{selected.ai_feedback}</p>
                ) : null}
              </div>
            ) : null}

            {/* Live Analysis */}
            {analysis ? (
              <div className="grid gap-4 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-5">
                <div>
                  <p className="text-xs font-semibold text-blue-700">NEW AI ANALYSIS</p>
                  <strong className="mt-1 block text-4xl font-bold text-blue-900">{analysis.fit_score}%</strong>
                  <p className="mt-2 text-sm text-blue-800">{analysis.summary}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <List title="✓ Strengths" items={analysis.strengths} />
                  <List title="⚠ Gaps" items={analysis.gaps} />
                  <List title="✏ Edit Resume" items={analysis.suggested_edits} />
                </div>
              </div>
            ) : null}

            {/* Description */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
              <h3 className="mb-3 font-semibold text-gray-900">Job Description</h3>
              <div className="max-h-64 overflow-auto whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                {selected.description}
              </div>
            </div>

            {/* Delete Button */}
            <button
              className="flex w-fit items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100"
              onClick={async () => {
                await jobsApi.remove(selected.id);
                setAnalysis(null);
                await load();
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete Job
            </button>
          </div>
        ) : (
          <div className="flex min-h-96 flex-col items-center justify-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <Building2 className="h-8 w-8 text-gray-400" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900">No job selected</p>
              <p className="mt-1 text-sm text-gray-600">Add or select a job to view details</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
  
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg bg-white p-4">
      <h4 className="mb-3 font-semibold text-gray-900">{title}</h4>
      <ul className="grid gap-2 text-sm text-gray-700">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-1 shrink-0 text-blue-600">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
