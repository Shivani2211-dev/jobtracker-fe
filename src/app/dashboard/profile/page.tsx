"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle,
  CloudUpload,
  FileText,
  Save,
} from "lucide-react";
import { resumeApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import clsx from "clsx";

// ─── constants ───────────────────────────────────────────────────────────────
const GOOD_LENGTH  = 1500;
const MAX_DISPLAY  = 5000;

type Tab = "paste" | "upload";

// ─── live meter ──────────────────────────────────────────────────────────────
function ResumeMeter({ length }: { length: number }) {
  const pct = Math.min((length / MAX_DISPLAY) * 100, 100);

  const [color, hint] =
    length < 500
      ? ["bg-red-400",    "Add more detail — short resumes score poorly."]
      : length < GOOD_LENGTH
      ? ["bg-amber-400",  "Good start. Add projects and experience for better scores."]
      : ["bg-emerald-500","Resume looks solid. Save to use it for scoring."];

  const hintColor =
    length < 500
      ? "text-red-500"
      : length < GOOD_LENGTH
      ? "text-amber-600"
      : "text-emerald-600";

  return (
    <div className="mt-2.5">
      <div className="flex items-center gap-3">
        <div
          className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
          role="meter"
          aria-valuenow={length}
          aria-valuemin={0}
          aria-valuemax={MAX_DISPLAY}
          aria-label="Resume length"
        >
          <div
            className={clsx("h-full rounded-full transition-all duration-300", color)}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-xs text-slate-400">
          {length.toLocaleString()} chars
        </span>
      </div>
      {length > 0 && (
        <p className={clsx("mt-1.5 text-xs", hintColor)}>{hint}</p>
      )}
    </div>
  );
}

// ─── status pill ─────────────────────────────────────────────────────────────
function StatusPill({ saved, length }: { saved: boolean; length: number }) {
  if (saved && length > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
        <CheckCircle className="h-3.5 w-3.5" />
        {length.toLocaleString()} chars saved
      </span>
    );
  }
  if (length > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
        Unsaved changes
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-400">
      No resume saved
    </span>
  );
}

// ─── skills display ──────────────────────────────────────────────────────────
function SkillsDisplay({ skills, summary }: { skills?: string; summary?: string }) {
  if (!skills && !summary) {
    return (
      <p className="mt-4 text-sm text-slate-400">
        Skills and a summary will appear here once your resume is saved.
      </p>
    );
  }
  const chips = skills?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  return (
    <div className="mt-4 space-y-3">
      {summary && (
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {summary}
        </p>
      )}
      {chips.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-slate-400">
            Detected skills
          </p>
          <div className="flex flex-wrap gap-2">
            {chips.map((s) => (
              <span
                key={s}
                className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── drag-drop zone ───────────────────────────────────────────────────────────
function DropZone({ onFileRead }: { onFileRead: (text: string, name: string) => void }) {
  const [over, setOver] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);

  const readFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onFileRead(text, file.name);
      setLoaded(file.name);
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <label
        className={clsx(
          "relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center transition-colors",
          over
            ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-950/30"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
        )}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          readFile(e.dataTransfer.files[0]);
        }}
      >
        <CloudUpload
          className={clsx(
            "h-8 w-8 transition-colors",
            over ? "text-indigo-500" : "text-slate-300"
          )}
        />
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Drop your resume here
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Accepts .txt or .md · max 500 KB
          </p>
        </div>
        <input
          type="file"
          accept=".txt,.md"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => readFile(e.target.files![0])}
          aria-label="Upload resume file"
        />
      </label>

      {loaded && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600">
          <CheckCircle className="h-3.5 w-3.5" />
          {loaded} loaded — switch to "Paste text" to review and save.
        </p>
      )}
    </div>
  );
}

// ─── page ────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { user, setUser } = useAuthStore();

  const [tab, setTab]           = useState<Tab>("paste");
  const [text, setText]         = useState(user?.resume_text ?? "");
  const [saving, setSaving]     = useState(false);
  const [savedOnce, setSavedOnce] = useState(!!user?.resume_text);
  const [isDirty, setIsDirty]   = useState(false);
  const [flashSaved, setFlash]  = useState(false);

  // keep textarea in sync if user changes from another tab
  useEffect(() => {
    setText(user?.resume_text ?? "");
    setSavedOnce(!!user?.resume_text);
  }, [user?.resume_text]);

  const handleChange = (val: string) => {
    setText(val);
    setIsDirty(true);
    setFlash(false);
  };

  const handleFileRead = (content: string, _name: string) => {
    setText(content);
    setIsDirty(true);
    setTab("paste");
  };

  const handleSave = async () => {
    if (!text.trim() || text.length < 50) return;
    setSaving(true);
    try {
      const updated = await resumeApi.update(text);
      setUser(updated);
      setSavedOnce(true);
      setIsDirty(false);
      setFlash(true);
      setTimeout(() => setFlash(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const pillSaved = savedOnce && !isDirty;

  return (
    <section className="max-w-2xl p-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">

        {/* ── header ── */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Resume profile
              </h2>
              <p className="text-xs text-slate-400">
                Powers fit scoring and analysis on every saved job.
              </p>
            </div>
          </div>
          <StatusPill saved={pillSaved} length={text.length} />
        </div>

        {/* ── tabs ── */}
        <div className="flex border-b border-slate-100 dark:border-slate-700" role="tablist">
          {(["paste", "upload"] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              aria-controls={`panel-${t}`}
              onClick={() => setTab(t)}
              className={clsx(
                "flex-1 border-b-2 py-2.5 text-xs font-medium transition-colors",
                tab === t
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              )}
            >
              {t === "paste" ? "Paste text" : "Upload file"}
            </button>
          ))}
        </div>

        {/* ── paste panel ── */}
        <div
          id="panel-paste"
          role="tabpanel"
          hidden={tab !== "paste"}
          className="p-5"
        >
          <textarea
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            rows={16}
            placeholder="Paste your full resume here — work experience, skills, education, and projects. More detail = better AI scores."
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-400 focus:outline-none focus:ring-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-600"
          />

          <ResumeMeter length={text.length} />

          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !isDirty || text.length < 50}
              className={clsx(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all",
                saving || !isDirty || text.length < 50
                  ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                  : "bg-slate-900 text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              )}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving…" : "Save resume"}
            </button>

            {flashSaved && (
              <span className="flex animate-fade-in items-center gap-1.5 text-xs font-medium text-emerald-600">
                <CheckCircle className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
          </div>
        </div>

        {/* ── upload panel ── */}
        <div
          id="panel-upload"
          role="tabpanel"
          hidden={tab !== "upload"}
          className="p-5"
        >
          <DropZone onFileRead={handleFileRead} />
          <SkillsDisplay
            skills={user?.resume_skills}
            summary={user?.resume_summary}
          />
        </div>
      </div>
    </section>
  );
}