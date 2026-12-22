import sql from '@/app/api/utils/sql';

// Server-side data helpers for the daily prayer system and prayer pages.
// All business logic that screens need on the server lives here.

export const DAILY_TIMEZONE = process.env.DAILY_TIMEZONE || 'UTC';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Today's date (yyyy-mm-dd) in the app's timezone. */
export function todayInTz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: DAILY_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Pure date math — no Date objects, so server and client always agree. */
export function shiftDateString(date: string, days: number): string {
  const parts = date.split('-').map(Number);
  let y = parts[0];
  let m = parts[1];
  let d = parts[2];
  const daysInMonth = (yy: number, mm: number) => {
    const leap = yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0);
    const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return lengths[mm - 1];
  };
  d += days;
  while (d > daysInMonth(y, m)) {
    d -= daysInMonth(y, m);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  while (d < 1) {
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    d += daysInMonth(y, m);
  }
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function tomorrowInTz(): string {
  return shiftDateString(todayInTz(), 1);
}

/** Future dates beyond tomorrow are not public. */
export function isPubliclyVisible(date: string): boolean {
  return date <= tomorrowInTz();
}

/** "9 December 2026" from "2026-12-09". */
export function prettyDate(date: string): string {
  const parts = date.split('-').map(Number);
  return `${parts[2]} ${MONTH_NAMES[parts[1] - 1]} ${parts[0]}`;
}

/** "December 2026" from "2026-12". */
export function prettyMonth(month: string): string {
  const parts = month.split('-').map(Number);
  return `${MONTH_NAMES[parts[1] - 1]} ${parts[0]}`;
}

/** The first line of a prayer, for descriptions and previews. */
export function firstLine(text: string): string {
  const line = (text || '').split('\n')[0].trim();
  return line.length > 160 ? `${line.slice(0, 157)}...` : line;
}

/**
 * A meta description for a prayer: the title plus the body on one line,
 * trimmed to about 150-155 characters at a word boundary.
 */
export function prayerDescription(title: string, body: string): string {
  const MAX = 155;
  const text = `${title}: ${(body || '').replace(/\s+/g, ' ').trim()}`.trim();
  if (text.length <= MAX) return text;
  const clipped = text.slice(0, MAX - 3);
  const lastSpace = clipped.lastIndexOf(' ');
  const base = lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped;
  return `${base.replace(/[\s,;:.!?-]+$/, '')}...`;
}

export type DailyPrayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
  date: string;
  youtube_video_id: string | null;
};

export async function getDailyPrayer(date: string): Promise<DailyPrayer | null> {
  try {
    const rows = await sql`
      SELECT p.id, p.slug, p.title, p.body, p.category, p.author_display, p.thanks_count, s.date::text AS date, p.youtube_video_id
      FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
      WHERE s.date = ${date} AND p.status = 'published'`;
    return (rows[0] as DailyPrayer | undefined) ?? null;
  } catch (error) {
    // A dev database may not have the video column yet — fall back without it.
    console.error('getDailyPrayer failed, retrying without the video column', error);
    const rows = await sql`
      SELECT p.id, p.slug, p.title, p.body, p.category, p.author_display, p.thanks_count, s.date::text AS date
      FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
      WHERE s.date = ${date} AND p.status = 'published'`;
    const prayer = (rows[0] as DailyPrayer | undefined) ?? null;
    return prayer ? { ...prayer, youtube_video_id: null } : null;
  }
}

export type DailyArchiveDay = { date: string; title: string };

/**
 * Every public daily page, newest first. Mirrors the /day entries in the
 * sitemap so the homepage and /day-archive can link all of them.
 */
export async function getDailyArchive(limit = 365): Promise<DailyArchiveDay[]> {
  try {
    const rows = await sql`
      SELECT s.date::text AS date, p.title
      FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
      WHERE s.date <= ${todayInTz()} AND p.status = 'published'
      ORDER BY s.date DESC LIMIT ${limit}`;
    return rows as DailyArchiveDay[];
  } catch (error) {
    console.error('getDailyArchive failed', error);
    return [];
  }
}

/** Group daily archive rows by yyyy-mm, keeping the newest month first. */
export function groupDaysByMonth(
  days: DailyArchiveDay[]
): { month: string; days: DailyArchiveDay[] }[] {
  const groups: { month: string; days: DailyArchiveDay[] }[] = [];
  for (const day of days) {
    const month = day.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.days.push(day);
    else groups.push({ month, days: [day] });
  }
  return groups;
}

export type Prayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
  created_at: string;
  youtube_video_id: string | null;
};

