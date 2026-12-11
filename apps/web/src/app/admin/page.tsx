'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HEADING_FONT } from '@/lib/theme';

/** Raised when the admin API says the caller is not allowed in. */
class AdminAuthError extends Error {
  constructor(public readonly kind: 'signin' | 'forbidden') {
    super(kind === 'signin' ? 'Please sign in.' : 'This account is not an admin.');
  }
}

/** fetch for admin endpoints, turning 401/403 into an AdminAuthError. */
async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, init);
  if (res.status === 401) throw new AdminAuthError('signin');
  if (res.status === 403) throw new AdminAuthError('forbidden');
  return res;
}

type Submission = {
  id: number;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  status: string;
  created_at: string;
};

type Report = {
  id: number;
  reason: string;
  note: string | null;
  status: string;
  title: string;
  slug: string;
};

type Feedback = {
  id: number;
  type: string;
  message: string;
  email: string | null;
  page: string | null;
  status: string;
};

type ScheduleRow = { date: string; prayer_id: number; title: string; slug: string };
type PrayerOption = { id: number; title: string };

const TABS = ['Submissions', 'Schedule', 'Reports', 'Feedback', 'Export', 'Audit log'] as const;

// Pure string formatting — no `new Date()` in render, so server and client always match
function formatDate(iso: string): string {
  return (iso || '').slice(0, 10);
}

