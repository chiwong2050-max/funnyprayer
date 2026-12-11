'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { HEADING_FONT } from '@/lib/theme';

type Prayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
};

/** Simple search page with a visible Search button and a mic that only fills the box. */
export default function SearchPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [listening, setListening] = useState(false);

  const results = useQuery<{ prayers: Prayer[]; total: number }>({
    queryKey: ['search', search],
    queryFn: async () => {
      const params = new URLSearchParams({ search, perPage: '12' });
      const res = await fetch(`/api/prayers?${params.toString()}`);
      if (!res.ok) throw new Error('Could not search');
      return res.json();
    },
    enabled: !!search,
  });

  const runSearch = () => setSearch(searchInput.trim());

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(
        'Sorry, voice search is not supported in this browser. Please type your words instead.'
      );
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event: any) => {
      setSearchInput(event.results[0][0].transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Search prayers</h1>

      <div className="flex flex-col md:flex-row gap-2">
        <div className="flex-1 flex gap-2">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            placeholder="Search for wifi, coffee, patience..."
            className="rounded-full border-2 border-[#F0E4D3] bg-white"
            aria-label="Search prayers"
          />
          <Button
            onClick={startListening}
            variant="outline"
            className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] shrink-0"
            aria-label="Search by voice"
          >
            🎤
          </Button>
        </div>
        <Button
          onClick={runSearch}
          className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold shrink-0"
        >
          Search
        </Button>
      </div>
      {listening && (
        <p className="text-sm text-[#2C6E9B] font-semibold">
          Listening... speak now, then press Search.
        </p>
      )}

      {search && results.isLoading && <p className="text-[#7A6A60]">Searching...</p>}
      {search && results.isError && (
        <p className="text-red-600 font-semibold">Could not search. Please try again.</p>
      )}
      {search && !results.isLoading && results.data?.total === 0 && (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center">
          <p className="font-bold">No prayers found for &quot;{search}&quot;.</p>
          <p className="text-[#7A6A60] mt-1">Try a different word.</p>
        </div>
      )}
      {results.data && results.data.total > 0 && (
        <>
          <p className="text-[#7A6A60] font-semibold">
            {results.data.total} prayer{results.data.total === 1 ? '' : 's'} found
          </p>
          <div className="space-y-4">
            {results.data.prayers.map((prayer) => (
              <div
                key={prayer.id}
                className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-5 space-y-3"
              >
                <Link href={`/prayer/${prayer.slug}`} className="block">
                  <h2
                    className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] hover:text-[#D95A3C]`}
                  >
                    {prayer.title}
                  </h2>
                </Link>
                <p className="text-[#5A4A42]">{prayer.body}</p>
                <SmileSaveButtons
                  prayerId={prayer.id}
                  slug={prayer.slug}
                  thanksCount={prayer.thanks_count}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
