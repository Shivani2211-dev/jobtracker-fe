"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, CalendarCheck, Target } from "lucide-react";
import { jobsApi } from "@/lib/api";
import type { Job, Status } from "@/types";
import { STATUS_CONFIG } from "@/types";

const statuses: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    jobsApi.list().then(setJobs).catch(() => setJobs([]));
  }, []);

  const counts = statuses.map((status) => ({
    status,
    count: jobs.filter((job) => job.status === status).length,
  }));
  const max = Math.max(1, ...counts.map((item) => item.count));
  const avg = jobs.length
    ? Math.round(jobs.reduce((sum, job) => sum + (job.fit_score || 0), 0) / jobs.filter((job) => job.fit_score).length || 0)
    : 0;

  return (
    <section className="grid gap-8">
      {/* Metrics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Metric
          icon={BriefcaseBusiness}
          label="Tracked Roles"
          value={jobs.length}
          note="Active in pipeline"
          color="blue"
        />
        <Metric
          icon={CalendarCheck}
          label="Interviews"
          value={counts.find((x) => x.status === "Interview")?.count || 0}
          note="Scheduled conversations"
          color="green"
        />
        <Metric
          icon={Target}
          label="Avg AI Fit Score"
          value={`${avg}%`}
          note="Resume alignment"
          color="purple"
        />
      </div>

      {/* Pipeline Chart */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Application Pipeline</h2>
            <p className="mt-1 text-sm text-gray-600">Flow from application to offer</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
            <ArrowUpRight className="h-5 w-5 text-gray-400" />
          </div>
        </div>
        <div className="space-y-4">
          {counts.map((item) => (
            <div key={item.status} className="flex items-center gap-4">
              <span className="w-24 text-sm font-medium text-gray-700">{item.status}</span>
              <div className="flex-1">
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full transition-all ${
                      item.status === "Applied"
                        ? "bg-blue-500"
                        : item.status === "Interview"
                          ? "bg-green-500"
                          : item.status === "Offer"
                            ? "bg-emerald-500"
                            : "bg-red-500"
                    }`}
                    style={{ width: `${(item.count / max) * 100}%` }}
                  />
                </div>
              </div>
              <span className="w-12 text-right text-sm font-semibold text-gray-900">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  note,
  color = "blue",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  note: string;
  color?: "blue" | "green" | "purple";
}) {
  const colorConfig = {
    blue: {
      bg: "bg-blue-50",
      icon: "bg-blue-100 text-blue-600",
      badge: "bg-blue-100 text-blue-700",
    },
    green: {
      bg: "bg-green-50",
      icon: "bg-green-100 text-green-600",
      badge: "bg-green-100 text-green-700",
    },
    purple: {
      bg: "bg-purple-50",
      icon: "bg-purple-100 text-purple-600",
      badge: "bg-purple-100 text-purple-700",
    },
  };

  const config = colorConfig[color];

  return (
    <div className={`rounded-xl border border-gray-200 ${config.bg} p-6 shadow-sm transition-all hover:shadow-md`}>
      <div className="mb-5 flex items-center justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${config.icon}`}>
          <Icon className="h-6 w-6" />
        </div>
        <span className={`rounded-full ${config.badge} px-3 py-1 text-xs font-semibold`}>Live</span>
      </div>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <strong className="mt-2 block text-3xl font-bold text-gray-900">{value}</strong>
      <p className="mt-3 text-xs text-gray-500">{note}</p>
    </div>
  );
}