export default function AdminPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Submissions');
  const queryClient = useQueryClient();

  const submissions = useQuery<Submission[]>({
    queryKey: ['admin-submissions'],
    queryFn: async () => {
      const res = await adminFetch('/api/admin/submissions?status=pending');
      if (!res.ok) throw new Error('Could not load submissions');
      const data = await res.json();
      return data.submissions;
    },
  });

  const reports = useQuery<Report[]>({
    queryKey: ['admin-reports'],
    queryFn: async () => {
      const res = await adminFetch('/api/admin/reports');
      if (!res.ok) throw new Error('Could not load reports');
      const data = await res.json();
      return data.reports;
    },
  });

  const feedback = useQuery<Feedback[]>({
    queryKey: ['admin-feedback'],
    queryFn: async () => {
      const res = await adminFetch('/api/admin/feedback');
      if (!res.ok) throw new Error('Could not load feedback');
      const data = await res.json();
      return data.feedback;
    },
  });

  const auditLog = useQuery<
    { id: number; action: string; detail: string | null; created_at: string }[]
  >({
    queryKey: ['admin-audit'],
    queryFn: async () => {
      const res = await adminFetch('/api/admin/audit-log');
      if (!res.ok) throw new Error('Could not load audit log');
      const data = await res.json();
      return data.log;
    },
  });

  const reviewSubmission = useMutation({
    mutationFn: async ({ id, action }: { id: number; action: string }) => {
      const res = await adminFetch('/api/admin/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Could not update submission');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-submissions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-audit'] });
    },
  });

  const resolveReport = useMutation({
    mutationFn: async (id: number) => {
      const res = await adminFetch('/api/admin/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Could not resolve report');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-reports'] }),
  });

  const authError = [submissions.error, reports.error, feedback.error, auditLog.error].find(
    (error): error is AdminAuthError => error instanceof AdminAuthError
  );

  if (authError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Admin</h1>
        {authError.kind === 'signin' ? (
          <>
            <p className="text-[#5A4A42]">Please sign in to open the admin page.</p>
            <Link href="/account/signin">
              <Button className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold">
                Sign in
              </Button>
            </Link>
          </>
        ) : (
          <p className="text-[#5A4A42]">This account is not an admin.</p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Admin</h1>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold border-2 ${tab === t ? 'bg-[#FFD54A] border-[#FFD54A] text-[#3A2E2A]' : 'bg-white border-[#F0E4D3] text-[#7A6A60]'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Submissions' && (
        <div className="space-y-4">
          {submissions.isLoading && <p className="text-[#7A6A60]">Loading submissions...</p>}
          {submissions.data?.length === 0 && (
            <p className="text-[#7A6A60]">No submissions waiting. Enjoy the quiet.</p>
          )}
          {submissions.data?.map((sub) => (
            <div
              key={sub.id}
              className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 space-y-2"
            >
              <p className="font-bold">{sub.title}</p>
              <p className="text-sm text-[#5A4A42]">{sub.body}</p>
              <p className="text-xs text-[#7A6A60]">
                {sub.category} · {sub.author_display || 'no nickname'} ·{' '}
                {formatDate(sub.created_at)}
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => reviewSubmission.mutate({ id: sub.id, action: 'approve' })}
                  className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold"
                >
                  Approve
                </Button>
                <Button
                  onClick={() => reviewSubmission.mutate({ id: sub.id, action: 'hide' })}
                  variant="outline"
                  className="rounded-full border-2 border-[#F0E4D3] text-[#7A6A60]"
                >
                  Hide
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Schedule' && <ScheduleManager />}

      {tab === 'Reports' && (
        <div className="space-y-3">
          {reports.data?.length === 0 && <p className="text-[#7A6A60]">No reports. All calm.</p>}
          {reports.data?.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 space-y-1"
            >
              <p className="font-bold">{report.title}</p>
              <p className="text-sm text-[#5A4A42]">
                {report.reason}
                {report.note ? ` — ${report.note}` : ''}
              </p>
              {report.status === 'open' && (
                <Button
                  onClick={() => resolveReport.mutate(report.id)}
                  variant="outline"
                  className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B]"
                >
                  Mark resolved
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'Feedback' && (
        <div className="space-y-3">
          {feedback.data?.length === 0 && <p className="text-[#7A6A60]">No feedback yet.</p>}
          {feedback.data?.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 space-y-1"
            >
              <p className="text-xs font-bold uppercase text-[#2C6E9B]">
                {item.type} · {item.status}
              </p>
              <p className="text-sm">{item.message}</p>
              {item.email && <p className="text-xs text-[#7A6A60]">From: {item.email}</p>}
              {item.page && <p className="text-xs text-[#7A6A60]">On page: {item.page}</p>}
            </div>
          ))}
        </div>
      )}

      {tab === 'Export' && (
        <div className="space-y-3">
          <p className="text-[#7A6A60]">Download the data as CSV files.</p>
          <div className="flex flex-wrap gap-2">
            {['prayers', 'submissions', 'feedback', 'reports'].map((table) => (
              <a key={table} href={`/api/admin/export?table=${table}`}>
                <Button
                  variant="outline"
                  className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-semibold"
                >
                  Export {table}
                </Button>
              </a>
            ))}
          </div>
        </div>
      )}

      {tab === 'Audit log' && (
        <div className="space-y-2">
          {auditLog.data?.length === 0 && <p className="text-[#7A6A60]">Nothing logged yet.</p>}
          {auditLog.data?.map((entry) => (
            <div key={entry.id} className="text-sm text-[#5A4A42] border-b border-[#F0E4D3] pb-2">
              <span className="font-bold">{entry.action}</span> — {entry.detail} ·{' '}
              {formatDate(entry.created_at)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ScheduleManager() {
  const [month, setMonth] = useState('2026-12');
  const [date, setDate] = useState('');
  const [prayerId, setPrayerId] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const schedule = useQuery<ScheduleRow[]>({
    queryKey: ['admin-schedule', month],
    queryFn: async () => {
      const res = await adminFetch(`/api/admin/schedule?month=${month}`);
      if (!res.ok) throw new Error('Could not load schedule');
      const data = await res.json();
      return data.schedule;
    },
  });

  const prayers = useQuery<PrayerOption[]>({
    queryKey: ['admin-all-prayers'],
    queryFn: async () => {
      const res = await fetch('/api/prayers?perPage=50&sort=az');
      if (!res.ok) throw new Error('Could not load prayers');
      const data = await res.json();
      return data.prayers;
    },
  });

  const setDay = useMutation({
    mutationFn: async () => {
      const res = await adminFetch('/api/admin/schedule', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, prayerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update schedule');
    },
    onSuccess: () => {
      setMessage('Schedule updated.');
      queryClient.invalidateQueries({ queryKey: ['admin-schedule', month] });
    },
    onError: (error) =>
      setMessage(error instanceof Error ? error.message : 'Could not update schedule'),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-xl border-2 border-[#F0E4D3] w-48"
        />
      </div>

      <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 space-y-3">
        <p className="font-bold">Set a day&apos;s prayer</p>
        <div className="flex flex-wrap gap-2">
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border-2 border-[#F0E4D3] w-44"
          />
          <select
            value={prayerId}
            onChange={(e) => setPrayerId(e.target.value)}
            className="rounded-xl border-2 border-[#F0E4D3] bg-white px-3 py-2 flex-1 min-w-48"
          >
            <option value="">Pick a prayer...</option>
            {(prayers.data || []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <Button
            onClick={() => setDay.mutate()}
            disabled={!date || !prayerId || setDay.isPending}
            className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold"
          >
            Save
          </Button>
        </div>
        {message && <p className="text-sm font-semibold text-[#2C6E9B]">{message}</p>}
      </div>

      <div className="space-y-2">
        {(schedule.data || []).map((row) => (
          <div
            key={row.date}
            className="flex justify-between text-sm border-b border-[#F0E4D3] pb-1"
          >
            <span className="font-semibold">{row.date}</span>
            <span className="text-[#7A6A60]">{row.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
