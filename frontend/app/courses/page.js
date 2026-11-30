"use client";

import ProtectedPage from "../components/ProtectedPage";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import { apiRequest } from "../../lib/api";
import {
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Clock3,
  GraduationCap,
  X,
  ArrowRight,
  School,
} from "lucide-react";

// Courses shown in the Course Name dropdown, filtered by the chosen level.
// Edit this list to match the courses your institute offers.
const courseOptions = [
  { code: "HND-IT", name: "HND in Information Technology", level: "HND", durationMonths: 24 },
  { code: "HND-BM", name: "HND in Business Management", level: "HND", durationMonths: 24 },
  { code: "HND-ENG", name: "HND in Engineering", level: "HND", durationMonths: 24 },
  { code: "HND-ACC", name: "HND in Accountancy", level: "HND", durationMonths: 24 },
  { code: "DIP-IT", name: "Diploma in Information Technology", level: "Diploma", durationMonths: 12 },
  { code: "DIP-ENG", name: "Diploma in English", level: "Diploma", durationMonths: 12 },
  { code: "DIP-HRM", name: "Diploma in Human Resource Management", level: "Diploma", durationMonths: 12 },
  { code: "CERT-ENG", name: "Certificate in English", level: "Certificate", durationMonths: 6 },
  { code: "CERT-COM", name: "Certificate in Computer Applications", level: "Certificate", durationMonths: 6 },
  { code: "DEG-IT", name: "BSc in Information Technology", level: "Degree", durationMonths: 36 },
  { code: "DEG-BA", name: "BA in Business Administration", level: "Degree", durationMonths: 36 },
];

const emptyCourse = {
  code: "",
  name: "",
  level: "HND",
  durationMonths: 24,
};

// Form text colors: change these in one place
const selectClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-black outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-black placeholder:text-black/60 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

const iconInputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-black placeholder:text-black/60 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

const labelClass = "mb-2 block text-sm font-semibold text-black";

// Page wrapper: checks the server session before showing the page.
export default function CoursesPage() {
  return (
    <ProtectedPage>
      <CoursesContent />
    </ProtectedPage>
  );
}

