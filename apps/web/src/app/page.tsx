import Link from 'next/link';
import { Sun, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmileSaveButtons, PrayerShareCard } from '@/components/PrayerActions';
import {
  getCategories,
  getDailyArchive,
  getDailyPrayer,
  getLatestPrayers,
  groupDaysByMonth,
  prettyDate,
  prettyMonth,
  todayInTz,
  type DailyPrayer,
} from '@/lib/prayers';
import { CHANNEL_URL, getLatestVideos, videoPath, videoThumbnail } from '@/lib/videos';
import { SITE_URL } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

// The homepage reads the database on every request, so a build never needs one.
export const dynamic = 'force-dynamic';

const HOME_FAQS = [
  {
    q: 'Is FunnyPrayer free to use?',
    a: 'Yes. FunnyPrayer is free to read, search, save and share. There is no cost and no account needed.',
  },
  {
    q: 'Is this a real prayer app or a joke?',
    a: "Both, in the best way. The prayers are genuine, short and honest, but written with warm, everyday humour. We never mock God, faith or anyone's beliefs.",
  },
  {
    q: 'Do I need an account?',
    a: 'No. You can read, search, smile and save prayers without signing in. Saved prayers are remembered on your device.',
  },
  {
    q: 'Can I send in my own prayer?',
    a: 'Yes — use the Submit a prayer page. A real person reviews every submission before it appears, to keep things kind and funny.',
  },
  {
    q: 'How is the daily prayer chosen?',
    a: 'Our small team schedules prayers in advance, one for each day of the year, so there is always something new to read.',
  },
  {
    q: 'Where can I read about privacy and cookies?',
    a: 'Our Privacy Policy explains in plain English what is stored on your device, what our server sees, and how cookies and any advertising are handled.',
  },
];

