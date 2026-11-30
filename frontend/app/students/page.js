"use client";

import ProtectedPage from "../components/ProtectedPage";
import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiRequest } from "../../lib/api";
import {
  Users,
  UserPlus,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  X,
  GraduationCap,
} from "lucide-react";

const emptyStudent = {
  name: "",
  email: "",
  nic: "",
  phone: "",
  address: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

const iconInputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

// Page wrapper: checks the server session before showing the page.
export default function StudentsPage() {
  return (
    <ProtectedPage>
      <StudentsContent />
    </ProtectedPage>
  );
}

function StudentsContent() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyStudent);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const mainRef = useRef(null);

  // Load student records
  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/students");
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Reset form
  function resetForm() {
    setForm({ ...emptyStudent });
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  // Open registration form
  function startAdd() {
    setForm({ ...emptyStudent });
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);

    mainRef.current?.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Open edit form
  function handleEdit(student) {
    setForm({
      name: student.name || "",
      email: student.email || "",
      nic: student.nic || "",
      phone: student.phone || "",
      address: student.address || "",
    });

    setEditingId(student.id);
    setShowForm(true);
    setError("");
    setMessage("");

    mainRef.current?.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Register or update student
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      nic: form.nic.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };

    if (
      !payload.name ||
      !payload.email ||
      !payload.nic ||
      !payload.phone ||
      !payload.address
    ) {
      setError("Please complete all student fields.");
      return;
    }

    try {
      setSaving(true);

      if (editingId !== null) {
        await apiRequest(`/students/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        setMessage("Student updated successfully.");
      } else {
        await apiRequest("/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        setMessage("Student registered successfully.");
      }

      setForm({ ...emptyStudent });
      setEditingId(null);
      setShowForm(false);

      await loadStudents();
    } catch (err) {
      setError(err.message || "Unable to save student.");
    } finally {
      setSaving(false);
    }
  }

  // Delete student
  async function handleDelete(student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete student ${student.name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingId(student.id);

    try {
      await apiRequest(`/students/${student.id}`, {
        method: "DELETE",
      });

      setMessage("Student deleted successfully.");

      if (editingId === student.id) {
        setForm({ ...emptyStudent });
        setEditingId(null);
        setShowForm(false);
      }

      await loadStudents();
    } catch (err) {
      setError(err.message || "Unable to delete student.");
    } finally {
      setDeletingId(null);
    }
  }

  // Filter students
  const filteredStudents = students.filter((student) =>
    [
      student.id,
      student.name,
      student.email,
      student.nic,
      student.phone,
      student.address,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase().trim())
    )
  );

  return (
    <div className="h-screen overflow-hidden bg-[#f5f7fc]">
      <Sidebar />

      {/* Main content */}
      <main
        ref={mainRef}
        className="ml-64 h-screen min-w-0 overflow-y-auto"
      >
        {/* Fixed header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 backdrop-blur-md md:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Users size={21} />
            </div>

            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900">
                Student Management
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage student profiles and registration details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadStudents}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Refresh</span>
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
                Students
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Register, update, and manage institute student records.
              </p>
            </div>

            <button
              type="button"
              onClick={startAdd}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Plus size={18} />
              Add New Student
            </button>
          </section>

          {/* Error notification */}
          {error && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{error}</p>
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
              <p>{message}</p>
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
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Students
                </p>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Users size={21} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : students.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                All registered students
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Search Results
                </p>
                <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                  <Search size={21} />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : filteredStudents.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Students matching your search
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Directory Status
                </p>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <GraduationCap size={21} />
                </div>
              </div>
              <p className="mt-4 text-2xl font-extrabold text-slate-900">
                {loading
                  ? "Loading..."
                  : error
                    ? "Check Connection"
                    : "Ready"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Student records directory
              </p>
            </div>
          </section>

          {/* Registration / edit form */}
          {showForm && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    {editingId !== null ? (
                      <Pencil size={20} />
                    ) : (
                      <UserPlus size={20} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {editingId !== null
                        ? "Edit Student"
                        : "Register New Student"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Enter the student information below.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 md:p-7">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Full name */}
                  <div>
                    <label
                      htmlFor="studentName"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="studentName"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      maxLength={100}
                      placeholder="Enter full name"
                      autoComplete="name"
                      required
                      className={inputClass}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="studentEmail"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="studentEmail"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        maxLength={150}
                        placeholder="student@example.com"
                        autoComplete="email"
                        required
                        className={iconInputClass}
                      />
                    </div>
                  </div>

                  {/* NIC */}
                  <div>
                    <label
                      htmlFor="studentNic"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      NIC Number
                    </label>
                    <div className="relative">
                      <CreditCard
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="studentNic"
                        name="nic"
                        value={form.nic}
                        onChange={handleChange}
                        maxLength={20}
                        placeholder="Enter NIC number"
                        required
                        className={iconInputClass}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="studentPhone"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="studentPhone"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        maxLength={20}
                        placeholder="Enter phone number"
                        autoComplete="tel"
                        required
                        className={iconInputClass}
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="studentAddress"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Residential Address
                    </label>
                    <div className="relative">
                      <MapPin
                        size={17}
                        className="absolute left-3 top-4 text-slate-400"
                      />
                      <textarea
                        id="studentAddress"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        maxLength={250}
                        rows={3}
                        placeholder="Enter residential address"
                        autoComplete="street-address"
                        required
                        className={`${iconInputClass} resize-y`}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : editingId !== null ? (
                      <Pencil size={17} />
                    ) : (
                      <Plus size={17} />
                    )}
                    {saving
                      ? "Saving..."
                      : editingId !== null
                        ? "Update Student"
                        : "Register Student"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Student directory */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Users size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Student Directory
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    View and manage registered student records.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search students..."
                    aria-label="Search students"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:w-64"
                  />
                </div>

                <button
                  type="button"
                  onClick={loadStudents}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>
            </div>

            {/* Record count */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-6 py-3 text-xs text-slate-500 sm:px-7">
              <span>
                Showing{" "}
                <strong className="text-slate-800">
                  {filteredStudents.length}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-800">
                  {students.length}
                </strong>{" "}
                students
              </span>
              <span>Student records</span>
            </div>

            {/* Loading / empty states */}
            {loading ? (
              <div className="flex flex-col items-center justify-center px-6 py-16">
                <RefreshCw
                  size={28}
                  className="animate-spin text-blue-600"
                />
                <p className="mt-4 text-sm text-slate-500">
                  Loading student records...
                </p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                  <Users size={30} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-800">
                  {search
                    ? "No matching students"
                    : "No students registered"}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  {search
                    ? "Try a different name, email, NIC, phone number, or address."
                    : "Register a student to start building your student directory."}
                </p>

                {!search && (
                  <button
                    type="button"
                    onClick={startAdd}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <Plus size={17} />
                    Add First Student
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Student</th>
                      <th className="px-6 py-4 font-semibold">Contact</th>
                      <th className="px-6 py-4 font-semibold">NIC Number</th>
                      <th className="px-6 py-4 font-semibold">Address</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="transition hover:bg-blue-50/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                              {String(student.name || "S")
                                .trim()
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">
                                {student.name || "—"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                ID: {student.id ?? "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex min-w-0 items-center gap-2 text-slate-700">
                            <Mail
                              size={15}
                              className="shrink-0 text-slate-400"
                            />
                            <span>{student.email || "—"}</span>
                          </div>
                          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                            <Phone
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                            <span>{student.phone || "—"}</span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-700">
                            {student.nic || "—"}
                          </span>
                        </td>

                        <td className="max-w-xs px-6 py-4">
                          <div className="flex items-start gap-2 text-slate-600">
                            <MapPin
                              size={15}
                              className="mt-0.5 shrink-0 text-slate-400"
                            />
                            <span className="line-clamp-2">
                              {student.address || "—"}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(student)}
                              disabled={deletingId === student.id}
                              title="Edit student"
                              aria-label={`Edit ${student.name || "student"}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(student)}
                              disabled={deletingId === student.id}
                              title="Delete student"
                              aria-label={`Delete ${student.name || "student"}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === student.id ? (
                                <RefreshCw
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={14} />
                              )}
                              {deletingId === student.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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