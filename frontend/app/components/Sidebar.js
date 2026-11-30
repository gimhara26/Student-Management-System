"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  GraduationCap,
  CalendarCheck,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { apiRequest } from "../../lib/api";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Courses", href: "/courses", icon: BookOpen },
  { name: "Students", href: "/students", icon: Users },
  { name: "Enrolments", href: "/enrolments", icon: GraduationCap },
  { name: "Attendance", href: "/attendance", icon: CalendarCheck },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  // Ends the server session, then goes to the login page.
  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // ignore: we are leaving the page anyway
    }

    // Full navigation so no protected page is restored from history.
    window.location.replace("/login");
  }

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col overflow-y-auto border-r border-blue-900/50 bg-[#0b1739] text-white">
      {/* Logo and branding */}
      <div className="border-b border-white/10 px-5 py-6">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Applebay Institute logo"
            width={48}
            height={48}
            priority
            className="h-12 w-12 rounded-2xl object-contain"
          />

          <div>
            <h1 className="text-lg font-extrabold tracking-wide">APPLEBAY</h1>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.28em] text-blue-300">
              INSTITUTE
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-3 pb-4 pt-6">
        {menuItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                active
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-950/40"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              {active && (
                <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-white" />
              )}

              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                  active
                    ? "bg-white/15"
                    : "bg-white/[0.05] group-hover:bg-blue-500/20"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              </span>

              <span
                className={`flex-1 text-sm ${
                  active ? "font-semibold" : "font-medium"
                }`}
              >
                {item.name}
              </span>

              {active && (
                <ChevronRight
                  size={17}
                  strokeWidth={2.5}
                  className="text-blue-100"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom information */}
      <div className="mt-auto border-t border-white/10 p-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={17} />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>

        <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <p className="text-xs font-semibold text-slate-200">
              Management Portal
            </p>
          </div>

          <p className="mt-2 text-[11px] leading-5 text-slate-400">
            Student and academic administration
          </p>
        </div>

        <p className="mt-3 text-center text-[10px] text-slate-500">
          © {new Date().getFullYear()} Applebay Institute
        </p>
      </div>
    </aside>
  );
}