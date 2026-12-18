import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { FiCheck, FiX } from 'react-icons/fi';
import StatusBadge from '../components/StatusBadge';
import IconButton from '../components/IconButton';
import { getAdmissions, approveAdmission, rejectAdmission } from '../services/admissionApi';
import type { AdmissionRequest, AdmissionStatus, ApprovedStudent } from '../types/admission';
import useQueryState from '../hooks/useQueryState';

const PAGE_SIZE = 10;

const TABS: { value: AdmissionStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const badgeTone: Record<AdmissionStatus, 'amber' | 'green' | 'red'> = {
  pending: 'amber',
  approved: 'green',
  rejected: 'red',
};

const badgeLabel: Record<AdmissionStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

// date of birth is stored as UTC, so format it in UTC to avoid a one-day shift
const formatDob = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { timeZone: 'UTC' });

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB');

// must match the server: the first password is the date of birth as DDMMYYYY
const dobPassword = (iso: string) => {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${day}${month}${d.getUTCFullYear()}`;
};

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
  }
  return fallback;
};

interface Credentials {
  student: ApprovedStudent;
  password: string;
}

export default function AdmissionsPage() {
  const { get, set } = useQueryState();

  const statusParam = get('status');
  const status: AdmissionStatus = TABS.some((t) => t.value === statusParam)
    ? (statusParam as AdmissionStatus)
    : 'pending';
  const classFilter = get('class');
  const search = get('q');
  const sortBy = get('sort', 'createdAt');
  const order: 'asc' | 'desc' = get('order') === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, Number(get('page')) || 1);

  const [requests, setRequests] = useState<AdmissionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [credentials, setCredentials] = useState<Credentials | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getAdmissions({
          page,
          limit: PAGE_SIZE,
          search,
          status,
          classApplied: classFilter ? Number(classFilter) : undefined,
          sort: sortBy,
          order,
        });
        setRequests(result.data);
        setTotalPages(Math.max(result.totalPages, 1));
        setTotal(result.total);
      } catch {
        setError('Could not load admission requests');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page, search, status, classFilter, sortBy, order, reloadKey]);

  const goToPage = (n: number) => set({ page: n <= 1 ? '' : String(n) });

  const switchStatus = (next: AdmissionStatus) => {
    set({ status: next === 'pending' ? '' : next, page: '', q: '' });
    setActionError('');
  };

  const handleApprove = async (request: AdmissionRequest) => {
    if (!window.confirm(`Approve ${request.studentName}? This creates the student account.`)) return;
    setActionError('');
    setBusyId(request._id);
    try {
      const student = await approveAdmission(request._id);
      setCredentials({ student, password: dobPassword(request.dateOfBirth) });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not approve this request'));
    } finally {
      setBusyId('');
    }
  };

  const handleReject = async (request: AdmissionRequest) => {
    if (!window.confirm(`Reject the request for ${request.studentName}?`)) return;
    setActionError('');
    setBusyId(request._id);
    try {
      await rejectAdmission(request._id);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not reject this request'));
    } finally {
      setBusyId('');
    }
  };

  const tabClass = (tab: AdmissionStatus) =>
    `border-b-2 px-4 py-2 text-sm ${
      status === tab ? 'border-accent font-medium text-brand' : 'border-transparent text-muted'
    }`;

  return (
    <div>
      <h1 className="font-serif text-2xl text-brand">Admissions</h1>

      <div className="mt-4 flex border-b border-line">
        {TABS.map((tab) => (
          <button key={tab.value} onClick={() => switchStatus(tab.value)} className={tabClass(tab.value)}>
            {tab.label}
          </button>
        ))}
      </div>

      {credentials && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-medium">Student account created for {credentials.student.name}</p>
          <p className="mt-2">
            Admission number: <span className="font-mono">{credentials.student.admissionNumber}</span>
          </p>
          <p>
            Login ID: <span className="font-mono">{credentials.student.uid}</span>
          </p>
          <p>
            Temporary password: <span className="font-mono">{credentials.password}</span> (date of birth,
            DDMMYYYY)
          </p>
          <p className="mt-2 text-green-800">
            Share these with the family. The student must change the password at first login.
          </p>
          <button
            onClick={() => setCredentials(null)}
            className="mt-3 rounded-lg border border-green-300 px-3 py-1 text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      <input
        type="text"
        value={search}
        onChange={(e) => set({ q: e.target.value, page: '' })}
        placeholder="Search by student name"
        className="mt-4 w-full max-w-md rounded-lg border border-line bg-white px-3 py-2 text-sm"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <select
          value={classFilter}
          onChange={(e) => set({ class: e.target.value, page: '' })}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="">All classes</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g}>
              Class {g}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => set({ sort: e.target.value === 'createdAt' ? '' : e.target.value, page: '' })}
          className="rounded-lg border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="createdAt">Sort by applied date</option>
          <option value="studentName">Sort by name</option>
          <option value="classApplied">Sort by class</option>
        </select>
        <select
          value={order}
          onChange={(e) => set({ order: e.target.value === 'desc' ? '' : e.target.value, page: '' })}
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
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Guardian</th>
                  <th className="px-4 py-3">Date of birth</th>
                  <th className="px-4 py-3">Applied on</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">{status === 'pending' ? 'Actions' : 'Reviewed on'}</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id} className="border-t border-line">
                    <td className="px-4 py-3">{r.studentName}</td>
                    <td className="px-4 py-3">Class {r.classApplied}</td>
                    <td className="px-4 py-3">
                      <div>{r.guardianName}</div>
                      <div className="text-xs text-muted">{r.phone}</div>
                      <div className="text-xs text-muted">{r.address}</div>
                    </td>
                    <td className="px-4 py-3">{formatDob(r.dateOfBirth)}</td>
                    <td className="px-4 py-3">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={badgeLabel[r.status]} tone={badgeTone[r.status]} />
                    </td>
                    <td className="px-4 py-3">
                      {r.status === 'pending' ? (
                        <div className="flex gap-1">
                          <IconButton
                            icon={<FiCheck />}
                            label="Approve"
                            tone="success"
                            disabled={busyId === r._id}
                            onClick={() => handleApprove(r)}
                          />
                          <IconButton
                            icon={<FiX />}
                            label="Reject"
                            tone="danger"
                            disabled={busyId === r._id}
                            onClick={() => handleReject(r)}
                          />
                        </div>
                      ) : r.reviewedAt ? (
                        formatDate(r.reviewedAt)
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {requests.length === 0 && <p className="mt-4 text-muted">No {status} requests.</p>}

          <div className="mt-4 flex items-center justify-between text-sm text-muted">
            <span>{total} requests</span>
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