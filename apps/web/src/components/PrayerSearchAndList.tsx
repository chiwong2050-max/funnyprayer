'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { isRudeSearch } from '@/lib/moderation';
import { HEADING_FONT } from '@/lib/theme';
import type { Category, PrayerListResult } from '@/lib/prayers';

type Prayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
};

type InitialParams = {
  search: string;
  category: string;
  sort: string;
  page: number;
};

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'az', label: 'A to Z' },
  { value: 'smiles', label: 'Most smiles' },
];

const PER_PAGE = 12;

// Friendly suggestions shown when a search finds nothing
const SEARCH_SUGGESTIONS = ['wifi', 'coffee', 'patience', 'friends', 'sleep', 'rainy'];

export function PrayerSearchAndList({
  lockedCategory,
  categoryIntro,
  initialData,
  initialCategories,
  initialParams,
}: {
  lockedCategory?: string;
  categoryIntro?: string;
  initialData?: PrayerListResult;
  initialCategories?: Category[];
  initialParams?: InitialParams;
}) {
  const router = useRouter();
  const search = initialParams?.search ?? '';
  const category = lockedCategory || initialParams?.category || '';
  const sort = initialParams?.sort || 'newest';
  const page = initialParams?.page ?? 1;

  const [searchInput, setSearchInput] = useState(search);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Only reuse the server-rendered page for the exact URL it was rendered for.
  const matchesInitial =
    !!initialParams &&
    initialParams.search === search &&
    initialParams.category === category &&
    initialParams.sort === sort &&
    initialParams.page === page;

  const categories = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Could not load categories');
      const data = await res.json();
      return data.categories;
    },
    initialData: initialCategories,
  });

  const prayers = useQuery<PrayerListResult>({
    queryKey: ['prayers', search, category, sort, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), perPage: String(PER_PAGE), sort });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const res = await fetch(`/api/prayers?${params.toString()}`);
      if (!res.ok) throw new Error('Could not load prayers');
      return res.json();
    },
    initialData: matchesInitial ? initialData : undefined,
  });

  const updateParams = (changes: Record<string, string>) => {
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    if (!lockedCategory && category) next.set('category', category);
    if (sort) next.set('sort', sort);
    if (page > 1) next.set('page', String(page));
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!('page' in changes)) next.delete('page');
    const basePath = lockedCategory ? `/category/${lockedCategory}` : '/prayers';
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const runSearch = () => updateParams({ search: searchInput.trim() });

  // Voice search: fills the box only, never runs the search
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
    recognition.maxAlternatives = 1;
    setListening(true);
    recognition.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript;
      setSearchInput(spoken);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const total = prayers.data?.total ?? 0;
  const totalPages = prayers.data?.totalPages ?? 1;
  const rudeSearch = search.length > 0 && isRudeSearch(search);
  const emptyMessage = rudeSearch
    ? 'We keep things family-friendly here. Try one of these instead:'
    : 'Try one of these instead:';
  const showEmptyState = !prayers.isLoading && !prayers.isError && total === 0;
  const resultsHeading = `${total} prayer${total === 1 ? '' : 's'} found`;

  return (
    <div className="space-y-6">
      {categoryIntro && <p className="text-[#5A4A42] text-lg">{categoryIntro}</p>}

      {/* Search row: visible Search button + mic that only fills the box */}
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
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>
        </div>
        <Button
          onClick={runSearch}
          className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold shrink-0"
        >
          <Search className="w-4 h-4 mr-2" /> Search
        </Button>
      </div>
      {listening && (
        <p className="text-sm text-[#2C6E9B] font-semibold">
          Listening... speak now, then press Search.
        </p>
      )}

      {/* Category filter (hidden when the category is locked, e.g. on /category/[slug]) */}
      {!lockedCategory && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateParams({ category: '' })}
            className={`rounded-full px-4 py-2 text-base font-semibold min-h-[44px] min-w-[44px] border-2 ${!category ? 'bg-[#FFD54A] border-[#FFD54A] text-[#3A2E2A]' : 'bg-white border-[#F0E4D3] text-[#7A6A60]'}`}
          >
            All
          </button>
          {(categories.data || []).map((cat) => (
            <button
              key={cat.slug}
              onClick={() => updateParams({ category: cat.slug })}
              className={`rounded-full px-4 py-2 text-base font-semibold min-h-[44px] min-w-[44px] border-2 ${category === cat.slug ? 'bg-[#FFD54A] border-[#FFD54A] text-[#3A2E2A]' : 'bg-white border-[#F0E4D3] text-[#7A6A60]'}`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Sort */}
      <div className="flex gap-2 items-center">
        <span className="text-base text-[#7A6A60] font-semibold">Sort:</span>
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => updateParams({ sort: s.value })}
            className={`text-base font-semibold rounded-full px-4 py-2 min-h-[44px] min-w-[44px] ${sort === s.value ? 'bg-[#4FA3D9] text-white' : 'text-[#2C6E9B] hover:bg-[#EAF4FB]'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {prayers.isLoading ? (
        <p className="text-[#7A6A60]">Finding prayers...</p>
      ) : prayers.isError ? (
        <p className="text-red-600 font-semibold">Could not load prayers. Please try again.</p>
      ) : showEmptyState ? (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center space-y-3">
          <p className="font-bold text-[#3A2E2A]">No matches.</p>
          <p className="text-[#7A6A60]">{emptyMessage}</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {SEARCH_SUGGESTIONS.map((word) => (
              <button
                key={word}
                onClick={() => {
                  setSearchInput(word);
                  updateParams({ search: word });
                }}
                className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 text-base font-semibold min-h-[44px] min-w-[44px] text-[#2C6E9B] hover:bg-[#EAF4FB]"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="text-[#7A6A60] font-semibold">{resultsHeading}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {prayers.data!.prayers.map((prayer: Prayer) => (
              <div
                key={prayer.id}
                className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-5 space-y-3"
              >
                <Link href={`/prayer/${prayer.slug}`}>
                  <h2
                    className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] hover:text-[#D95A3C]`}
                  >
                    {prayer.title}
                  </h2>
                </Link>
                <p className="text-[#5A4A42] line-clamp-3">{prayer.body}</p>
                <SmileSaveButtons
                  prayerId={prayer.id}
                  slug={prayer.slug}
                  thanksCount={prayer.thanks_count}
                />
              </div>
            ))}
          </div>

          {/* Real page numbers */}
          {totalPages > 1 && (
            <div className="flex flex-wrap gap-2 justify-center pt-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => updateParams({ page: String(pageNum) })}
                  className={`w-10 h-10 rounded-full font-bold ${pageNum === page ? 'bg-[#F4795B] text-white' : 'bg-white border-2 border-[#F0E4D3] text-[#7A6A60]'}`}
                >
                  {pageNum}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
