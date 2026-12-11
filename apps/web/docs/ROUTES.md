# Routes

## Pages

| Route | What it does |
|---|---|
| `/` | Home: today's prayer in a large card (Share, Made me smile, Save), category chips, "Read today's prayer" button. |
| `/today` | Today's prayer, server-rendered with the real text, previous/next day links, "Read another random one", "Save today's prayer". |
| `/day/[yyyy-mm-dd]` | Daily archive: the prayer scheduled for that date (server-rendered), previous/next links, random button. Future dates beyond tomorrow are not public. |
| `/day-archive` | List of the last 60 days with links to each day's page. |
| `/prayers` | Browse: search box with visible Search button and mic (fills the box only), category filter, sort Newest / A to Z / Most smiles, total count, real page numbers (12 per page). |
| `/categories` | All categories with real prayer counts. |
| `/category/[slug]` | One category: plain intro, search with Search button and mic, sort, total count, page numbers. |
| `/prayer/[slug]` | One prayer (server-rendered): full text, category, share card maker (1080×1350 / 1080×1920), "Send to a friend", related prayers, Open Graph preview, Article JSON-LD. |
| `/submit` | Submit a prayer: title, prayer (800 chars with counter), category, optional nickname, rules panel, honeypot, rate limit (5/day). Goes to the review queue. |
| `/send` | Send to a friend: builds a friendly message with a link, uses the phone share sheet, copy fallback. |
| `/saved` | Saved prayers on this device (random device id, no account). |
| `/search` | Simple search page (visible Search button, mic fills the box only). |
| `/about`, `/faq`, `/terms`, `/privacy`, `/contact`, `/report` | Plain, honest pages. |
| `/admin` | Admin: review submissions (approve, edit, hide), manage the daily schedule, read reports and feedback, export CSV, audit log. |
| `/embed` | Embeddable page: today's prayer with no header or footer, made for iframes. |
| `/feed.xml` | RSS feed of the last 30 daily prayers. |
| `/robots.txt`, `/sitemap.xml` | Generated automatically; admin and API paths are excluded. |

Every page (except `/embed`) has a footer with a "Report a problem / Suggest an idea" form, stored in the database for admins.

## API routes

| Route | Method | What it does |
|---|---|---|
| `/api/prayers` | GET | List published prayers. Query: `search`, `category`, `sort` (newest/az/smiles), `page`, `perPage`. Returns `{ prayers, total, page, perPage, totalPages }`. |
| `/api/prayers` | POST | Visitor submission. Body: `title`, `body` (max 800), `category`, `author_display?`, `deviceId`, `website` (honeypot). Rate limit 5/day, rude-word and spam check flags for review. Creates a `pending` prayer. |
| `/api/prayers/[slug]` | GET | One published prayer + up to 3 related prayers in the same category. |
| `/api/prayers/[slug]/smile` | POST | Adds 1 to the real `thanks_count` ("Made me smile"). |
| `/api/prayers/random` | GET | A random published prayer (for "Read another random one"). |
| `/api/daily` | GET | Today's prayer (or `?date=yyyy-mm-dd`) from `daily_schedule`. |
| `/api/categories` | GET | All categories with published prayer counts. |
| `/api/saved` | GET | Saved prayers for a device. Query: `deviceId`. |
| `/api/saved` | POST | Save or unsave. Body: `deviceId`, `prayerId`, `action` (`save`/`remove`). |
| `/api/feedback` | POST | "Report a problem / Suggest an idea" and Contact form. |
| `/api/reports` | POST | Report a prayer. Body: `prayerId`, `reason`, `note?`, `website` (honeypot). |
| `/api/og/[slug]` | GET | Small cached SVG Open Graph preview image (title + first line). |
| `/api/admin/submissions` | GET | Visitor prayers waiting for review. Query: `status` (default `pending`). |
| `/api/admin/submissions` | PATCH | Approve or hide a submission. Body: `id`, `action` (`approve`/`hide`), optional edits. |
| `/api/admin/schedule` | GET | Daily schedule. Query: `month` (yyyy-mm), or latest 31 days. |
| `/api/admin/schedule` | PUT | Set one day's prayer (admin override). Body: `date`, `prayerId`. |
| `/api/admin/reports` | GET | All prayer reports. |
| `/api/admin/reports` | PATCH | Mark a report resolved. Body: `id`. |
| `/api/admin/feedback` | GET | All feedback messages. |
| `/api/admin/feedback` | PATCH | Mark feedback read/done. Body: `id`, `status`. |
| `/api/admin/export` | GET | CSV download. Query: `table` (`prayers`/`submissions`/`feedback`/`reports`). |
| `/api/admin/audit-log` | GET | Recent admin actions. |

## Database tables

`categories`, `prayers`, `prayer_reports`, `feedback`, `saved_prayers`, `daily_schedule`, `audit_log`, `newsletter_signups`.
