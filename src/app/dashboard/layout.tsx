"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BarChart3, Bell, Brain, BriefcaseBusiness, ClipboardList, LogOut, UserRound } from "lucide-react";
import { useAuthStore } from "@/lib/store";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/dashboard/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/dashboard/applications", label: "Applications", icon: ClipboardList },
  { href: "/dashboard/analyze", label: "Analyze", icon: Brain },
  { href: "/dashboard/analytics", label: "Analytics", icon: Bell },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hydrate, logout } = useAuthStore();

  useEffect(() => {
    hydrate();
    if (!localStorage.getItem("token")) router.replace("/auth/login");
  }, [hydrate, router]);

  return (
    <div className="min-h-screen md:grid md:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <aside className="sticky top-0 h-screen border-r border-gray-200 bg-white shadow-sm md:shadow-none">
        {/* Logo Section */}
        <div className="border-b border-gray-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg">
              <BriefcaseBusiness className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Job Tracker</p>
              <p className="text-xs font-medium text-gray-500">AI-powered</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 px-3 py-5">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-6 left-3 right-3">
          <button
            className="flex w-full items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
            onClick={() => {
              logout();
              router.push("/auth/login");
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0">
        {/* Header Card */}
        <div className="border-b border-gray-200 bg-gradient-to-br from-white via-blue-50/30 to-white px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Welcome{user ? `, ${user.full_name.split(" ")[0]}` : ""}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Job Application Tracker
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-gray-600">
                Track roles, analyze resume fit, and manage your application pipeline
              </p>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50 px-4 py-3 text-sm font-semibold text-blue-700">
              <Brain className="h-4 w-4" />
              AI-Powered Insights
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="px-6 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
