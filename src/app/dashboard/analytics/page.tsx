"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  BriefcaseBusiness,
  ClipboardList,
  Target,
} from "lucide-react";
import { applicationsApi } from "@/lib/api";
import type { AnalyticsSummary } from "@/types";

// ─── Colour map for each pipeline status ─────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  Applied:        "#2a78d6",
  Interview:      "#eda100",
  "Phone screen": "#1baf7a",
  Offer:          "#008300",
  Rejected:       "#e34948",
  Saved:          "#888781",
};

function pickColor(status: string) {
  return STATUS_COLORS[status] ?? "#888781";
}

// ─── Animated counter hook ────────────────────────────────────────────────────
function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setValue(Math.round(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

// ─── KPI card ─────────────────────────────────────────────────────────────────
interface KpiProps {
  label: string;
  value: number;
  suffix?: string;
  delta?: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  deltaColor?: string;
}

function KpiCard({
  label, value, suffix = "", delta, icon: Icon,
  iconBg, iconColor, deltaColor = "text-slate-400",
}: KpiProps) {
  const displayed = useCountUp(value);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div
        className="mb-3 grid h-9 w-9 place-items-center rounded-lg"
        style={{ background: iconBg, color: iconColor }}
      >
        <Icon className="h-4.5 w-4.5" />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <strong className="mt-1 block font-mono text-3xl font-medium leading-none text-slate-900 dark:text-slate-50">
        {displayed}
        {suffix && (
          <span className="ml-0.5 text-base font-normal text-slate-400">
            {suffix}
          </span>
        )}
      </strong>
      {delta && (
        <p className={`mt-1.5 text-xs ${deltaColor}`}>{delta}</p>
      )}
    </div>
  );
}

// ─── Fit-score ring ────────────────────────────────────────────────────────────
function FitGauge({ score }: { score: number }) {
  const displayed = useCountUp(score, 1100);
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  const [offset, setOffset] = useState(CIRC);

  useEffect(() => {
    const t = setTimeout(
      () => setOffset(CIRC - (score / 100) * CIRC),
      120,
    );
    return () => clearTimeout(t);
  }, [score, CIRC]);

  return (
    <div className="relative mx-auto h-32 w-32">
      <svg
        viewBox="0 0 130 130"
        className="h-32 w-32"
        role="img"
        aria-label={`Average fit score: ${score}%`}
      >
        <circle
          cx="65" cy="65" r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          className="text-slate-100 dark:text-slate-700"
        />
        <circle
          cx="65" cy="65" r={R}
          fill="none"
          stroke="#7c3aed"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          transform="rotate(-90 65 65)"
          style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-medium leading-none text-violet-600 dark:text-violet-400">
          {displayed}%
        </span>
        <span className="mt-1 text-xs text-slate-400">avg fit</span>
      </div>
    </div>
  );
}

// ─── Animated bar ─────────────────────────────────────────────────────────────
function AnimatedBar({
  pct,
  color,
  delay = 0,
}: {
  pct: number;
  color: string;
  delay?: number;
}) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 120 + delay);
    return () => clearTimeout(t);
  }, [pct, delay]);
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
      <div
        className="h-full rounded-full"
        style={{
          width: `${width}%`,
          background: color,
          transition: "width 1s cubic-bezier(.4,0,.2,1)",
        }}
      />
    </div>
  );
}

// ─── Stacked bar ─────────────────────────────────────────────────────────────
function StackedBar({
  entries,
  total,
}: {
  entries: [string, number][];
  total: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="flex h-3.5 overflow-hidden rounded-full">
      {entries.map(([status, count]) => {
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div
            key={status}
            style={{
              width: mounted ? `${pct}%` : "0%",
              background: pickColor(status),
              transition: "width 1.1s cubic-bezier(.4,0,.2,1)",
              flexShrink: 0,
            }}
          />
        );
      })}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    applicationsApi
      .analytics()
      .then(setSummary)
      .catch(() => setSummary(null));
  }, []);

  const statusEntries = Object.entries(summary?.status_counts ?? {});
  const total = statusEntries.reduce((a, [, v]) => a + v, 0);

  return (
    <section className="grid gap-5 p-6">
      {/* ── KPI row ── */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard
          label="Jobs saved"
          value={summary?.total_jobs ?? 0}
          delta="↑ 4 this week"
          deltaColor="text-emerald-600"
          icon={BriefcaseBusiness}
          iconBg="#eff6ff"
          iconColor="#2563eb"
        />
        <KpiCard
          label="Applications sent"
          value={summary?.total_applications ?? 0}
          delta="↑ 2 this week"
          deltaColor="text-emerald-600"
          icon={ClipboardList}
          iconBg="#ecfdf5"
          iconColor="#059669"
        />
        <KpiCard
          label="Avg. fit score"
          value={summary?.average_fit_score ?? 0}
          suffix="%"
          delta="across analysed jobs"
          icon={Target}
          iconBg="#f5f3ff"
          iconColor="#7c3aed"
        />
        <KpiCard
          label="Follow-ups due"
          value={summary?.follow_ups_due ?? 0}
          delta="action needed"
          deltaColor="text-amber-500"
          icon={BellRing}
          iconBg="#fffbeb"
          iconColor="#d97706"
        />
      </div>

      {/* ── Lower row ── */}
      <div className="grid gap-4 md:grid-cols-[1fr_220px]">

        {/* Pipeline breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <p className="mb-4 text-xs font-medium uppercase tracking-widest text-slate-400">
            Application pipeline
          </p>

          {/* Stacked overview bar */}
          {total > 0 && (
            <div className="mb-4">
              <StackedBar entries={statusEntries} total={total} />
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
                {statusEntries.map(([status]) => (
                  <span
                    key={status}
                    className="flex items-center gap-1.5 text-xs text-slate-500"
                  >
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ background: pickColor(status) }}
                    />
                    {status}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Per-status bars */}
          <div className="mt-4 grid gap-3">
            {statusEntries.map(([status, count], i) => {
              const pct = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={status}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {status}
                    </span>
                    <span className="font-mono text-sm text-slate-400">
                      {count}
                    </span>
                  </div>
                  <AnimatedBar pct={pct} color={pickColor(status)} delay={i * 60} />
                </div>
              );
            })}

            {statusEntries.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">
                No applications tracked yet.
              </p>
            )}
          </div>
        </div>

        {/* Fit gauge + follow-up */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            <p className="mb-4 self-start text-xs font-medium uppercase tracking-widest text-slate-400">
              Fit score
            </p>
            <FitGauge score={summary?.average_fit_score ?? 0} />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-900/20">
            <div className="mb-1 flex items-center gap-1.5">
              <BellRing className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Follow-ups due
              </span>
            </div>
            <strong className="block font-mono text-3xl font-medium text-amber-600 dark:text-amber-400">
              {summary?.follow_ups_due ?? 0}
            </strong>
            <span className="text-xs text-amber-500">applications to chase</span>
          </div>
        </div>
      </div>
    </section>
  );
}