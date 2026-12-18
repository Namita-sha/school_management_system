import { useEffect, useState } from 'react';
import { FiEdit2, FiPause, FiPlay, FiTrash2, FiRotateCcw, FiXCircle } from 'react-icons/fi';
import StatusBadge from '../components/StatusBadge';
import IconButton from '../components/IconButton';
import { getTeachers, setTeacherActive, removeTeacher, restoreTeacher, permanentDeleteTeacher } from '../services/teacherApi';
import type { Teacher } from '../types/teacher';
import AddTeacherForm from '../components/AddTeacherForm';
import EditTeacherForm from '../components/EditTeacherForm';

const PAGE_SIZE = 10; // one place to change how many rows per page

type View = 'active' | 'removed';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [showForm, setShowForm] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState('');
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [view, setView] = useState<View>('active');

  useEffect(() => {
    const load = async () => {
      setLoading(true); // show "Loading..." on every reload
      setError('');
      try {
        const result = await getTeachers({
          page,
          limit: PAGE_SIZE,
          search,
          sort: sortBy,
          order,
          removed: view === 'removed',
        });
        setTeachers(result.data);
        setTotalPages(Math.max(result.totalPages, 1));
        setTotal(result.total);
      } catch {
        setError('Could not load teachers');
      } finally {
        setLoading(false);
      }
    };
    load();
    }, [page, search, sortBy, order, reloadKey, view]); // runs again when any of these change

  const switchView = (next: View) => {
    setView(next);
    setPage(1);
    setSearch('');
    setShowForm(false);
    setEditingTeacher(null);
    setActionError('');
  };

  const handleToggleActive = async (teacher: Teacher) => {
    setActionError('');
    try {
      await setTeacherActive(teacher._id, !teacher.user.isActive);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError('Could not update status');
    }
  };

  const handleRemove = async (teacher: Teacher) => {
    if (!window.confirm(`Remove ${teacher.name}?`)) return;
    setActionError('');
    try {
      await removeTeacher(teacher._id);
      setEditingTeacher(null);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError('Could not remove teacher');
    }
  };

  const handleRestore = async (teacher: Teacher) => {
    setActionError('');
    try {
      await restoreTeacher(teacher._id);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError('Could not restore teacher');
    }
  };

  const handlePermanentDelete = async (teacher: Teacher) => {
    if (
      !window.confirm(
        `Permanently delete ${teacher.name}? This erases the teacher and their login for good and cannot be undone.`
      )
    )
      return;
    setActionError('');
    try {
      await permanentDeleteTeacher(teacher._id);
      setReloadKey(reloadKey + 1);
    } catch {
      setActionError('Could not delete teacher permanently');
    }
  };

  const tabClass = (tab: View) =>
    `border-b-2 px-4 py-2 text-sm ${view === tab ? 'border-accent font-medium text-brand' : 'border-transparent text-muted'
    }`;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-brand">Teachers</h1>
        {view === 'active' && (
          <button
            onClick={() => {
              setEditingTeacher(null);
              setShowForm(true);
            }}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-brand-dark"
          >
            Add Teacher
          </button>
        )}
      </div>

      <div className="mt-4 flex border-b border-line">
        <button onClick={() => switchView('active')} className={tabClass('active')}>
          Active
        </button>
        <button onClick={() => switchView('removed')} className={tabClass('removed')}>
          Removed
        </button>
      </div>

      {showForm && (
        <AddTeacherForm
          onCancel={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            setSearch('');
            setPage(1);
            setReloadKey(reloadKey + 1);
          }}
        />
      )}

      {editingTeacher && (
        <EditTeacherForm
          key={editingTeacher._id}
          teacher={editingTeacher}
          onCancel={() => setEditingTeacher(null)}
          onSaved={() => {
            setEditingTeacher(null);
            setReloadKey(reloadKey + 1);
          }}
        />
      )}

      <input
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search by name, employee ID or department"
        className="mt-4 w-full max-w-md rounded-lg border border-line bg-white px-3 py-2 text-sm"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="createdAt">Sort by newest</option>
          <option value="name">Sort by name</option>
          <option value="employeeId">Sort by employee ID</option>
          <option value="department">Sort by department</option>
        </select>
        <select
          value={order}
          onChange={(e) => {
            setOrder(e.target.value as 'asc' | 'desc');
            setPage(1);
          }}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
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
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t._id} className="border-t border-line">
                    <td className="px-4 py-3">{t.employeeId}</td>
                    <td className="px-4 py-3">{t.name}</td>
                    <td className="px-4 py-3">{t.department}</td>
                    <td className="px-4 py-3">{t.phone}</td>
                    <td className="px-4 py-3">
                      {view === 'removed' ? (
                        <StatusBadge label="Removed" tone="grey" />
                      ) : (
                        <StatusBadge
                          label={t.user.isActive ? 'Active' : 'Suspended'}
                          tone={t.user.isActive ? 'green' : 'amber'}
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {view === 'removed' ? (
                          <>
                            <IconButton
                              icon={<FiRotateCcw />}
                              label="Restore"
                              tone="success"
                              onClick={() => handleRestore(t)}
                            />
                            <IconButton
                              icon={<FiXCircle />}
                              label="Delete permanently"
                              tone="danger"
                              onClick={() => handlePermanentDelete(t)}
                            />
                          </>
                        ) : (
                          <>
                            <IconButton
                              icon={<FiEdit2 />}
                              label="Edit"
                              onClick={() => {
                                setShowForm(false);
                                setEditingTeacher(t);
                              }}
                            />
                            <IconButton
                              icon={t.user.isActive ? <FiPause /> : <FiPlay />}
                              label={t.user.isActive ? 'Suspend' : 'Reactivate'}
                              tone={t.user.isActive ? 'warning' : 'success'}
                              onClick={() => handleToggleActive(t)}
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              label="Remove"
                              tone="danger"
                              onClick={() => handleRemove(t)}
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

          {teachers.length === 0 && (
            <p className="mt-4 text-muted">
              {view === 'removed' ? 'No removed teachers.' : 'No teachers found.'}
            </p>
          )}

          {/* the pagination bar */}
          <div className="mt-4 flex items-center justify-between text-sm text-muted">
            <span>{total} teachers</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-line bg-white px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )
      }
    </div >
  );
}