export default async function HomePage() {
  const prayer: DailyPrayer | null = await getDailyPrayer(todayInTz()).catch((error) => {
    console.error('Homepage daily prayer failed', error);
    return null;
  });
  const [categories, latestPrayers, videoList, dailyArchive] = await Promise.all([
    getCategories(),
    getLatestPrayers(4),
    getLatestVideos(8),
    getDailyArchive(365),
  ]);
  const dailyArchiveGroups = groupDaysByMonth(dailyArchive);

  // The site address comes from APP_URL/SITE_URL (funnyprayer.com in production).
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'FunnyPrayer',
      url: SITE_URL,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/prayers?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'FunnyPrayer',
      url: SITE_URL,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Headline */}
      <section className="text-center space-y-3 pt-4">
        <div className="flex justify-center">
          <Sun className="w-12 h-12 text-[#FFD54A]" />
        </div>
        <h1 className={`${HEADING_FONT} text-5xl md:text-6xl font-bold text-[#3A2E2A]`}>
          A little prayer, a little smile
        </h1>
        <p className="text-lg text-[#7A6A60] max-w-xl mx-auto">
          Short, funny, kind prayers for real life — the wifi, the coffee, the friend having a hard
          day.
        </p>
        <Link href="/today">
          <Button className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white text-lg font-bold px-8 py-6 mt-2">
            Read today&apos;s prayer <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </section>

      {/* Homepage feature tiles — Zone 2: key live sections get a visible link/tile */}
      <section className="grid grid-cols-2 md-grid-cols-4 gap-4 md:gap-6 mt-8">
        <Link href="/search">
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 hover:border-[#FFD54A] transition-colors">
            <h3 className="${HEADING_FONT} text-xl font-bold text-[#3A2E2A]">Search</h3>
            <p className="text-base text-[#7A6A60] mt-1">Find prayers by word or feeling</p>
          </div>
        </Link>
        <Link href="/submit">
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 hover:border-[#FFD54A] transition-colors">
            <h3 className="${HEADING_FONT} text-xl font-bold text-[#3A2E2A]">Submit</h3>
            <p className="text-base text-[#7A6A60] mt-1">Share your own prayer</p>
          </div>
        </Link>
        <Link href="/categories">
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 hover:border-[#FFD54A] transition-colors">
            <h3 className="${HEADING_FONT} text-xl font-bold text-[#3A2E2A]">Moods</h3>
            <p className="text-base text-[#7A6A60] mt-1">Browse by how you feel</p>
          </div>
        </Link>
        <Link href="/videos">
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-6 hover:border-[#FFD54A] transition-colors">
            <h3 className="${HEADING_FONT} text-xl font-bold text-[#3A2E2A]">Videos</h3>
            <p className="text-base text-[#7A6A60] mt-1">Watch funny prayer videos</p>
          </div>
        </Link>
        <Link href="/journal">
          <div className="rounded-2xl bg-white border-2 border-[#FFD54A] p-6 hover:border-[#FFD54A] transition-colors">
            <h3 className="${HEADING_FONT} text-xl font-bold text-[#3A2E2A]">📔 My Prayer Journal</h3>
            <p className="text-base text-[#7A6A60] mt-1">Write reflections & gratitude</p>
          </div>
        </Link>
      </section>

      {/* Today's prayer */}
      <section>
        {!prayer ? (
          <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center">
            <p className="font-bold text-[#3A2E2A]">No prayer today yet.</p>
            <p className="text-[#7A6A60] mt-1">
              Please check back soon — the kettle is still boiling.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white border-2 border-[#FFD54A] shadow-sm p-6 md:p-10 space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2C6E9B] uppercase tracking-wide">
              <Sparkles className="w-4 h-4" /> Today&apos;s prayer
            </div>
            <h2 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>{prayer.title}</h2>
            <p className="text-lg leading-relaxed text-[#3A2E2A] whitespace-pre-line">
              {prayer.body}
            </p>
            {prayer.author_display && <p className="text-[#7A6A60]">— {prayer.author_display}</p>}
            <SmileSaveButtons
              prayerId={prayer.id}
              slug={prayer.slug}
              thanksCount={prayer.thanks_count}
            />
            <PrayerShareCard
              title={prayer.title}
              body={prayer.body}
              category={prayer.category}
              author={prayer.author_display}
            />
            <Link
              href={`/prayer/${prayer.slug}`}
              className="inline-block text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Open today&apos;s prayer page
            </Link>
          </div>
        )}
      </section>

      {/* Latest videos — only appears once at least one video is synced */}
      {videoList.length > 0 && (
        <section className="space-y-4">
          <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
            Latest Funny Prayer Videos
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {videoList.map((video) => (
              <Link
                key={video.video_id}
                href={videoPath(video)}
                className="block w-[150px] shrink-0 space-y-1"
              >
                <span
                  className="relative block w-full overflow-hidden rounded-2xl border-2 border-[#F0E4D3] hover:border-[#FFD54A] bg-black"
                  style={{ aspectRatio: '9 / 16' }}
                >
                  <img
                    src={videoThumbnail(video)}
                    alt={video.title}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="block text-sm font-semibold text-[#3A2E2A] line-clamp-2">
                  {video.title}
                </span>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Link
              href="/videos"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              See all videos
            </Link>
            <Link
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-bold px-4 py-2 text-sm hover:bg-[#EAF4FB]"
            >
              Subscribe on YouTube
            </Link>
          </div>
        </section>
      )}

      {/* Category links, rendered on the server so crawlers see them */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>Pick a mood</h2>
          <Link
            href="/categories"
            className="text-[#2C6E9B] font-semibold underline underline-offset-4"
          >
            See all categories
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
            >
              {cat.emoji} {cat.name} · {cat.prayer_count}
            </Link>
          ))}
        </div>
      </section>

      {/* Newest prayers as real links */}
      {latestPrayers.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
              Fresh from the prayer box
            </h2>
            <Link
              href="/prayers"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Browse all prayers
            </Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {latestPrayers.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/prayer/${p.slug}`}
                  className="block h-full rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 hover:border-[#FFD54A]"
                >
                  <span className={`${HEADING_FONT} block text-xl font-bold text-[#3A2E2A]`}>
                    {p.title}
                  </span>
                  <span className="mt-1 block text-sm text-[#7A6A60] line-clamp-2">{p.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Every daily page, grouped by month inside a collapsed list. The links are
          in the server HTML, so the whole archive is one hop from the homepage. */}
      {dailyArchiveGroups.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
              Daily prayer archive
            </h2>
            <Link
              href="/day-archive"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Open the archive page
            </Link>
          </div>
          <details className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 md:p-6">
            <summary className="cursor-pointer font-bold text-[#3A2E2A]">
              Browse all {dailyArchive.length} daily prayers
            </summary>
            <div className="mt-4 space-y-5">
              {dailyArchiveGroups.map((group) => (
                <div key={group.month}>
                  <h3 className="font-bold text-[#2C6E9B]">{prettyMonth(group.month)}</h3>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {group.days.map((day) => (
                      <li key={day.date}>
                        <Link
                          href={`/day/${day.date}`}
                          aria-label={prettyDate(day.date)}
                          title={day.title}
                          className="font-semibold text-[#2C6E9B] hover:underline underline-offset-4"
                        >
                          {Number(day.date.slice(8))}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </section>
      )}

      {/* Editorial content — plain text that is part of the HTML the server sends,
          so readers and crawlers that do not run JavaScript still see it. */}
      <section className="space-y-6 text-[#3A2E2A] leading-relaxed">
        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          What is FunnyPrayer?
        </h2>
        <p>
          FunnyPrayer is a small, free collection of short prayers written with warmth and gentle
          humour — a little prayer, a little smile. Each prayer takes an ordinary moment and turns
          it into something you can smile about and pray about: patience with the wifi, gratitude
          for a good coffee, courage for a difficult Monday, or a kind thought for a friend who is
          having a hard week. The prayers are short enough to read in a minute or two, and they are
          written to be family-friendly and respectful of God, of faith, and of everyone&apos;s
          beliefs. There is no account to create and nothing to pay — just a new prayer and a small
          smile, every day.
        </p>

        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          How to use FunnyPrayer
        </h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Start with today&apos;s prayer.</strong> The Today&apos;s prayer page shows one
            short prayer chosen for the day, and the archive lets you look back over past days.
          </li>
          <li>
            <strong>Browse by mood.</strong> Use the categories to find a prayer for how you feel
            right now — grateful, tired, hopeful, or in need of a little patience.
          </li>
          <li>
            <strong>Search for a moment.</strong> If something specific is on your mind, search the
            prayers for a word or a feeling and see what comes up.
          </li>
          <li>
            <strong>Save the ones you like.</strong> Tap Save on any prayer and it is remembered on
            your device, so you can find it again under Saved prayers — even without an account.
          </li>
          <li>
            <strong>Tap &quot;Made me smile&quot;.</strong> It is a small thank-you. The number
            beside it is the real count of taps from visitors; nothing is invented.
          </li>
        </ul>

        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          How to share a prayer
        </h2>
        <p>
          Every prayer can be passed on. Use &quot;Send to a friend&quot; to open your
          phone&apos;s own share sheet, or copy the link and paste it wherever you like. You can
          also make a prayer card — a simple image with the prayer on it — to send to someone as a
          small encouragement. Sharing takes a few seconds and works on phones, tablets and
          computers.
        </p>

        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          Family-friendly and respectful, always
        </h2>
        <p>
          FunnyPrayer is written to be read by anyone, of any age, anywhere in the world. Nothing
          here mocks God, faith or anyone&apos;s beliefs, and we do not use crude or unkind humour.
          If you send in your own prayer, a real person reads it before it appears, and anything
          rude or hurtful is left out.
        </p>

        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          A note on encouragement
        </h2>
        <p>
          FunnyPrayer is here to encourage, to lighten a moment and to remind you that you are not
          alone. It is not a replacement for your faith leader, for counselling, or for professional
          or medical help. If you are going through something hard, please also reach out to someone
          you trust or to a qualified professional.
        </p>

        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
          Frequently asked questions
        </h2>
        <div className="space-y-4">
          {HOME_FAQS.map((faq) => (
            <div key={faq.q} className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-5">
              <h3 className="font-bold text-[#3A2E2A]">{faq.q}</h3>
              <p className="text-[#5A4A42] mt-2">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
