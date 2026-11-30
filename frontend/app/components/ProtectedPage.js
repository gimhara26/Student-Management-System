"use client";

import { GraduationCap } from "lucide-react";
import { useRequireAuth } from "../../lib/useAuth";

// Wrap any protected page's content with this component.
// It asks the backend if the session is valid and redirects to /login if not.
export default function ProtectedPage({ children }) {
  const { checkingAuth } = useRequireAuth();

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
        </div>
      </div>
    );
  }

  return children;
}