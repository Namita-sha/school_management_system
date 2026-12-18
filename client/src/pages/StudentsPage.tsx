import { useEffect, useState } from "react";
import {
  FiEdit2,
  FiPause,
  FiPlay,
  FiTrash2,
  FiRotateCcw,
  FiXCircle,
} from "react-icons/fi";
import StatusBadge from "../components/StatusBadge";
import IconButton from "../components/IconButton";
import EditStudentForm from "../components/EditStudentForm";
import {
  getStudents,
  getClasses,
  setStudentActive,
  removeStudent,
  restoreStudent,
  permanentDeleteStudent,
} from "../services/studentApi";
import useQueryState from "../hooks/useQueryState";
import type { Student } from "../types/student";
import type { SchoolClass } from "../types/schoolClass";

const PAGE_SIZE = 10;

type View = "active" | "removed";

export default function StudentsPage() {
  const { get, set } = useQueryState();

  const view: View = get("view") === "removed" ? "removed" : "active";
  const page = Math.max(1, Number(get("page")) || 1);
  const search = get("q");
  const classFilter = get("class");
  const editId = get("edit");

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState("");

  // the form is built from the loaded list, so it reopens after a refresh once the list arrives
  const editingStudent =
    view === "active" && editId ? (students.find((s) => s._id === editId) ?? null) : null;

  useEffect(() => {
    const loadClasses = async () => {
      try {
        setClasses(await getClasses());
      } catch {
        setClasses([]);
      }
    };
    loadClasses();
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getStudents({
          page,
          limit: PAGE_SIZE,
          search,
          schoolClass: classFilter,
          removed: view === "removed",
        });
        setStudents(result.data);
        setTotalPages(Math.max(result.totalPages, 1));
        setTotal(result.total);
      } catch {
        setError("Could not load students");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page, search, classFilter, reloadKey, view]);

  // an edit link to a student who is not on this page (or no longer exists) is dropped
  useEffect(() => {
    if (!loading && editId && !students.some((s) => s._id === editId)) set({ edit: "" });
  }, [loading, editId, students]);

  const goToPage = (n: number) => set({ page: n <= 1 ? "" : String(n) });

  const switchView = (next: View) => {
    set({ view: next === "removed" ? "removed" : "", page: "", q: "", class: "", edit: "" });
    setActionError("");
  };

  const handleToggleActive = async (student: Student) => {
    setActionError("");
    try {
      await setStudentActive(student._id, !student.user.isActive);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError("Could not update status");
    }
  };

  const handleRemove = async (student: Student) => {
    if (!window.confirm(`Remove ${student.name}?`)) return;
    setActionError("");
    try {
      await removeStudent(student._id);
      set({ edit: "" });
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError("Could not remove student");
    }
  };

  const handleRestore = async (student: Student) => {
    setActionError("");
    try {
      await restoreStudent(student._id);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError("Could not restore student");
    }
  };

  const handlePermanentDelete = async (student: Student) => {
    if (
      !window.confirm(
        `Permanently delete ${student.name}? This erases the student and their login for good and cannot be undone.`,
      )
    )
      return;
    setActionError("");
    try {
      await permanentDeleteStudent(student._id);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError("Could not delete student permanently");
    }
  };

  const tabClass = (tab: View) =>
    `border-b-2 px-4 py-2 text-sm ${
      view === tab
        ? "border-accent font-medium text-brand"
        : "border-transparent text-muted"
    }`;

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">Students</h1>

      <div className="mt-4 flex border-b border-line">
        <button onClick={() => switchView("active")} className={tabClass("active")}>
          Active
        </button>
        <button onClick={() => switchView("removed")} className={tabClass("removed")}>
          Removed
        </button>
      </div>

      {editingStudent && (
        <EditStudentForm
          key={editingStudent._id}
          student={editingStudent}
          onCancel={() => set({ edit: "" })}
          onSaved={() => {
            set({ edit: "" });
            setReloadKey(reloadKey + 1);
          }}
        />
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => set({ q: e.target.value, page: "" })}
          placeholder="Search by name or admission number"
          className="w-full max-w-md rounded-lg border border-line bg-white px-3 py-2 text-sm"
        />
        <select
          value={classFilter}
          onChange={(e) => set({ class: e.target.value, page: "" })}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>
              Class {c.grade}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

      {!loading && !error && (
        <>
          {actionError && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{actionError}</p>
          )}

          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-soft text-brand">
                <tr>
                  <th className="px-4 py-3">Admission no.</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Guardian</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id} className="border-t border-line">
                    <td className="px-4 py-3">{s.admissionNumber}</td>
                    <td className="px-4 py-3">{s.name}</td>
                    <td className="px-4 py-3">Class {s.schoolClass.grade}</td>
                    <td className="px-4 py-3">{s.guardianName}</td>
                    <td className="px-4 py-3">{s.phone}</td>
                    <td className="px-4 py-3">
                      {view === "removed" ? (
                        <StatusBadge label="Removed" tone="grey" />
                      ) : (
                        <StatusBadge
                          label={s.user.isActive ? "Active" : "Suspended"}
                          tone={s.user.isActive ? "green" : "amber"}
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {view === "removed" ? (
                          <>
                            <IconButton
                              icon={<FiRotateCcw />}
                              label="Restore"
                              tone="success"
                              onClick={() => handleRestore(s)}
                            />
                            <IconButton
                              icon={<FiXCircle />}
                              label="Delete permanently"
                              tone="danger"
                              onClick={() => handlePermanentDelete(s)}
                            />
                          </>
                        ) : (
                          <>
                            <IconButton
                              icon={<FiEdit2 />}
                              label="Edit"
                              onClick={() => set({ edit: s._id })}
                            />
                            <IconButton
                              icon={s.user.isActive ? <FiPause /> : <FiPlay />}
                              label={s.user.isActive ? "Suspend" : "Reactivate"}
                              tone={s.user.isActive ? "warning" : "success"}
                              onClick={() => handleToggleActive(s)}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              label="Remove"
                              tone="danger"
                              onClick={() => handleRemove(s)}
                            />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {students.length === 0 && (
            <p className="mt-4 text-muted">
              {view === "removed" ? "No removed students." : "No students found."}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between text-sm text-muted">
            <span>{total} students</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}