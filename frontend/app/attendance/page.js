
"use client";

import ProtectedPage from "../components/ProtectedPage";
import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiRequest } from "../../lib/api";

import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  XCircle,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  Search,
  X,
  GraduationCap,
  Users,
  BookOpen,
  ChartNoAxesCombined,
  FileSpreadsheet,
} from "lucide-react";

// Protect the page from unauthorized access.
export default function AttendancePage() {
  return (
    <ProtectedPage>
      <AttendanceContent />
    </ProtectedPage>
  );
}

function AttendanceContent() {
  // Data
  const [attendance, setAttendance] = useState([]);
  const [enrolments, setEnrolments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  // Attendance form
  const [courseId, setCourseId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(() => {
    const today = new Date();
    const offset = today.getTimezoneOffset();

    return new Date(today.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  });

  const [statuses, setStatuses] = useState({});

  // Student report
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [reportCourseId, setReportCourseId] = useState("");
  const [showReport, setShowReport] = useState(false);

  // Search
  const [search, setSearch] = useState("");

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load all required data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        attendanceData,
        enrolmentData,
        studentData,
        courseData,
      ] = await Promise.all([
        apiRequest("/attendance"),
        apiRequest("/enrolments"),
        apiRequest("/students"),
        apiRequest("/courses"),
      ]);

      setAttendance(
        Array.isArray(attendanceData) ? attendanceData : []
      );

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
      setError(err.message || "Failed to load attendance data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Helper functions
  function getStudentId(enrolment) {
    return enrolment?.student?.id ?? enrolment?.studentId ?? "";
  }

  function getCourseId(enrolment) {
    return enrolment?.course?.id ?? enrolment?.courseId ?? "";
  }

  function findStudent(enrolment) {
    if (
      enrolment?.student &&
      typeof enrolment.student === "object"
    ) {
      return enrolment.student;
    }

    const id = getStudentId(enrolment);

    return students.find(
      (student) => String(student.id) === String(id)
    );
  }

  function getStudentName(student) {
    return (
      student?.name ??
      student?.fullName ??
      "Unknown student"
    );
  }

  function getCourseName(course) {
    if (!course) return "Unknown course";

    const code = course.code ?? "";
    const name = course.name ?? course.courseName ?? "";

    if (code && name) {
      return `${code} - ${name}`;
    }

    return name || code || "Unknown course";
  }

  function getStudentNic(student) {
    return (
      student?.nic ??
      student?.nicNumber ??
      student?.nationalId ??
      "—"
    );
  }

  function getRecordEnrolmentId(record) {
    return (
      record?.enrolmentId ??
      record?.enrolment?.id ??
      record?.enrolment?.enrolmentId ??
      ""
    );
  }

  function getRecordStudentId(record) {
    if (record?.enrolment?.student) {
      return record.enrolment.student.id;
    }

    if (record?.enrolment?.studentId != null) {
      return record.enrolment.studentId;
    }

    if (record?.studentId != null) {
      return record.studentId;
    }

    const enrolmentId = getRecordEnrolmentId(record);

    const enrolment = enrolments.find(
      (item) => String(item.id) === String(enrolmentId)
    );

    return enrolment ? getStudentId(enrolment) : "";
  }

  function getRecordCourseId(record) {
    if (record?.enrolment?.course) {
      return record.enrolment.course.id;
    }

    if (record?.enrolment?.courseId != null) {
      return record.enrolment.courseId;
    }

    if (record?.courseId != null) {
      return record.courseId;
    }

    const enrolmentId = getRecordEnrolmentId(record);

    const enrolment = enrolments.find(
      (item) => String(item.id) === String(enrolmentId)
    );

    return enrolment ? getCourseId(enrolment) : "";
  }

  function getRecordStudentName(record) {
    if (record?.enrolment?.student) {
      return getStudentName(record.enrolment.student);
    }

    const id = getRecordStudentId(record);

    const student = students.find(
      (item) => String(item.id) === String(id)
    );

    return student
      ? getStudentName(student)
      : `Student #${id || "Unknown"}`;
  }

  function getRecordCourseName(record) {
    if (record?.enrolment?.course) {
      return getCourseName(record.enrolment.course);
    }

    const id = getRecordCourseId(record);

    const course = courses.find(
      (item) => String(item.id) === String(id)
    );

    return course
      ? getCourseName(course)
      : `Course #${id || "Unknown"}`;
  }

  function getRecordDate(record) {
    const value =
      record?.attendanceDate ??
      record?.date;

    return value ? String(value).slice(0, 10) : "";
  }

  // Get enrolments belonging to the selected course
  const courseEnrolments = useMemo(() => {
    if (!courseId) return [];

    return enrolments.filter(
      (enrolment) =>
        String(getCourseId(enrolment)) === String(courseId)
    );
  }, [enrolments, courseId]);

  // Filter attendance records
  const filteredAttendance = useMemo(() => {
    const query = search.trim().toLowerCase();

    return attendance
      .filter((record) => {
        if (!query) return true;

        return (
          getRecordStudentName(record).toLowerCase().includes(query) ||
          getRecordCourseName(record).toLowerCase().includes(query) ||
          String(record.status ?? "").toLowerCase().includes(query) ||
          getRecordDate(record).includes(query)
        );
      })
      .sort((a, b) =>
        getRecordDate(b).localeCompare(getRecordDate(a))
      );
  }, [attendance, enrolments, students, courses, search]);

  // Student attendance report
  const studentReport = useMemo(() => {
    if (!selectedStudentId || !showReport) return [];

    return attendance
      .filter((record) => {
        const sameStudent =
          String(getRecordStudentId(record)) ===
          String(selectedStudentId);

        const sameCourse =
          !reportCourseId ||
          String(getRecordCourseId(record)) ===
          String(reportCourseId);

        return sameStudent && sameCourse;
      })
      .sort((a, b) =>
        getRecordDate(b).localeCompare(getRecordDate(a))
      );
  }, [
    attendance,
    enrolments,
    selectedStudentId,
    reportCourseId,
    showReport,
  ]);

  // Selected student
  const selectedStudent = students.find(
    (student) =>
      String(student.id) === String(selectedStudentId)
  );

  // Report calculations
  const presentCount = studentReport.filter(
    (record) =>
      String(record.status).toLowerCase() === "present"
  ).length;

  const absentCount = studentReport.filter(
    (record) =>
      String(record.status).toLowerCase() === "absent"
  ).length;

  const totalClasses = presentCount + absentCount;

  const percentage =
    totalClasses > 0
      ? ((presentCount / totalClasses) * 100).toFixed(2)
      : "0.00";

  // Dashboard calculations
  const overallPresent = attendance.filter(
    (record) =>
      String(record.status).toLowerCase() === "present"
  ).length;

  const overallAbsent = attendance.filter(
    (record) =>
      String(record.status).toLowerCase() === "absent"
  ).length;

  // Change attendance status
  function handleStatusChange(enrolmentId, status) {
    setStatuses((previous) => ({
      ...previous,
      [enrolmentId]: status,
    }));
  }

  // Save attendance
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!courseId || !attendanceDate) {
      setError("Please select a course and attendance date.");
      return;
    }

    if (courseEnrolments.length === 0) {
      setError("No student enrolments found for this course.");
      return;
    }

    setSaving(true);

    let savedCount = 0;

    try {
      // Save each student's attendance using the existing API.
      for (const enrolment of courseEnrolments) {
        const status = statuses[enrolment.id] ?? "Present";

        const params = new URLSearchParams({
          enrolmentId: String(enrolment.id),
          attendanceDate,
          status,
        });

        await apiRequest(
          `/attendance?${params.toString()}`,
          {
            method: "POST",
          }
        );

        savedCount++;
      }

      setMessage(
        `Attendance saved successfully for ${savedCount} student(s).`
      );

      await loadData();
    } catch (err) {
      setError(
        savedCount > 0
          ? `Attendance was saved for ${savedCount} student(s), but the remaining records could not be saved. ${err.message || ""}`
          : err.message ||
              "Could not save attendance. Check for existing records on this date."
      );

      await loadData();
    } finally {
      setSaving(false);
    }
  }

  // View student report
  function handleViewReport(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!selectedStudentId) {
      setError("Please select a student to view attendance.");
      return;
    }

    setShowReport(true);
  }

  // Styling
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="h-screen overflow-hidden bg-[#f5f7fc]">
      <Sidebar />

      <main className="ml-64 h-screen min-w-0 overflow-y-auto max-md:ml-0">
        {/* Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 backdrop-blur-md md:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <CalendarCheck size={21} />
            </div>

            <div className="min-w-0">
              <h1 className="text-lg font-bold text-slate-900">
                Attendance Management
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Mark daily attendance and view attendance percentages
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading || saving}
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
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Academic Administration
            </p>

            <h2 className="mt-2 flex items-center gap-3 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Attendance
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Mark daily attendance and view student attendance percentages.
            </p>
          </section>

          {/* Error message */}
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
                className="rounded-lg p-1 transition hover:bg-red-100"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Success message */}
          {message && (
            <div
              role="status"
              className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <p className="flex items-center gap-2">
                <CheckCircle2 size={18} />
                {message}
              </p>

              <button
                type="button"
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
                className="rounded-lg p-1 transition hover:bg-emerald-100"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Dashboard cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">

            {/* Total records */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Records
                </p>

                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <ClipboardList size={22} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : attendance.length}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <FileSpreadsheet size={14} />
                All attendance records
              </p>
            </div>

            {/* Present */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Present
                </p>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <CheckCircle2 size={22} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : overallPresent}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Users size={14} />
                Present records
              </p>
            </div>

            {/* Absent */}
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-red-500 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Absent
                </p>

                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <XCircle size={22} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : overallAbsent}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Users size={14} />
                Absent records
              </p>
            </div>
          </section>

          {/* Mark attendance */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-5 py-5 md:px-7">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <ClipboardCheck className="text-blue-700" size={21} />
                Mark Attendance
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Choose a course and date, then mark each student.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-5 md:p-7">

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Course */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <BookOpen size={16} className="text-blue-600" />
                      Course
                    </span>
                  </label>

                  <select
                    value={courseId}
                    onChange={(event) => setCourseId(event.target.value)}
                    required
                    disabled={loading || saving}
                    className={inputClass}
                  >
                    <option value="">Choose a course</option>

                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {getCourseName(course)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-blue-600" />
                      Date
                    </span>
                  </label>

                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(event) =>
                      setAttendanceDate(event.target.value)
                    }
                    required
                    disabled={saving}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Student list */}
              {courseId && (
                <>
                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">

                    <div className="hidden grid-cols-[1.2fr_1fr_1.2fr] gap-4 bg-slate-50 px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:grid md:px-5">
                      <span className="flex items-center gap-2">
                        <Users size={15} />
                        Student
                      </span>

                      <span>NIC</span>

                      <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} />
                        Status
                      </span>
                    </div>

                    {courseEnrolments.map((enrolment) => {
                      const student = findStudent(enrolment);

                      const selectedStatus =
                        statuses[enrolment.id] ?? "Present";

                      return (
                        <div
                          key={enrolment.id}
                          className="grid grid-cols-1 gap-3 border-t border-slate-100 px-4 py-4 first:border-t-0 sm:grid-cols-[1.2fr_1fr_1.2fr] sm:items-center md:px-5"
                        >
                          {/* Student name */}
                          <div>
                            <p className="text-xs font-medium text-slate-400 sm:hidden">
                              Student
                            </p>

                            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                              <GraduationCap
                                size={17}
                                className="shrink-0 text-blue-600"
                              />

                              {getStudentName(student)}
                            </p>
                          </div>

                          {/* NIC */}
                          <div>
                            <p className="text-xs font-medium text-slate-400 sm:hidden">
                              NIC
                            </p>

                            <p className="text-sm text-slate-600">
                              {getStudentNic(student)}
                            </p>
                          </div>

                          {/* Status */}
                          <div>
                            <p className="mb-2 text-xs font-medium text-slate-400 sm:hidden">
                              Status
                            </p>

                            <div className="flex flex-wrap items-center gap-5">

                              {/* Present */}
                              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                                <input
                                  type="radio"
                                  name={`attendance-${enrolment.id}`}
                                  value="Present"
                                  checked={selectedStatus === "Present"}
                                  disabled={saving}
                                  onChange={() =>
                                    handleStatusChange(
                                      enrolment.id,
                                      "Present"
                                    )
                                  }
                                  className="h-4 w-4 accent-emerald-600"
                                />

                                <CheckCircle2
                                  size={16}
                                  className="text-emerald-600"
                                />

                                Present
                              </label>

                              {/* Absent */}
                              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                                <input
                                  type="radio"
                                  name={`attendance-${enrolment.id}`}
                                  value="Absent"
                                  checked={selectedStatus === "Absent"}
                                  disabled={saving}
                                  onChange={() =>
                                    handleStatusChange(
                                      enrolment.id,
                                      "Absent"
                                    )
                                  }
                                  className="h-4 w-4 accent-red-600"
                                />

                                <XCircle
                                  size={16}
                                  className="text-red-600"
                                />

                                Absent
                              </label>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {courseEnrolments.length === 0 && (
                      <div className="px-4 py-10 text-center text-sm text-slate-500">
                        <Users
                          size={30}
                          className="mx-auto mb-2 text-slate-300"
                        />

                        No students are enrolled in this course.
                      </div>
                    )}
                  </div>

                  {/* Save button */}
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <button
                      type="submit"
                      disabled={
                        saving ||
                        loading ||
                        courseEnrolments.length === 0
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? (
                        <RefreshCw
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCircle2 size={17} />
                      )}

                      {saving
                        ? "Saving attendance..."
                        : "Save Attendance"}
                    </button>
                  </div>
                </>
              )}
            </form>
          </section>

          {/* Student attendance report selection */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 px-5 py-5 md:px-7">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Users size={21} className="text-blue-700" />
                View a Student's Attendance
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                See attendance history and percentage for one student.
              </p>
            </div>

            <form
              onSubmit={handleViewReport}
              className="p-5 md:p-7"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Student */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <GraduationCap
                        size={16}
                        className="text-blue-600"
                      />
                      Student
                    </span>
                  </label>

                  <select
                    value={selectedStudentId}
                    onChange={(event) => {
                      setSelectedStudentId(event.target.value);
                      setShowReport(false);
                    }}
                    required
                    className={inputClass}
                  >
                    <option value="">-- Choose a student --</option>

                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {getStudentName(student)}

                        {getStudentNic(student) !== "—"
                          ? ` (${getStudentNic(student)})`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Course filter */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <BookOpen size={16} className="text-blue-600" />
                      Course (optional)
                    </span>
                  </label>

                  <select
                    value={reportCourseId}
                    onChange={(event) => {
                      setReportCourseId(event.target.value);
                      setShowReport(false);
                    }}
                    className={inputClass}
                  >
                    <option value="">All courses</option>

                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {getCourseName(course)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 hover:shadow-md"
                >
                  <Search size={17} />
                  View Attendance
                </button>
              </div>
            </form>
          </section>

          {/* Student report */}
          {showReport && (
            <>
              {/* Percentage card */}
              <section className="rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-5 shadow-sm md:p-6">

                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                  <ChartNoAxesCombined
                    size={19}
                    className="text-blue-600"
                  />

                  Attendance Percentage
                </h3>

                <p className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                  {percentage}%
                </p>

                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{
                      width: `${Math.min(Number(percentage), 100)}%`,
                    }}
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-sm">

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
                    <BookOpen size={14} />
                    Total classes: {totalClasses}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
                    <CheckCircle2 size={14} />
                    Present: {presentCount}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 font-semibold text-red-700">
                    <XCircle size={14} />
                    Absent: {absentCount}
                  </span>
                </div>

                {totalClasses === 0 && (
                  <p className="mt-3 text-xs text-slate-400">
                    No attendance records found for this student and course.
                  </p>
                )}
              </section>

              {/* Attendance history */}
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-5 md:px-7">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <CalendarCheck
                      size={21}
                      className="text-blue-700"
                    />

                    Attendance History
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedStudent
                      ? getStudentName(selectedStudent)
                      : "Selected student"}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[550px] text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-4 font-bold">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            Date
                          </span>
                        </th>

                        <th className="px-5 py-4 font-bold">
                          Course
                        </th>

                        <th className="px-5 py-4 font-bold">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {studentReport.map((record) => {
                        const isPresent =
                          String(record.status).toLowerCase() === "present";

                        return (
                          <tr
                            key={record.id}
                            className="border-t border-slate-100 transition hover:bg-blue-50/30"
                          >
                            <td className="px-6 py-4 text-slate-600">
                              {getRecordDate(record) || "—"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {getRecordCourseName(record)}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                  isPresent
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-red-50 text-red-700"
                                }`}
                              >
                                {isPresent ? (
                                  <CheckCircle2 size={13} />
                                ) : (
                                  <XCircle size={13} />
                                )}

                                {record.status || "Unknown"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {studentReport.length === 0 && (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-5 py-10 text-center text-slate-500"
                          >
                            <ClipboardList
                              size={28}
                              className="mx-auto mb-2 text-slate-300"
                            />

                            No attendance records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* All attendance records */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:px-7">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <FileSpreadsheet
                    size={21}
                    className="text-blue-700"
                  />

                  All Attendance Records
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {filteredAttendance.length} record
                  {filteredAttendance.length !== 1 ? "s" : ""} displayed
                </p>
              </div>

              {/* Search */}
              <div className="relative w-full md:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  placeholder="Search attendance..."
                  aria-label="Search attendance"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
                <RefreshCw
                  size={18}
                  className="animate-spin text-blue-600"
                />

                Loading attendance data...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-bold">
                        Date
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Student
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Course
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAttendance.map((record) => {
                      const isPresent =
                        String(record.status).toLowerCase() === "present";

                      return (
                        <tr
                          key={record.id}
                          className="border-t border-slate-100 transition hover:bg-blue-50/30"
                        >
                          <td className="px-6 py-4 text-slate-600">
                            {getRecordDate(record) || "—"}
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-800">
                            {getRecordStudentName(record)}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {getRecordCourseName(record)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                isPresent
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {isPresent ? (
                                <CheckCircle2 size={13} />
                              ) : (
                                <XCircle size={13} />
                              )}

                              {record.status || "Unknown"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredAttendance.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-10 text-center text-slate-500"
                        >
                          <ClipboardList
                            size={28}
                            className="mx-auto mb-2 text-slate-300"
                          />

                          No attendance records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 py-5 text-xs text-slate-500">
            <GraduationCap size={15} />

            <span>
              © {new Date().getFullYear()} Applebay Institute
            </span>

            <span>•</span>

            <span>Student Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
