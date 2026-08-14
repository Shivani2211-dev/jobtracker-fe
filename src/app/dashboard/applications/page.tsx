"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Mail, Plus, Trash2 } from "lucide-react";
import { applicationsApi } from "@/lib/api";
import type { Application, Status } from "@/types";
import { STATUS_CONFIG } from "@/types";

const statuses: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);

  async function load() {
    setApplications(await applicationsApi.list());
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function create(formData: FormData) {
    await applicationsApi.create({
      company: String(formData.get("company")),
      title: String(formData.get("title")),
      status: String(formData.get("status")) as Status,
      source: String(formData.get("source") || ""),
      contact_name: String(formData.get("contact_name") || ""),
      contact_email: String(formData.get("contact_email") || "") || undefined,
      follow_up_date: String(formData.get("follow_up_date") || "") || undefined,
      reminder_note: String(formData.get("reminder_note") || ""),
      notes: String(formData.get("notes") || ""),
    });
    await load();
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Form */}
      <form action={create} className="h-fit rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600">
            <Plus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Track Application</h2>
            <p className="mt-1 text-xs text-gray-600">Log contacts, follow-ups</p>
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
              <input name="title" placeholder="Position" required />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Status</label>
            <select name="status" defaultValue="Applied">
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Source</label>
            <input name="source" placeholder="e.g. LinkedIn, Job Board" />
          </div>

          <div className="h-px bg-gray-200" />

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Contact Name</label>
            <input name="contact_name" placeholder="Hiring manager name" />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Contact Email</label>
            <input name="contact_email" type="email" placeholder="Contact email" />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Follow-up Date</label>
            <input name="follow_up_date" type="datetime-local" />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Reminder Note</label>
            <textarea name="reminder_note" placeholder="What to follow up about?" rows={2} />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-600">Additional Notes</label>
            <textarea name="notes" placeholder="Any other notes..." rows={2} />
          </div>

          <button className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-4 py-2.5 font-semibold text-white shadow-md shadow-green-500/30 hover:shadow-lg hover:shadow-green-500/40 hover:from-green-700 hover:to-green-800">
            Save Application
          </button>
        </div>
      </form>

      {/* Applications List */}
      <div className="grid content-start gap-4">
        {applications.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
            <Mail className="mx-auto mb-3 h-8 w-8 text-gray-400" />
            <p className="text-sm font-medium text-gray-600">No applications tracked yet</p>
            <p className="mt-1 text-xs text-gray-500">Add your first application above</p>
          </div>
        ) : (
          applications.map((application) => (
            <article
              key={application.id}
              className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
            >
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{application.title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{application.company}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-white ${
                    application.status === "Applied"
                      ? "bg-blue-500"
                      : application.status === "Interview"
                        ? "bg-green-500"
                        : application.status === "Offer"
                          ? "bg-emerald-500"
                          : "bg-red-500"
                  }`}
                >
                  {application.status}
                </span>
              </div>

              {/* Details */}
              <div className="mt-4 space-y-2">
                {application.source ? (
                  <p className="text-xs text-gray-600">
                    <span className="font-medium text-gray-700">Source:</span> {application.source}
                  </p>
                ) : null}

                {application.contact_email ? (
                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="break-all">{application.contact_email}</span>
                  </p>
                ) : null}

                {application.follow_up_date ? (
                  <p className="flex items-center gap-2 text-sm text-gray-600">
                    <CalendarClock className="h-4 w-4 text-gray-400" />
                    <span>Follow up {new Date(application.follow_up_date).toLocaleDateString()} at {new Date(application.follow_up_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </p>
                ) : null}

                {application.reminder_note ? (
                  <p className="mt-2 rounded-lg border-l-4 border-yellow-400 bg-yellow-50 py-2 pl-3 pr-3 text-sm text-yellow-800">
                    📝 {application.reminder_note}
                  </p>
                ) : null}
              </div>

              {/* Delete Button */}
              <button
                className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={async () => {
                  await applicationsApi.remove(application.id);
                  await load();
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