export async function getPrayerBySlug(slug: string): Promise<Prayer | null> {
  try {
    const rows = await sql`
      SELECT id, slug, title, body, category, author_display, thanks_count, created_at, youtube_video_id
      FROM prayers WHERE slug = ${slug} AND status = 'published'`;
    return (rows[0] as Prayer | undefined) ?? null;
  } catch (error) {
    // A dev database may not have the video column yet — fall back without it.
    console.error('getPrayerBySlug failed, retrying without the video column', error);
    const rows = await sql`
      SELECT id, slug, title, body, category, author_display, thanks_count, created_at
      FROM prayers WHERE slug = ${slug} AND status = 'published'`;
    const prayer = (rows[0] as Prayer | undefined) ?? null;
    return prayer ? { ...prayer, youtube_video_id: null } : null;
  }
}

export async function getRelatedPrayers(category: string, excludeId: number, limit = 3) {
  return sql`
    SELECT slug, title FROM prayers
    WHERE status = 'published' AND category = ${category} AND id != ${excludeId}
    ORDER BY thanks_count DESC, created_at DESC LIMIT ${limit}`;
}

export async function getCategoryBySlug(slug: string) {
  const rows = await sql`SELECT slug, name, emoji FROM categories WHERE slug = ${slug}`;
  return rows[0] ?? null;
}

export type Category = {
  slug: string;
  name: string;
  emoji: string;
  prayer_count: number;
};

/** All categories with the number of published prayers in each. */
export async function getCategories(): Promise<Category[]> {
  try {
    const rows = await sql`
      SELECT c.slug, c.name, c.emoji, count(p.id)::int AS prayer_count
      FROM categories c
      LEFT JOIN prayers p ON p.category = c.slug AND p.status = 'published'
      GROUP BY c.slug, c.name, c.emoji, c.sort
      ORDER BY c.sort`;
    return rows as Category[];
  } catch (error) {
    console.error('getCategories failed', error);
    return [];
  }
}

export type PrayerListItem = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
  created_at: string;
};

export type PrayerListResult = {
  prayers: PrayerListItem[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

type PrayerListOptions = {
  search?: string;
  category?: string;
  sort?: string;
  page?: number;
  perPage?: number;
};

/**
 * Published prayers, filtered and paged the same way as /api/prayers.
 * Returns an empty page if the database is unavailable rather than crashing the page.
 */
export async function getPublishedPrayers({
  search = '',
  category = '',
  sort = 'newest',
  page = 1,
  perPage = 12,
}: PrayerListOptions = {}): Promise<PrayerListResult> {
  const safePage = Math.max(1, page);
  const safePerPage = Math.min(50, Math.max(1, perPage));
  try {
    const where: string[] = ["status = 'published'"];
    const values: (string | number)[] = [];

    if (search) {
      values.push(`%${search}%`);
      where.push(`(title ILIKE $${values.length} OR body ILIKE $${values.length})`);
    }
    if (category) {
      values.push(category);
      where.push(`category = $${values.length}`);
    }

    const orderBy =
      sort === 'az'
        ? 'title ASC'
        : sort === 'smiles'
          ? 'thanks_count DESC, created_at DESC'
          : 'created_at DESC';

    const whereSql = where.join(' AND ');
    const countRows = await sql(
      `SELECT count(*)::int AS total FROM prayers WHERE ${whereSql}`,
      values
    );
    const total = countRows[0]?.total ?? 0;

    values.push(safePerPage, (safePage - 1) * safePerPage);
    const rows = await sql(
      `SELECT id, slug, title, body, category, author_display, thanks_count, created_at
       FROM prayers WHERE ${whereSql} ORDER BY ${orderBy} LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );

    return {
      prayers: rows as PrayerListItem[],
      total,
      page: safePage,
      perPage: safePerPage,
      totalPages: Math.max(1, Math.ceil(total / safePerPage)),
    };
  } catch (error) {
    console.error('getPublishedPrayers failed', error);
    return { prayers: [], total: 0, page: safePage, perPage: safePerPage, totalPages: 1 };
  }
}

/** The newest published prayers, for the homepage. */
export async function getLatestPrayers(limit = 4): Promise<PrayerListItem[]> {
  try {
    const rows = await sql`
      SELECT id, slug, title, body, category, author_display, thanks_count, created_at
      FROM prayers WHERE status = 'published'
      ORDER BY created_at DESC LIMIT ${limit}`;
    return rows as PrayerListItem[];
  } catch (error) {
    console.error('getLatestPrayers failed', error);
    return [];
  }
}
