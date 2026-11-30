"use client";

import ProtectedPage from "../components/ProtectedPage";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import { apiRequest } from "../../lib/api";
import {
  ClipboardCheck,
  ClipboardList,
  Users,
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  Trash2,
  GraduationCap,
  X,
  ArrowRight,
  UserRound,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

// Page wrapper
export default function EnrolmentsPage() {
  return (
    <ProtectedPage>
      <EnrolmentsContent />
    </ProtectedPage>
  );
}

function EnrolmentsContent() {
  const [enrolments, setEnrolments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const mainRef = useRef(null);

  // Load enrolments, students and courses
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [enrolmentData, studentData, courseData] =
        await Promise.all([
          apiRequest("/enrolments"),
          apiRequest("/students"),
          apiRequest("/courses"),
        ]);

      setEnrolments(
        Array.isArray(enrolmentData) ? enrolmentData : []
      );

      setStudents(
        Array.isArray(studentData) ? studentData : []
      );

      setCourses(
        Array.isArray(courseData) ? courseData : []
      );
    } catch (err) {
      setError(
        err.message || "Failed to load enrolment information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Get student information
  function getStudent(enrolment) {
    if (enrolment.student) return enrolment.student;

    const id = enrolment.studentId;

    return students.find(
      (student) => String(student.id) === String(id)
    );
  }

  // Get course information
  function getCourse(enrolment) {
    if (enrolment.course) return enrolment.course;

    const id = enrolment.courseId;

    return courses.find(
      (course) => String(course.id) === String(id)
    );
  }

  // Open registration form
  function startAdd() {
    setStudentId("");
    setCourseId("");
    setError("");
    setMessage("");
    setShowForm(true);
  }

  // Reset registration form
  function resetForm() {
    setStudentId("");
    setCourseId("");
    setShowForm(false);
    setError("");
    setMessage("");
  }

  // Register student for a course
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!studentId || !courseId) {
      setError("Please select both a student and a course.");
      return;
    }

    // Check duplicate enrolments
    const alreadyEnrolled = enrolments.some((enrolment) => {
      const existingStudentId =
        enrolment.studentId ?? enrolment.student?.id;

      const existingCourseId =
        enrolment.courseId ?? enrolment.course?.id;

      return (
        String(existingStudentId) === String(studentId) &&
        String(existingCourseId) === String(courseId)
      );
    });

    if (alreadyEnrolled) {
      setError(
        "This student is already enrolled in the selected course."
      );
      return;
    }

    try {
      setSaving(true);

      const params = new URLSearchParams({
        studentId,
        courseId,
      });

      await apiRequest(`/enrolments?${params.toString()}`, {
        method: "POST",
      });

      setMessage("Student enrolled successfully!");

      setStudentId("");
      setCourseId("");
      setShowForm(false);

      await loadData();
    } catch (err) {
      const text = String(err.message || "");

      if (
        err.status === 409 ||
        text.includes("409") ||
        text.toLowerCase().includes("conflict")
      ) {
        setError(
          "This student is already enrolled in this course."
        );
      } else {
        setError(text || "Unable to enrol student.");
      }
    } finally {
      setSaving(false);
    }
  }

  // Delete enrolment
  // If attendance records exist, ask for confirmation to force delete.
  async function handleDelete(id, force = false) {
    if (
      !force &&
      !window.confirm(
        "Are you sure you want to delete this enrolment?"
      )
    ) {
      return;
    }

    setError("");
    setMessage("");
    setDeletingId(id);

    try {
      await apiRequest(`/enrolments/${id}?force=${force}`, {
        method: "DELETE",
      });

      setMessage("Enrolment deleted successfully.");

      await loadData();
    } catch (err) {
      if (
        err.status === 409 &&
        err.message === "ATTENDANCE_EXISTS"
      ) {
        const confirmed = window.confirm(
          "This enrolment has attendance records. Delete the enrolment AND all its attendance records?"
        );

        if (confirmed) {
          await handleDelete(id, true);
          return;
        }
      } else {
        setError(
          err.message || "Unable to delete this enrolment."
        );
      }
    } finally {
      setDeletingId(null);
    }
  }

  // Search enrolments
  const filteredEnrolments = enrolments.filter((enrolment) => {
    const student = getStudent(enrolment);
    const course = getCourse(enrolment);

    const text = [
      enrolment.id,
      student?.name,
      student?.email,
      course?.code,
      course?.name,
    ]
      .join(" ")
      .toLowerCase();

    return text.includes(search.toLowerCase());
  });

  // Count unique enrolled students
  const enrolledStudentCount = new Set(
    enrolments
      .map((item) => item.studentId ?? item.student?.id)
      .filter((id) => id != null)
      .map(String)
  ).size;

  // Count unique courses in use
  const enrolledCourseCount = new Set(
    enrolments
      .map((item) => item.courseId ?? item.course?.id)
      .filter((id) => id != null)
      .map(String)
  ).size;

  return (
    <div className="h-screen overflow-hidden bg-[#f5f7fc] text-slate-800">
      <Sidebar />

      <main
        ref={mainRef}
        className="ml-64 h-screen min-w-0 overflow-y-auto"
      >
        {/* Sticky header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md sm:px-7 md:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <ClipboardCheck size={21} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-slate-900">
                Enrolment Management
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Manage student course registrations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 sm:px-4"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-6 md:p-8">

          {/* Page title */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                Academic Administration
              </p>

              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
                Student Enrolments
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Register students for academic programmes and manage
                course allocations.
              </p>
            </div>

            <button
              type="button"
              onClick={startAdd}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 sm:px-5"
            >
              <Plus size={18} />
              New Enrolment
            </button>
          </section>

          {/* Error notification */}
          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <p>{error}</p>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Success notification */}
          {message && (
            <div
              role="status"
              className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <p>{message}</p>
              </div>

              <button
                type="button"
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Overview cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {/* Total enrolments */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  Total Enrolments
                </p>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <ClipboardCheck size={21} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : enrolments.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                All course registrations
              </p>
            </div>

            {/* Enrolled students */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  Enrolled Students
                </p>

                <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                  <Users size={21} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : enrolledStudentCount}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Students with course registrations
              </p>
            </div>

            {/* Courses in use */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm transition hover:shadow-md sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  Courses in Use
                </p>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <BookOpen size={21} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : enrolledCourseCount}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Courses with student registrations
              </p>
            </div>
          </section>

          {/* Registration form */}
          {showForm && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Plus size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Register a Student
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Select a student and their course.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  aria-label="Close registration form"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 md:p-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* Student selection */}
                  <div>
                    <label
                      htmlFor="studentId"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Select Student
                    </label>

                    <div className="relative">
                      <UserRound
                        size={17}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        id="studentId"
                        value={studentId}
                        onChange={(event) =>
                          setStudentId(event.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                      >
                        <option value="">Choose a student</option>

                        {students.map((student) => (
                          <option
                            key={student.id}
                            value={student.id}
                          >
                            {student.name} — {student.email}
                          </option>
                        ))}
                      </select>
                    </div>

                    {students.length === 0 && !loading && (
                      <p className="mt-2 text-xs text-amber-600">
                        Add a student on the Students page first.
                      </p>
                    )}
                  </div>

                  {/* Course selection */}
                  <div>
                    <label
                      htmlFor="courseId"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Select Course
                    </label>

                    <div className="relative">
                      <GraduationCap
                        size={18}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        id="courseId"
                        value={courseId}
                        onChange={(event) =>
                          setCourseId(event.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                      >
                        <option value="">Choose a course</option>

                        {courses.map((course) => (
                          <option
                            key={course.id}
                            value={course.id}
                          >
                            {course.code} — {course.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {courses.length === 0 && !loading && (
                      <p className="mt-2 text-xs text-amber-600">
                        Add a course on the Courses page first.
                      </p>
                    )}
                  </div>
                </div>

                {/* Form buttons */}
                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={
                      saving ||
                      loading ||
                      students.length === 0 ||
                      courses.length === 0
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <RefreshCw
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Plus size={17} />
                    )}

                    {saving ? "Registering..." : "Enrol Student"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Enrolment directory */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Directory header */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <ClipboardList size={22} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    All Enrolments
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {filteredEnrolments.length} enrolment
                    {filteredEnrolments.length !== 1 ? "s" : ""} displayed
                  </p>
                </div>
              </div>

              {/* Search bar */}
              <div className="relative w-full md:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search student or course..."
                  aria-label="Search enrolments"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            {/* Loading state */}
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
                <RefreshCw
                  size={18}
                  className="animate-spin text-blue-600"
                />

                Loading enrolments...
              </div>
            ) : filteredEnrolments.length === 0 ? (

              /* Empty state */
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <ClipboardCheck size={27} />
                </div>

                <h4 className="mt-4 font-bold text-slate-800">
                  {search
                    ? "No matching enrolments"
                    : "No enrolments yet"}
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  {search
                    ? "Try another student name, email or course."
                    : "Register your first student to get started."}
                </p>

                {!search && (
                  <button
                    type="button"
                    onClick={startAdd}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    <Plus size={17} />
                    New Enrolment
                  </button>
                )}
              </div>
            ) : (

              /* Enrolment table */
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-bold">
                        Student
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Course
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Enrolment ID
                      </th>

                      <th className="px-5 py-4 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEnrolments.map((enrolment) => {
                      const student = getStudent(enrolment);
                      const course = getCourse(enrolment);

                      return (
                        <tr
                          key={enrolment.id}
                          className="border-t border-slate-100 transition hover:bg-blue-50/30"
                        >
                          {/* Student details */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                                <UserRound size={19} />
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {student?.name || "Unknown student"}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {student?.email || "No email available"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Course details */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                <BookOpen size={19} />
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {course?.name || "Unknown course"}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {course?.code || "No course code"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Enrolment ID */}
                          <td className="px-5 py-4">
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700">
                              #{enrolment.id}
                            </span>
                          </td>

                          {/* Delete action */}
                          <td className="px-5 py-4">
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(enrolment.id)
                                }
                                disabled={deletingId === enrolment.id}
                                title="Delete enrolment"
                                aria-label={`Delete enrolment ${enrolment.id}`}
                                className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              >
                                {deletingId === enrolment.id ? (
                                  <RefreshCw
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={16} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Directory footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-xs text-slate-500 md:px-7">
              <span>
                Total registered enrolments: {enrolments.length}
              </span>

              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 transition hover:text-blue-900"
              >
                Back to Dashboard <ArrowRight size={14} />
              </Link>
            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-wrap justify-center gap-2 border-t border-slate-200 py-5 text-xs text-slate-500">
            <span>
              © {new Date().getFullYear()} Applebay Institute
            </span>

            <span>Student Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}