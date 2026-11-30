"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "./components/Sidebar";
import { apiRequest } from "../lib/api";
import { useRequireAuth } from "../lib/useAuth";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  CalendarCheck,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  UserPlus,
  BookPlus,
  ClipboardCheck,
  School,
  Sparkles,
} from "lucide-react";

export default function Home() {
  // Asks the backend whether the session is valid.
  // Redirects to /login automatically if it is not.
  const { checkingAuth, logout } = useRequireAuth();

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [enrolments, setEnrolments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [courseData, studentData, enrolmentData, attendanceData] =
        await Promise.all([
          apiRequest("/courses"),
          apiRequest("/students"),
          apiRequest("/enrolments"),
          apiRequest("/attendance"),
        ]);

      setCourses(Array.isArray(courseData) ? courseData : []);
      setStudents(Array.isArray(studentData) ? studentData : []);
      setEnrolments(Array.isArray(enrolmentData) ? enrolmentData : []);
      setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!checkingAuth) {
      loadDashboard();
    }
  }, [checkingAuth, loadDashboard]);

  // Show a loading screen while checking login.
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fc]">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
            <GraduationCap size={30} />
          </div>
          <p className="font-semibold text-slate-800">
            Checking your login...
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Applebay Institute
          </p>
        </div>
      </div>
    );
  }

  const presentCount = attendance.filter(
    (item) => String(item.status).toLowerCase() === "present"
  ).length;

  const attendanceRate = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;

  const stats = [
    {
      title: "Total Students",
      value: students.length,
      subtitle: "Registered students",
      icon: Users,
      color: "bg-blue-50 text-blue-700",
      accent: "border-l-blue-600",
      href: "/students",
    },
    {
      title: "Total Courses",
      value: courses.length,
      subtitle: "Available courses",
      icon: BookOpen,
      color: "bg-violet-50 text-violet-700",
      accent: "border-l-violet-500",
      href: "/courses",
    },
    {
      title: "Total Enrolments",
      value: enrolments.length,
      subtitle: "Course registrations",
      icon: GraduationCap,
      color: "bg-sky-50 text-sky-700",
      accent: "border-l-sky-500",
      href: "/enrolments",
    },
    {
      title: "Attendance Rate",
      value: `${attendanceRate}%`,
      subtitle: `${presentCount} present records`,
      icon: CalendarCheck,
      color: "bg-emerald-50 text-emerald-700",
      accent: "border-l-emerald-500",
      href: "/attendance",
    },
  ];

  const quickActions = [
    {
      title: "Register a Student",
      description: "Add a new student",
      href: "/students",
      icon: UserPlus,
      card: "border-blue-100 bg-blue-50/70 hover:border-blue-300 hover:bg-blue-100/70",
      iconBox: "bg-blue-600 text-white shadow-blue-600/30",
      title_color: "text-blue-900",
      arrow: "text-blue-400 group-hover:text-blue-700",
    },
    {
      title: "Add a Course",
      description: "Create or manage courses",
      href: "/courses",
      icon: BookPlus,
      card: "border-violet-100 bg-violet-50/70 hover:border-violet-300 hover:bg-violet-100/70",
      iconBox: "bg-violet-600 text-white shadow-violet-600/30",
      title_color: "text-violet-900",
      arrow: "text-violet-400 group-hover:text-violet-700",
    },
    {
      title: "Create Enrolment",
      description: "Assign a student to a course",
      href: "/enrolments",
      icon: GraduationCap,
      card: "border-sky-100 bg-sky-50/70 hover:border-sky-300 hover:bg-sky-100/70",
      iconBox: "bg-sky-600 text-white shadow-sky-600/30",
      title_color: "text-sky-900",
      arrow: "text-sky-400 group-hover:text-sky-700",
    },
    {
      title: "Mark Attendance",
      description: "Record student attendance",
      href: "/attendance",
      icon: ClipboardCheck,
      card: "border-emerald-100 bg-emerald-50/70 hover:border-emerald-300 hover:bg-emerald-100/70",
      iconBox: "bg-emerald-600 text-white shadow-emerald-600/30",
      title_color: "text-emerald-900",
      arrow: "text-emerald-400 group-hover:text-emerald-700",
    },
  ];

  const overviewItems = [
    {
      label: "Students",
      value: students.length,
      icon: Users,
      tile: "border-blue-100 bg-blue-50",
      iconBox: "bg-blue-600 text-white shadow-blue-600/30",
      number: "text-blue-800",
      labelColor: "text-blue-700",
    },
    {
      label: "Courses",
      value: courses.length,
      icon: BookOpen,
      tile: "border-violet-100 bg-violet-50",
      iconBox: "bg-violet-600 text-white shadow-violet-600/30",
      number: "text-violet-800",
      labelColor: "text-violet-700",
    },
    {
      label: "Enrolments",
      value: enrolments.length,
      icon: GraduationCap,
      tile: "border-sky-100 bg-sky-50",
      iconBox: "bg-sky-600 text-white shadow-sky-600/30",
      number: "text-sky-800",
      labelColor: "text-sky-700",
    },
  ];

  return (
    <div className="h-screen overflow-hidden bg-[#f5f7fc]">
      <Sidebar />

      <header className="fixed left-64 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-5 lg:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <LayoutDashboard size={20} />
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="truncate text-xs text-slate-500">
              Institute overview and administration
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="ml-64 h-screen min-w-0 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-[1600px] flex-col gap-3 px-4 pb-3 pt-[76px] sm:px-5 lg:px-6">
          {error && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={loadDashboard}
                className="font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          <section className="relative shrink-0 overflow-hidden rounded-xl bg-gradient-to-r from-[#10265c] via-[#1746a2] to-[#2878ec] px-5 py-3 text-white shadow-sm">
            <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full border-[24px] border-white/[0.07]" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[12px] font-semibold tracking-wider text-blue-100">
                  <Sparkles size={12} />
                  APPLEBAY INSTITUTE
                </div>

                <h2 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
                  Welcome to your dashboard.
                </h2>

                <p className="mt-2 hidden text-xs leading-5 text-blue-100 sm:text-sm lg:block">
                  Manage students, courses, enrolments, and attendance from
                  one central workspace.
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-2">
                <Link
                  href="/students"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-800 transition hover:bg-blue-50 sm:text-sm"
                >
                  <Users size={15} />
                  Manage Students
                  <ArrowRight size={14} />
                </Link>

                <Link
                  href="/attendance"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:text-sm"
                >
                  <CalendarCheck size={15} />
                  Attendance
                </Link>
              </div>
            </div>

            <div className="relative z-10 mt-2 flex items-center gap-2 border-t border-white/15 pt-2 text-[11px] text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              {loading ? "Updating records..." : "Dashboard data loaded"}
            </div>
          </section>

          <section className="shrink-0">
            <div className="mb-3 mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-600">
                  AT A GLANCE
                </p>
                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  Institute Overview
                </h2>
              </div>

              <p className="hidden text-xs text-slate-500 sm:block">
                Current academic records
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <Link
                    href={stat.href}
                    key={stat.title}
                    className={`group rounded-xl border border-slate-200 border-l-4 ${stat.accent} bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.color}`}
                      >
                        <Icon size={24} />
                      </div>

                      <ArrowUpRight
                        size={16}
                        className="text-slate-300 transition group-hover:text-blue-600"
                      />
                    </div>

                    <p className="mb-3 mt-3 text-xs font-medium text-slate-600">
                      {stat.title}
                    </p>

                    <p className="text-xl font-extrabold tracking-tight text-slate-900">
                      {loading ? "—" : stat.value}
                    </p>

                    <p className="text-[10px] text-slate-500 sm:text-sm">
                      {stat.subtitle}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid flex-1 grid-cols-1 gap-3 xl:grid-cols-5">
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Quick Actions
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Common academic tasks
                  </p>
                </div>
              </div>

              <div className="mt-5 grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <Link
                      key={action.title}
                      href={action.href}
                      className={`group flex min-w-0 items-center gap-4 rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${action.card}`}
                    >
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-md ${action.iconBox}`}
                      >
                        <Icon size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className={`text-base font-bold ${action.title_color}`}>
                          {action.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {action.description}
                        </p>
                      </div>

                      <ArrowRight
                        size={20}
                        className={`shrink-0 transition group-hover:translate-x-1 ${action.arrow}`}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-5 shadow-sm sm:p-6 xl:col-span-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-500/30">
                  <School size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-indigo-950">
                    Academic Overview
                  </h2>
                  <p className="mt-0.5 text-sm text-indigo-600">
                    Your institute at a glance
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                Keep student records, course registrations, and attendance
                information organised in one place.
              </p>

              <div className="mt-auto grid grid-cols-3 gap-3 border-t border-indigo-100 pt-5">
                {overviewItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className={`rounded-2xl border p-3 ${item.tile}`}
                    >
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg shadow-md ${item.iconBox}`}
                      >
                        <Icon size={18} />
                      </div>

                      <p className={`mt-3 text-xs font-semibold ${item.labelColor}`}>
                        {item.label}
                      </p>
                      <p className={`mt-0.5 text-2xl font-extrabold ${item.number}`}>
                        {loading ? "—" : item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <footer className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-slate-200 py-2 text-[10px] text-slate-500">
            <p>© {new Date().getFullYear()} Applebay Institute</p>
            <p>Student Management System</p>
          </footer>
        </div>
      </main>
    </div>
  );
}