function CoursesContent() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyCourse);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  // <main> is the scrolling area, so we scroll it instead of the window
  const mainRef = useRef(null);

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/courses");
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Only the courses that match the chosen level are listed
  const suggestedCourses = courseOptions.filter(
    (option) => option.level === form.level
  );

  // When editing, keep the saved course name in the dropdown
  // even if it is not in the ready-made list
  const nameInList = suggestedCourses.some(
    (option) => option.name === form.name
  );

  function handleChange(event) {
    const { name, value } = event.target;

    // Changing the level in add mode clears the name and code,
    // because the old course belongs to a different level
    if (name === "level" && editingId === null) {
      setForm((previous) => ({
        ...previous,
        level: value,
        name: "",
        code: "",
      }));
      return;
    }

    setForm((previous) => ({ ...previous, [name]: value }));
  }

  // Picking a course fills in the code, level and duration
  function handleCourseSelect(event) {
    const value = event.target.value;
    const option = suggestedCourses.find((item) => item.name === value);

    if (option) {
      setForm({
        code: option.code,
        name: option.name,
        level: option.level,
        durationMonths: option.durationMonths,
      });
      return;
    }

    setForm((previous) => ({ ...previous, name: value }));
  }

  function resetForm() {
    setForm(emptyCourse);
    setEditingId(null);
    setShowForm(false);
    setError("");
    setMessage("");
  }

  function startAdd() {
    setForm(emptyCourse);
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function handleEdit(course) {
    setForm({
      code: course.code || "",
      name: course.name || "",
      level: course.level || "HND",
      durationMonths: course.durationMonths ?? 24,
    });
    setEditingId(course.id);
    setShowForm(true);
    setError("");
    setMessage("");
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      durationMonths: Number(form.durationMonths),
    };

    if (!payload.code || !payload.name || payload.durationMonths < 1) {
      setError("Enter a course code, name, and valid duration.");
      return;
    }

    try {
      setSaving(true);

      if (editingId !== null) {
        await apiRequest(`/courses/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Course updated successfully.");
      } else {
        await apiRequest("/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Course added successfully.");
      }

      setForm(emptyCourse);
      setEditingId(null);
      setShowForm(false);
      await loadCourses();
    } catch (err) {
      setError(err.message || "Unable to save course.");
    } finally {
      setSaving(false);
    }
  }


async function handleDelete(id) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this course?"
  );

  if (!confirmed) return;

  setError("");
  setMessage("");

  try {
    await apiRequest(`/courses/${id}`, {
      method: "DELETE",
    });

    setMessage("Course deleted successfully.");
    await loadCourses();

  } catch (error) {
    if (error.status === 409) {
      setError(error.message);
      return;
    }

    console.error("Course deletion failed:", error);
    setError(error.message || "Failed to delete course.");
  }
}



  const filteredCourses = courses.filter((course) =>
    [course.code, course.name, course.level].some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const certificateCount = courses.filter(
    (course) => course.level?.toLowerCase() === "certificate"
  ).length;

  const diplomaCount = courses.filter((course) =>
    ["diploma", "hnd", "degree"].includes(course.level?.toLowerCase())
  ).length;

  return (
    // Page is exactly one screen tall and never scrolls by itself
    <div className="h-screen overflow-hidden bg-[#f5f7fc]">
      <Sidebar />

      {/* Only this area scrolls */}
      <main ref={mainRef} className="ml-64 h-screen min-w-0 overflow-y-auto">
        {/* Header (sticks to the top of the scrolling area) */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 backdrop-blur-md md:px-9">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <BookOpen size={21} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Course Management
              </h1>
              <p className="text-xs text-slate-500">
                Manage academic programmes and course details
              </p>
            </div>
          </div>

          <button
            onClick={loadCourses}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-5 md:p-8">
          {/* Page title */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                Academic Administration
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
                Courses
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Create, update, and organise institute courses.
              </p>
            </div>

            <button
              onClick={startAdd}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Plus size={18} />
              Add New Course
            </button>
          </section>

          {/* Notifications */}
          {error && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <X size={18} />
              </button>
            </div>
          )}

          {message && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <p>{message}</p>
              <button
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Overview cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Courses
                </p>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <BookOpen size={21} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : courses.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                All registered courses
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Certificate Courses
                </p>
                <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                  <GraduationCap size={21} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : certificateCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Certificate-level programmes
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Other Programmes
                </p>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <School size={21} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : diplomaCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Diploma, HND and degree courses
              </p>
            </div>
          </section>

          {/* Add / edit form */}
          {showForm && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    {editingId !== null ? (
                      <Pencil size={20} />
                    ) : (
                      <Plus size={20} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {editingId !== null ? "Edit Course" : "Add New Course"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Enter the course information below.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 md:p-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* 1. Choose the level first */}
                  <div>
                    <label htmlFor="courseLevel" className={labelClass}>
                      Course Level
                    </label>
                    <select
                      id="courseLevel"
                      name="level"
                      value={form.level}
                      onChange={handleChange}
                      className={selectClass}
                    >
                      <option value="Certificate">Certificate</option>
                      <option value="Diploma">Diploma</option>
                      <option value="HND">HND</option>
                      <option value="Degree">Degree</option>
                    </select>
                  </div>

                  {/* 2. Course Name dropdown shows only courses of that level */}
                  <div>
                    <label htmlFor="courseName" className={labelClass}>
                      Course Name
                    </label>
                    <select
                      id="courseName"
                      name="name"
                      value={form.name}
                      onChange={handleCourseSelect}
                      required
                      className={selectClass}
                    >
                      <option value="">Select a {form.level} course</option>

                      {/* Saved name that is not in the ready-made list (edit mode) */}
                      {form.name && !nameInList && (
                        <option value={form.name}>{form.name}</option>
                      )}

                      {suggestedCourses.map((option) => (
                        <option key={option.code} value={option.name}>
                          {option.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="courseCode" className={labelClass}>
                      Course Code
                    </label>
                    <input
                      id="courseCode"
                      name="code"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="e.g. HND-IT"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="courseDuration" className={labelClass}>
                      Duration (Months)
                    </label>
                    <div className="relative">
                      <Clock3
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        id="courseDuration"
                        type="number"
                        name="durationMonths"
                        value={form.durationMonths}
                        onChange={handleChange}
                        min="1"
                        required
                        className={iconInputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50"
                  >
                    {saving ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Plus size={17} />
                    )}
                    {saving
                      ? "Saving..."
                      : editingId !== null
                      ? "Update Course"
                      : "Save Course"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Course list */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:px-7">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  All Courses
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredCourses.length} course
                  {filteredCourses.length !== 1 ? "s" : ""} displayed
                </p>
              </div>

              <div className="relative w-full md:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search code, name or level..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-black placeholder:text-black/60 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
                <RefreshCw size={18} className="animate-spin text-blue-600" />
                Loading courses...
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <BookOpen size={27} />
                </div>
                <h4 className="mt-4 font-bold text-slate-800">
                  {search ? "No matching courses" : "No courses added yet"}
                </h4>
                <p className="mt-2 text-sm text-slate-500">
                  {search
                    ? "Try a different search term."
                    : "Add your first course to get started."}
                </p>
                {!search && (
                  <button
                    onClick={startAdd}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <Plus size={17} />
                    Add Course
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-bold">Course</th>
                      <th className="px-5 py-4 font-bold">Code</th>
                      <th className="px-5 py-4 font-bold">Level</th>
                      <th className="px-5 py-4 font-bold">Duration</th>
                      <th className="px-5 py-4 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCourses.map((course) => (
                      <tr
                        key={course.id}
                        className="border-t border-slate-100 transition hover:bg-blue-50/30"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                              <BookOpen size={19} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {course.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Course ID: {course.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700">
                            {course.code}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                            {course.level}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          <span className="inline-flex items-center gap-2">
                            <Clock3 size={15} className="text-slate-400" />
                            {course.durationMonths} months
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(course)}
                              title="Edit course"
                              aria-label={`Edit ${course.name}`}
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(course.id)}
                              title="Delete course"
                              aria-label={`Delete ${course.name}`}
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-xs text-slate-500 md:px-7">
              <span>Total registered courses: {courses.length}</span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900"
              >
                Back to Dashboard <ArrowRight size={14} />
              </Link>
            </div>
          </section>

          <footer className="flex flex-wrap justify-center gap-2 border-t border-slate-200 py-5 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} Applebay Institute</span>
            <span>Student Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}