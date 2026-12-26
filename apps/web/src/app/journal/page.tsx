'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useDailyStreak } from '@/utils/useSavedPrayers';
import { Button } from '@/components/ui/button';
import { RefreshCcw } from 'lucide-react';
import { useDeviceId } from '@/utils/useDeviceId';

const STORAGE_KEY = 'funnyprayer_journal_entries';
const MOOD_EMOJIS = ['😊', '🙏', '😢', '🎉', '☕', '🌤️', '📖', '🌟'];

export default function JournalPage() {
  const { streak, updateStreak } = useDailyStreak();
  const [entries, setEntries] = useState<Array<{
    id: number;
    date: string;
    reflection: string;
    gratitude: string[];
    mood: string;
  }>>(
    typeof window === 'undefined' ? [] : []
  );
  const [showPro, setShowPro] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({
    reflection: '',
    gratitude: ['', '', ''],
    mood: '',
  });
  const [error, setError] = useState<string | null>(null);

  // Read entries from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setEntries(parsed);
      }
    } catch {
      setEntries([]);
    }
  }, []);

  // Persist entries to localStorage on change
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // private mode or quota exceeded — silently keep going
    }
  }, [entries]);

  const saveEntry = () => {
    const { reflection, gratitude, mood } = form;
    const nonEmpty = gratitude.filter((g) => g.trim()).length;
    if (!reflection.trim() && nonEmpty === 0) {
      setError('Write a reflection or at least one thing you\'re grateful for.');
      return;
    }
    const newEntry = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      reflection: reflection.trim(),
      gratitude: gratitude.map((g) => g.trim()),
      mood: mood || '',
    };
    setEntries([newEntry, ...entries]);
    setForm({
      reflection: '',
      gratitude: ['', '', ''],
      mood: '',
    });
    setError(null);
    updateStreak(newEntry.id);
  };

  const deleteEntry = (id: number) => {
    setEntries(entries.filter((e) => e.id !== id));
  };

  const today = new Date().toISOString().split('T')[0];

  // Highlight entries from the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const isRecent = (e: typeof entries[0]) => {
    const eDate = new Date(e.date);
    return eDate >= sevenDaysAgo && eDate <= new Date(today);
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#3A2E2A]">
      {/* ← Home button */}
      <div className="border-b-2 border-[#F0E4D3] px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-[#2C6E9B] font-semibold underline underline-offset-4"
        >
          ← Home
        </Link>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Today's card */}
        <div className="rounded-2xl bg-white border-2 border-[#FFD54A] p-6 mb-8">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2C6E9B] uppercase tracking-wide">
            <span className="w-4 h-4">📖</span> Today's prayer
          </div>
          <Link
            href="/today"
            className="mt-2 block text-[#2C6E9B] font-medium hover:underline underline-offset-4"
          >
            Read today's prayer →
          </Link>
          <p className="mt-2 text-[#7A6A60] text-sm">
            {typeof window !== 'undefined'
              ? `For ${new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`
              : 'Read today\'s prayer.'}
          </p>
          <p className="mt-2 text-sm text-[#7A6A60]">
            Privacy note: Your journal stays on this device.
          </p>
        </div>

        {/* Journal form */}
        <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 mb-8">
          <h2 className="text-2xl font-bold text-[#3A2E2A] mb-4">
            My Prayer Journal
          </h2>

          {error && (
            <p className="text-red-600 text-sm mb-3">{error}</p>
          )}

          <div className="space-y-4">
            {/* Reflection */}
            <textarea
              placeholder="What's on your heart today? A short reflection..."
              value={form.reflection}
              onChange={(e) =>
                setForm((f) => ({ ...f, reflection: e.target.value }))
              }
              rows={3}
              className="w-full rounded-bg border border-[#F0E4D3] px-3 py-2 text-sm focus:outline-none focus:border-[#FFD54A]"
            />

            {/* Gratitude list - 3 lines */}
            <div className="grid grid-cols-2 gap-2">
              {['First', 'Second', 'Third'].map((label, i) => (
                <textarea
                  key={i}
                  placeholder="Things I'm grateful for..."
                  value={form.gratitude[i]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, gratitude: [...f.gratitude.slice(0, i), e.target.value, ...f.gratitude.slice(i + 1) ] }))
                  }
                  rows={1}
                  className="w-full rounded-bg border border-[#F0E4D3] px-3 py-2 text-sm focus:outline-none focus:border-[#FFD54A]"
                />
              ))}
            </div>
            <p className="text-xs text-[#7A6A60]">
              You can change the order later. Three things, any size.
            </p>

            {/* Mood emoji tiles */}
            <div className="grid grid-cols-4 gap-2">
              {MOOD_EMOJIS.map((emoji) => (
                <Button
                  key={emoji}
                  variant="ghost"
                  size="icon"
                  className={form.mood === emoji
                    ? 'border-[#FFD54A]'
                    : 'border-transparent'}
                  onClick={() => setForm((f) => ({ ...f, mood: emoji }))}
                >
                  {emoji}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={saveEntry}
            className="w-full bg-[#FFD54A] text-[#3A2E2A] font-bold py-3 rounded-md hover:bg-[#E6A817] transition-colors"
          >
            Save entry
          </Button>
        </div>

        {/* Daily streak */}
        {streak.currentStreak > 0 || streak.totalSaves > 0 && (
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 mb-8">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{streak.currentStreak}</span>
              <div>
                <p className="font-medium text-[#3A2E2A]">Current streak</p>
                <p className="text-[#7A6A60] text-sm">
                  {streak.currentStreak > 1 ? `${streak.currentStreak} days` : '1 day'}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[#7A6A60] text-sm">
              {lastSaveDescription(streak.lastSaveDate)}
            </p>
            <p className="mt-2 text-[#7A6A60] text-sm">
              Best: {streak.totalSaves} saves
            </p>
          </div>
        )}

        {/* Past entries list (newest first) */}
        {entries.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-[#3A2E2A] mb-4">Your entries</h2>
            <div className="space-y-3">
              {entries
                .sort((a, b) => b.date.localeCompare(a.date))
                .filter((e) => e.reflection.trim() || e.gratitude.some((g) => g.trim()))
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl bg-[#FFF6DC] border border-[#FFD54A] p-4"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{entry.mood || '📖'}</span>
                      <span className="text-sm text-[#7A6A60]">{entry.date}</span>
                    </div>
                    <p className="font-medium text-[#3A2E2A] line-clamp-2">
                      {entry.reflection || '—'}
                    </p>
                    {entry.gratitude.length > 0 && (
                      <p className="mt-2 text-sm text-[#7A6A60] line-clamp-3">
                        {entry.gratitude.map((g, i) => `${i + 1}. ${g}`).join('\n')}
                      </p>
                    )}
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="p-1"
                        onClick={() => setEditing(entry.id)}
                        aria-label="Edit entry"
                      >
                        ✏️
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="p-1"
                        onClick={() => deleteEntry(entry.id)}
                        aria-label="Delete entry"
                      >
                        🗑️
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Pro panel */}
        <div className="mt-8 pt-8 border-t-2 border-[#F0E4D3]">
          <Button
            variant="outline"
            onClick={() => setShowPro(!showPro)}
            className="w-full justify-center py-3"
          >
            Pro - coming soon
          </Button>
          {showPro && (
            <div className="mt-3 text-center text-sm text-[#7A6A60]">
              <p>Unlimited cloud journal / history</p>
              <p>Custom reminders</p>
              <p>Family share packs</p>
              <p className="mt-2">Coming soon — no payment required yet.</p>
            </div>
          )}
        </div>

        {/* Export section */}
        <div className="mt-8 pt-8 border-t-2 border-[#F0E4D3]">
          <h3 className="text-xl font-bold text-[#3A2E2A] mb-4">Export my journal</h3>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => exportJournal('json', entries)}
              className="flex-1 bg-[#FFD54A] text-[#3A2E2A] rounded-md py-2 hover:bg-[#E6A817] transition-colors"
            >
              Download JSON
            </Button>
            <Button
              onClick={() => exportJournal('text', entries)}
              className="flex-1 bg-white border border-[#F0E4D3] rounded-md py-2 text-[#3A2E2A] hover:bg-[#FFF6DC] transition-colors"
            >
              Download Text
            </Button>
          </div>
          {/* Share button - only on devices that support navigator.share */}
          {typeof navigator !== 'undefined' && navigator.share && (
            <Button
              onClick={() =>
                navigator
                  .share({
                    title: 'My Prayer Journal Entry',
                    text: `Check out my prayer journal entry from ${new Date().toLocaleDateString()}`,
                  })
                  .catch(() => {})
              }
              className="flex-1 bg-white border border-[#F0E4D3] rounded-md py-2 text-[#2C6E9B] hover:bg-[#EAF4FB] transition-colors"
            >
              Share entry
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}

function lastSaveDescription(date: string) {
  if (!date) return 'No saves yet.';
  const last = new Date(date);
  const today = new Date();
  const diffMs = today.getTime() - last.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Last save: today';
  if (diffDays === 1) return 'Last save: yesterday';
  return `Last save: ${diffDays} days ago`;
}

function exportJournal(format: 'json' | 'text', entries: Array<{
  id: number;
  date: string;
  reflection: string;
  gratitude: string[];
  mood: string;
}>) {
  const data = entries
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((e) => e.reflection.trim() || e.gratitude.some((g) => g.trim()));

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `funnyprayer-journal-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    const text = data
      .map((e) => {
        const lines = [`Date: ${e.date}`];
        if (e.reflection) lines.push(`Reflection: ${e.reflection}`);
        e.gratitude.forEach((g, i) => lines.push(`${i + 1}. ${g}`));
        if (e.mood) lines.push(`Mood: ${e.mood}`);
        return lines.join('\n');
      })
      .join('\n---\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `funnyprayer-journal-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}