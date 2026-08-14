"use client";

import { useState } from "react";
import { BrainCircuit, CheckCircle2, CircleAlert, WandSparkles } from "lucide-react";
import { analyzeApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import type { AIAnalysisResult } from "@/types";

export default function AnalyzePage() {
  const user = useAuthStore((state) => state.user);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    try {
      const job_description = String(formData.get("job_description"));
      const resume_text = String(formData.get("resume_text") || user?.resume_text || "");
      setResult(await analyzeApi.instant({ job_description, resume_text }));
      const company = String(formData.get("company") || "the company");
      const title = String(formData.get("title") || "this role");
      const [letter, interview] = await Promise.all([
        analyzeApi.coverLetter({ job_description, company, title, resume_text }),
        analyzeApi.interviewQuestions({ job_description, resume_text }),
      ]);
      setCoverLetter(letter.cover_letter);
      setQuestions(interview.questions);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_430px]">
      <form action={submit} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Instant AI resume fit</h2>
            <p className="text-sm text-slate-500">Paste a job description and compare it against your resume.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="company" placeholder="Company for cover letter" />
          <input name="title" placeholder="Role title" />
        </div>
        <textarea name="job_description" rows={12} placeholder="Paste job description" required />
        <textarea name="resume_text" rows={8} placeholder="Paste resume text, or leave blank to use your saved profile resume" />
        <button className="bg-blue-700 px-4 py-2.5 font-medium text-white shadow-sm hover:bg-blue-800" disabled={loading}>
          {loading ? "Analyzing..." : "Analyze fit"}
        </button>
      </form>

      <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        {result ? (
          <div className="grid gap-5">
            <div className="rounded-lg bg-slate-950 p-5 text-white">
              <p className="text-sm text-blue-200">Resume match</p>
              <strong className="mt-1 block text-5xl font-semibold">{result.fit_score}%</strong>
              <p className="mt-3 text-sm text-slate-200">{result.summary}</p>
            </div>
            <Panel icon={CheckCircle2} title="Strengths" items={result.strengths} />
            <Panel icon={CircleAlert} title="Gaps" items={result.gaps} />
            <Panel icon={WandSparkles} title="Suggested edits" items={result.suggested_edits} />
            {coverLetter ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-3 font-semibold text-slate-950">Cover letter</h3>
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{coverLetter}</p>
              </div>
            ) : null}
            {questions.length ? <Panel icon={BrainCircuit} title="Interview questions" items={questions} /> : null}
          </div>
        ) : (
          <div className="grid min-h-[420px] place-items-center text-center">
            <div>
              <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-lg bg-blue-50 text-blue-700">
                <WandSparkles className="h-6 w-6" />
              </div>
              <p className="font-medium text-slate-950">Ready when the JD is</p>
              <p className="mt-1 text-sm text-slate-500">You will see match score, gaps, and resume edits here.</p>
            </div>
          </div>
        )}
      </aside>
    </section>
  );
}

function Panel({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-950">
        <Icon className="h-4 w-4 text-blue-700" />
        {title}
      </h3>
      <ul className="grid gap-2 text-sm text-slate-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
