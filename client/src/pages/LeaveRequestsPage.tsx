import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { decideLeave, getAllLeaves } from '../services/leaveApi';
import type { Leave, LeaveStatus } from '../types/leave';
import { useAuth } from '../context/AuthContext';
import { getClasses } from '../services/studentApi';
import { getMyClasses } from '../services/teacherPortalApi';
import useQueryState from '../hooks/useQueryState';

const badgeClass: Record<LeaveStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const errorText = (err: unknown) =>
  isAxiosError(err) ? (err.response?.data?.message ?? 'Something went wrong') : 'Something went wrong';

const applicantLabel = (l: Leave) => {
  if (!l.applicant || typeof l.applicant === 'string') return l.applicantRole;
  const name = l.applicant.name ?? l.applicant.uid ?? 'Unknown';
  return l.applicant.uid && l.applicant.name ? `${name} (${l.applicant.uid})` : name;
};

export default function LeaveRequestsPage() {
  const { get, set } = useQueryState();
  const statusParam = get('status');
  const status: LeaveStatus | '' =
    statusParam === 'all'
      ? ''
      : statusParam === 'approved' || statusParam === 'rejected'
        ? statusParam
        : 'pending';
  const classId = get('class');

  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const { user } = useAuth();
  const [classOptions, setClassOptions] = useState<{ _id: string; grade: number }[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadClasses = async () => {
      try {
        const list = user?.role === 'teacher' ? (await getMyClasses()).classes : await getClasses();
        if (!cancelled) setClassOptions(list);
      } catch {
        if (!cancelled) setClassOptions([]);
      }
    };
    loadClasses();
    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getAllLeaves(status || undefined, classId || undefined);
        if (!cancelled) setLeaves(data);
      } catch {
        if (!cancelled) setError('Could not load leave requests');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [status, classId, reloadKey]);

  const handleDecision = async (l: Leave, decision: 'approved' | 'rejected') => {
    setError('');
    setMessage('');
    const note = (notes[l._id] ?? '').trim();
    if (decision === 'rejected' && !note) {
      setError('Write a note before rejecting');
      return;
    }
    try {
      await decideLeave(l._id, decision, note);
      setMessage(decision === 'approved' ? 'Leave approved' : 'Leave rejected');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-sky-deep">Leave requests</h1>
        <div className="flex gap-3">
          <select
            value={classId}
            onChange={(e) => set({ class: e.target.value })}
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="">All classes</option>
            {classOptions.map((c) => (
              <option key={c._id} value={c._id}>
                Class {c.grade}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) =>
              set({
                status: e.target.value === 'pending' ? '' : e.target.value === '' ? 'all' : e.target.value,
              })
            }
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>}

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && leaves.length === 0 && <p className="mt-4 text-muted">No leave requests found.</p>}

      {leaves.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-soft text-brand">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Decision</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l._id} className="border-t border-line align-top">
                  <td className="px-4 py-3">{applicantLabel(l)}</td>
                  <td className="px-4 py-3 capitalize">{l.applicantRole}</td>
                  <td className="px-4 py-3">{l.classGrade ? `Class ${l.classGrade}` : '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDate(l.fromDate)} to {formatDate(l.toDate)}
                  </td>
                  <td className="px-4 py-3">{l.reason}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${badgeClass[l.status]}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {l.status === 'pending' ? (
                      <div className="flex flex-col gap-2">
                        <input
                          value={notes[l._id] ?? ''}
                          onChange={(e) => setNotes({ ...notes, [l._id]: e.target.value })}
                          placeholder="Note (needed to reject)"
                          className="w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-sky-main"
                        />
                        <div className="flex gap-3 text-xs">
                          <button
                            onClick={() => handleDecision(l, 'approved')}
                            className="text-green-700 hover:underline"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDecision(l, 'rejected')}
                            className="text-red-600 hover:underline"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted">{l.reviewNote || '-'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}