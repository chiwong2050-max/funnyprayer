-- FunnyPrayer schema + seed
-- Run once on an empty PostgreSQL database: psql $DATABASE_URL -f docs/schema.sql

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE prayers (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL CHECK (char_length(body) <= 800),
  category TEXT NOT NULL REFERENCES categories(slug),
  author_display TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','hidden')),
  is_daily BOOLEAN NOT NULL DEFAULT false,
  daily_date DATE,
  source TEXT NOT NULL DEFAULT 'editor' CHECK (source IN ('editor','visitor')),
  thanks_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitter_device TEXT,
  flagged BOOLEAN NOT NULL DEFAULT false,
  moderation_note TEXT
);
CREATE INDEX idx_prayers_status_category ON prayers(status, category);
CREATE INDEX idx_prayers_created_at ON prayers(created_at DESC);

CREATE TABLE prayer_reports (
  id SERIAL PRIMARY KEY,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id),
  reason TEXT NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE feedback (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'problem' CHECK (type IN ('problem','idea')),
  message TEXT NOT NULL,
  email TEXT,
  page TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','done')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE saved_prayers (
  id SERIAL PRIMARY KEY,
  device_id TEXT NOT NULL,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, prayer_id)
);

CREATE TABLE daily_schedule (
  date DATE PRIMARY KEY,
  prayer_id INTEGER NOT NULL REFERENCES prayers(id)
);

CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  actor TEXT NOT NULL DEFAULT 'admin',
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE newsletter_signups (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categories
INSERT INTO categories (slug, name, emoji, sort) VALUES
  ('morning-laughs', 'Morning laughs', '🌅', 1),
  ('patience', 'Patience', '🕊️', 2),
  ('gratitude', 'Gratitude', '💛', 3),
  ('family', 'Family', '🏡', 4),
  ('friends', 'Friends', '🤝', 5),
  ('work-and-school', 'Work and school', '💼', 6),
  ('food', 'Food', '☕', 7),
  ('travel', 'Travel', '🚗', 8),
  ('pets', 'Pets', '🐾', 9),
  ('rainy-days', 'Rainy days', '☔', 10),
  ('encouragement', 'Encouragement', '🌱', 11),
  ('good-night', 'Good night', '🌙', 12);

--
-- PostgreSQL database dump
--




--
-- Data for Name: prayers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (1, 'a-prayer-for-the-alarm-clock', 'A Prayer for the Alarm Clock', 'Dear God, thank you for this new day. Please help me greet my alarm with a little less drama than yesterday — it was only doing its job. Give me strength for the cold floor, wisdom with the snooze button, and mercy for my hair. May the coffee be strong and the morning be gentle. Amen.', 'morning-laughs', 'A grateful early bird', 'published', false, NULL, 'editor', 12, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (2, 'the-snooze-button-litany', 'The Snooze Button Litany', 'Lord, I have hit snooze three times, which I believe is a personal record. Forgive my negotiations with the clock. Help me rise with good humour, find both slippers on the first try, and remember that your mercies are new every morning — even the mornings that start at 7:29 and 59 seconds. Amen.', 'morning-laughs', NULL, 'published', false, NULL, 'editor', 8, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (3, 'a-prayer-for-bed-hair', 'A Prayer for Bed Hair', 'Dear God, you made the birds of the air without hairdressers, and they do fine. So I hand over my bed hair to you. If today I meet someone important, may I be remembered for kindness, not for the thing happening on top of my head. And thank you for hats. Amen.', 'morning-laughs', NULL, 'published', false, NULL, 'editor', 5, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (4, 'thank-you-for-morning-light', 'Thank You for the Morning Light', 'Thank you, God, for morning light — even the slice of it that came straight through the blinds I forgot to close and landed exactly on my eyelids at sunrise. You are persistent and your creation is bright. Help me start today grateful, squinting, and a little less dramatic. Amen.', 'morning-laughs', NULL, 'published', false, NULL, 'editor', 3, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (5, 'a-prayer-for-finding-my-other-sock', 'A Prayer for Finding My Other Sock', 'Dear God, I have one sock. Somewhere in this house is its partner, and I trust that you know where it is, even if the washing machine claims otherwise. Grant me patience with the laundry, joy in small reunions, and the wisdom to check inside the duvet cover. Amen.', 'morning-laughs', 'The Sock Loser', 'published', false, NULL, 'editor', 15, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (6, 'a-prayer-for-patience-with-the-wifi', 'A Prayer for Patience with the Wifi', 'Dear God, grant me patience with the wifi. The little wheel spins, and so does my temper. Help me remember that no video ever loaded because someone sighed at it. While I wait, teach me to breathe, to look out the window, and to be grateful I am not the router. Amen.', 'patience', NULL, 'published', false, NULL, 'editor', 27, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (7, 'a-prayer-for-the-loading-circle', 'A Prayer for the Loading Circle', 'Lord, the circle spins. It has spun for a while now. I have refreshed once, which I know you saw, and I am sorry. Give me the serenity to accept the things I cannot stream, courage to restart the router, and wisdom to know the difference. Amen.', 'patience', NULL, 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (8, 'a-prayer-for-the-slow-walker-ahead', 'A Prayer for the Slow Walker Ahead', 'Dear God, the person in front of me is walking slowly, and I am in no hurry that matters. Slow my feet and my thoughts to match. Remind me that everyone is on their own road today, and that arriving two minutes later with a kind heart beats arriving first with a grumpy one. Amen.', 'patience', NULL, 'published', false, NULL, 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (9, 'a-prayer-for-the-software-update-at-2-percent', 'A Prayer for the Software Update at 2%', 'Dear God, the update is at two percent and has been for some time. I am trying to be a patient person, and this is testing the plan. Help me put the phone down, trust the process, and remember that good things — and fully charged devices — take time. Amen.', 'patience', NULL, 'published', false, NULL, 'editor', 11, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (10, 'a-prayer-for-waiting-rooms', 'A Prayer for Waiting Rooms', 'Dear God, thank you for chairs, old magazines, and the strange peace of waiting rooms. Be with everyone here and the people they are waiting for. Help me say something kind to a stranger, and help the vending machine behave. Amen.', 'patience', NULL, 'published', false, NULL, 'editor', 4, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (11, 'a-prayer-of-thanks-for-good-coffee', 'A Prayer of Thanks for Good Coffee', 'Dear God, thank you for good coffee: warm, strong, and exactly what I needed. Thank you for whoever invented it, whoever poured it, and whoever decided mornings should come with a small kindness in a cup. Let me pass on at least one small kindness today too. Amen.', 'gratitude', NULL, 'published', false, NULL, 'editor', 22, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (12, 'a-prayer-of-thanks-for-the-parking-spot', 'A Prayer of Thanks for the Parking Spot', 'Dear God, thank you for the parking spot under the shady tree, close to the entrance, with time left on the meter. I know not every day works out this way, and I do not take it for granted. Help me leave the same spot for someone else now and then. Amen.', 'gratitude', NULL, 'published', false, NULL, 'editor', 7, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (13, 'a-prayer-of-thanks-for-warm-socks', 'A Prayer of Thanks for Warm Socks', 'Dear God, thank you for warm socks straight off the radiator. My toes are grateful and so is my whole mood. Remind me today that comfort is a gift, not a given, and help me notice the small warm things you scatter through ordinary days. Amen.', 'gratitude', NULL, 'published', false, NULL, 'editor', 10, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (14, 'a-prayer-of-thanks-for-an-empty-inbox', 'A Prayer of Thanks for an Empty Inbox', 'Dear God, the inbox is empty. Every message answered, every task filed. I know it will not last, and that is exactly why this moment is a gift. Thank you for finished things. Teach me to rest for one whole minute before I check it again. Amen.', 'gratitude', NULL, 'published', false, NULL, 'editor', 5, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (15, 'a-prayer-of-thanks-for-the-last-biscuit', 'A Prayer of Thanks for the Last Biscuit', 'Dear God, there was one biscuit left and, somehow, it was mine. I do not know if this is what grace means, but it feels close. Thank you for small surprises. Help me share the next one, and help my family never read this prayer. Amen.', 'gratitude', NULL, 'published', false, NULL, 'editor', 18, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (16, 'a-prayer-for-the-dishwasher-unloader', 'A Prayer for the Dishwasher Unloader', 'Dear God, bless the person who unloads the dishwasher without being asked. In this house, that is practically a miracle. Give us all such quiet generosity, and help whoever stacked it last to close their eyes and let it go. Amen.', 'family', NULL, 'published', false, NULL, 'editor', 13, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (17, 'a-prayer-for-parents-at-bedtime-round-three', 'A Prayer for Parents at Bedtime (Round Three)', 'Dear God, the small one is up again. This is round three, and my patience went to bed an hour ago. Give me a soft voice, a good hug, and the wisdom to know which worries are big and which just need a glass of water. Thank you for bedtime stories and second chances. Amen.', 'family', 'One tired parent', 'published', false, NULL, 'editor', 16, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (18, 'a-prayer-for-the-family-group-chat', 'A Prayer for the Family Group Chat', 'Dear God, thank you for the family group chat: forty-one messages, one question answered, two photos of the dog, and a video I cannot unsee. Keep us laughing, keep us gentle, and help us remember that behind every typo is someone who loves us. Amen.', 'family', NULL, 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (19, 'a-prayer-for-the-teenagers-bedroom-door', 'A Prayer for the Teenager''s Bedroom Door', 'Dear God, the bedroom door is closed, and I have learned that closed doors can mean rest, or music, or a heart that needs a little space. Thank you for teenagers. Give me patience to knock, grace to wait, and joy when the door opens. Amen.', 'family', NULL, 'published', false, NULL, 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (20, 'a-prayer-for-sunday-lunch-peacemakers', 'A Prayer for Sunday Lunch Peacemakers', 'Dear God, as we gather for Sunday lunch, bless the peacemakers at the table — the ones who change the subject, pass the gravy, and laugh everyone back together. Make me one of them. And please, let the roast be better than the argument. Amen.', 'family', NULL, 'published', false, NULL, 'editor', 8, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (21, 'a-prayer-for-a-friend-having-a-hard-day', 'A Prayer for a Friend Having a Hard Day', 'Dear God, my friend is having a hard day, and I am too far away to hug them. Please sit with them in the traffic, in the waiting, in the heaviness. Remind them they are loved, that this day is not forever, and that someone out here is praying something silly and warm just for them. Amen.', 'friends', 'A friend who cares', 'published', false, NULL, 'editor', 31, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (22, 'a-prayer-for-the-friend-who-always-replies', 'A Prayer for the Friend Who Always Replies', 'Dear God, thank you for the friend who always replies — even to the voice note that rambled for four minutes. Thank you for people who make room for us in their day. Help me be that friend back, and help me finally answer my other messages. Amen.', 'friends', NULL, 'published', false, NULL, 'editor', 12, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (23, 'a-prayer-for-long-friendships', 'A Prayer for Long Friendships', 'Dear God, thank you for the friend I have known so long that we can say nothing for an hour and call it a good chat. Thank you for old jokes, shared memories, and the people who knew us before we figured ourselves out. Keep them close, and keep us kind. Amen.', 'friends', NULL, 'published', false, NULL, 'editor', 7, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (24, 'a-prayer-for-laughter-in-quiet-places', 'A Prayer for Laughter in Quiet Places', 'Dear God, you gave us joy, and sometimes joy sits next to us in the quietest moments and catches our eye. Thank you for the friend who makes me laugh at the worst possible time, and for the grace that covers us both. Please save our seats in the back row. Amen.', 'friends', NULL, 'published', false, NULL, 'editor', 10, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (25, 'a-prayer-for-new-friends', 'A Prayer for New Friends', 'Dear God, new friends are a little scary and a lot wonderful. Thank you for the person who laughed at my joke today and made the world feel less big. Give me courage to say hello again, and thank you for every friendship that started with something small. Amen.', 'friends', NULL, 'published', false, NULL, 'editor', 5, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (26, 'a-prayer-for-monday-mornings', 'A Prayer for Monday Mornings', 'Dear God, it is Monday, and I am up, dressed, and mostly awake. That counts for something. Be in my meetings, my emails, and my third coffee. Help me do good work, be kind to busy people, and remember that Friday is coming, in your time. Amen.', 'work-and-school', NULL, 'published', false, NULL, 'editor', 14, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (27, 'a-prayer-for-the-meeting-that-could-have-been-an-email', 'A Prayer for the Meeting That Could Have Been an Email', 'Dear God, I have been in this meeting for forty minutes and I am no wiser. Give me a patient face and a kind heart. And if it is not too much to ask, may all future meetings be emails, and all emails be short. Amen.', 'work-and-school', NULL, 'published', false, NULL, 'editor', 19, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (28, 'a-prayer-for-exam-brains', 'A Prayer for Exam Brains', 'Dear God, be with every brain in the exam room: the prepared ones, the panicked ones, and the ones who studied the wrong chapter. Calm the shaking hands, steady the thoughts, and remind each student that a test is a moment, not a measure of their worth. Amen.', 'work-and-school', NULL, 'published', false, NULL, 'editor', 11, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (29, 'a-prayer-for-the-printer', 'A Prayer for the Printer', 'Dear God, the printer has jammed again, and I am standing before it like a person with no other options. Give me wisdom with the paper tray, peace with the blinking light, and the humility to ask the office expert for help. Bless her, wherever she is. Amen.', 'work-and-school', NULL, 'published', false, NULL, 'editor', 13, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (30, 'a-prayer-for-the-kind-teacher', 'A Prayer for the Kind Teacher', 'Dear God, thank you for the teacher who explains things twice without sighing, who learns every name, and who believes in the quiet kids. Thank you for everyone who teaches with patience. Help me be that patient with someone today. Amen.', 'work-and-school', 'A quiet fan of teachers', 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (31, 'a-prayer-for-the-toast-that-fell-butter-side-up', 'A Prayer for the Toast That Fell Butter-Side Up', 'Dear God, the toast fell and, by some small miracle, landed butter-side up. I do not know if this counts as providence, but I am grateful. Thank you for the little wins. Help me catch the next slice before it goes, and help me not get proud about toast. Amen.', 'food', NULL, 'published', false, NULL, 'editor', 8, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (32, 'a-prayer-for-the-slow-cooker', 'A Prayer for the Slow Cooker', 'Dear God, thank you for the slow cooker: the pot that cooked all day while I did other things. The house smells like someone loves us, and someone does. Bless the hands that chop the vegetables and the people who will gather for it. Amen.', 'food', NULL, 'published', false, NULL, 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (33, 'a-prayer-for-shared-chips', 'A Prayer for Shared Chips', 'Dear God, thank you for hot chips shared from the same bag, salty and too many and better that way. Thank you for the friend who says ''have the last one'' and means it. Make me generous with my chips and my time. Amen.', 'food', 'Chips shared, joy doubled', 'published', false, NULL, 'editor', 12, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (34, 'a-prayer-for-the-recipe-that-actually-worked', 'A Prayer for the Recipe That Actually Worked', 'Dear God, the recipe worked. First try. The outside is crisp and the inside is cooked, and I will be insufferable about it. Thank you for small triumphs in ordinary kitchens. Keep me humble, but let me serve it with pride. Amen.', 'food', NULL, 'published', false, NULL, 'editor', 7, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (35, 'a-prayer-for-the-grocery-checkout-line', 'A Prayer for the Grocery Checkout Line', 'Dear God, thank you for the short line at the checkout, and give me grace for the long ones. Bless the cashier having a hard shift, the person counting coins, and me, as I try to pack bags faster than I actually can. Amen.', 'food', NULL, 'published', false, NULL, 'editor', 4, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (36, 'a-prayer-for-the-middle-seat', 'A Prayer for the Middle Seat', 'Dear God, I have the middle seat, and I am trying to see this as a lesson in community. Bless my neighbours'' elbows and my own. Give me a safe trip, a kind flight attendant, and the wisdom to have downloaded the movie before boarding. Amen.', 'travel', NULL, 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (37, 'a-prayer-for-green-lights-all-the-way-home', 'A Prayer for Green Lights All the Way Home', 'Dear God, thank you for the drive home when every light turned green, as if you were clearing the way for someone tired to get to the people they love. I noticed. Thank you. Help me notice the ordinary kindnesses in every trip. Amen.', 'travel', NULL, 'published', false, NULL, 'editor', 11, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (38, 'a-prayer-for-lost-luggage-and-found-patience', 'A Prayer for Lost Luggage (and Found Patience)', 'Dear God, the suitcase is lost, and my patience is packed inside it. Help me breathe, fill in the form, and remember that I am the same person with or without the good shoes. Bring the bag home safe, and bring me home kinder than I left. Amen.', 'travel', NULL, 'published', false, NULL, 'editor', 5, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (39, 'a-prayer-for-the-train-that-arrives-on-time', 'A Prayer for the Train That Arrives On Time', 'Dear God, the train arrived on time. I want you to know I noticed, and I am grateful. Bless the driver, the person who gave up a seat, and everyone quietly reading with their headphones on. May the next service be this pleasant. Amen.', 'travel', NULL, 'published', false, NULL, 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (40, 'a-prayer-for-road-trip-singalongs', 'A Prayer for Road Trip Singalongs', 'Dear God, thank you for road trips: wrong turns that became the best part, snacks that counted as lunch, and songs we all sang badly together. Keep us safe on the road and generous with the aux cord. Amen.', 'travel', NULL, 'published', false, NULL, 'editor', 8, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (41, 'a-prayer-for-the-dog-who-barks-at-the-doorbell', 'A Prayer for the Dog Who Barks at the Doorbell', 'Dear God, the dog barked at the doorbell like it was an intruder, and then hid behind my legs when the postman said hello. Thank you for his brave heart and soft ears. Keep all our pets safe, and help us love them even when they are ridiculous. Amen.', 'pets', NULL, 'published', false, NULL, 'editor', 14, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (42, 'a-prayer-for-the-cat-who-owns-the-keyboard', 'A Prayer for the Cat Who Owns the Keyboard', 'Dear God, the cat has sat on the keyboard and sent a message that says ''jjjjjjkkl'' to my whole team. Forgive her, for she knows not what she does. Thank you for animals who have no idea what we do all day and love us anyway. Amen.', 'pets', NULL, 'published', false, NULL, 'editor', 17, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (44, 'a-prayer-for-the-dog-at-the-vet', 'A Prayer for the Dog at the Vet', 'Dear God, the dog is at the vet and I am the one who is worried. Be with the gentle hands that care for her, and with every animal that cannot understand what is happening. Bring her home for dinner, and thank you for the people who look after our pets like family. Amen.', 'pets', NULL, 'published', false, NULL, 'editor', 10, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (45, 'a-prayer-for-the-puppy-who-ate-the-homework', 'A Prayer for the Puppy Who Ate the Homework', 'Dear God, the puppy really did eat the homework, and I never believed that excuse until now. Thank you for the laughter that followed the disaster. Help us hold our plans loosely and our pets closely. Amen.', 'pets', NULL, 'published', false, NULL, 'editor', 7, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (46, 'a-prayer-for-the-umbrella-that-flipped-inside-out', 'A Prayer for the Umbrella That Flipped Inside Out', 'Dear God, the wind took my umbrella and turned it inside out, and I walked the last block laughing like a soaked fool. Thank you for rain, for resilience, and for dry socks waiting at home. Help me find the funny in the weather and the week. Amen.', 'rainy-days', 'A soggy but cheerful neighbour', 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (47, 'a-prayer-for-soggy-shoes', 'A Prayer for Soggy Shoes', 'Dear God, my shoes are soggy and my socks have given up. Thank you for warm buildings, kind strangers, and the small hero who lent me a towel. Remind me that a rainy day is not a bad day — just a wet one. Amen.', 'rainy-days', NULL, 'published', false, NULL, 'editor', 5, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (48, 'a-prayer-for-a-rainy-saturday', 'A Prayer for a Rainy Saturday', 'Dear God, thank you for rainy Saturdays: nowhere to be, a pot of tea, and permission to do very little. Thank you for the sound of rain on the roof, which is the world''s way of saying rest. Help me actually rest. Amen.', 'rainy-days', NULL, 'published', false, NULL, 'editor', 8, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (49, 'a-prayer-for-the-washing-on-the-line', 'A Prayer for the Washing on the Line', 'Dear God, the washing was almost dry, and the sky has other plans. Give me grace with the weather and wisdom about the clothes rack. And thank you for the smell of line-dried sheets when the sun does come back. Amen.', 'rainy-days', NULL, 'published', false, NULL, 'editor', 4, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (50, 'a-prayer-for-puddles-and-gumboots', 'A Prayer for Puddles and Gumboots', 'Dear God, thank you for puddles and the small person jumping in every single one of them, gumboots and all. Thank you for rain that makes puddles and children who make joy. Keep us warm, and forgive me for saying ''not that one'' about the deep puddle. Amen.', 'rainy-days', NULL, 'published', false, NULL, 'editor', 11, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (51, 'a-prayer-for-trying-again', 'A Prayer for Trying Again', 'Dear God, I tried, and it did not work, and I am thinking about not trying again. Sit with me in that feeling for a moment. Then remind me that you are the God of second drafts, second attempts, and slow progress. Help me begin again, gently. Amen.', 'encouragement', NULL, 'published', false, NULL, 'editor', 13, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (52, 'a-prayer-for-the-first-day-somewhere-new', 'A Prayer for the First Day Somewhere New', 'Dear God, it is my first day somewhere new, and everyone already knows where the good pens are. Be in my nervous stomach and my too-firm handshakes. Help me find one friendly face, and help me be one for someone else. Amen.', 'encouragement', NULL, 'published', false, NULL, 'editor', 7, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (53, 'a-prayer-for-small-wins', 'A Prayer for Small Wins', 'Dear God, today''s wins were small: the plants got watered, a bill got paid, a hard email got sent. I am learning that small counts. Thank you for quiet progress. Help me celebrate it instead of racing past it. Amen.', 'encouragement', NULL, 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (54, 'a-prayer-for-when-the-day-was-too-much', 'A Prayer for When the Day Was Too Much', 'Dear God, today was too much, and I am tired in a way sleep may not fix. Thank you for getting me to the end of it. Be with me in the quiet now. Remind me that tomorrow is unwritten, and that I do not have to carry today into it. Amen.', 'encouragement', NULL, 'published', false, NULL, 'editor', 15, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (55, 'a-prayer-for-the-quiet-heroes', 'A Prayer for the Quiet Heroes', 'Dear God, thank you for the quiet heroes: the ones who show up early, clean up after, drive the extra trip, and never mention it. Nobody claps for them, but I suspect you do. Help me be a little more like them today. Amen.', 'encouragement', NULL, 'published', false, NULL, 'editor', 10, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (56, 'a-prayer-for-a-good-nights-sleep', 'A Prayer for a Good Night''s Sleep', 'Dear God, the day is done, the lights are off, and the to-do list can wait until tomorrow, when it will look smaller. Thank you for rest, for blankets, and for the promise that your love stays up all night so I do not have to. Amen.', 'good-night', NULL, 'published', false, NULL, 'editor', 12, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (57, 'a-prayer-for-the-to-do-list-at-midnight', 'A Prayer for the To-Do List at Midnight', 'Dear God, it is midnight and my brain has decided now is the time to review every awkward thing I have ever said. I hand you the list, the worries, and the cringe. Please file them where they belong and send me to sleep. Amen.', 'good-night', NULL, 'published', false, NULL, 'editor', 14, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (58, 'a-prayer-for-the-last-sip-of-tea', 'A Prayer for the Last Sip of Tea', 'Dear God, thank you for the last sip of tea, still warm, at the end of a long day. It is a small thing, but small things hold days together. Thank you for the quiet at the end of it. Help me put the day down and rest. Amen.', 'good-night', NULL, 'published', false, NULL, 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (59, 'a-prayer-for-putting-the-day-down', 'A Prayer for Putting the Day Down', 'Dear God, I keep picking the day back up — the conversation, the mistake, the thing I cannot fix tonight. Help me actually put it down. You stayed awake through worse nights than mine, and you will be here in the morning. Good night. Amen.', 'good-night', NULL, 'published', false, NULL, 'editor', 9, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (60, 'a-prayer-for-the-night-shift', 'A Prayer for the Night Shift', 'Dear God, be with everyone awake while the rest of us sleep: the nurses, the drivers, the bakers, the parents pacing with babies. The world runs on their tired eyes. Keep them safe, keep them warm, and let morning come gently for them. Amen.', 'good-night', 'Night owl, praying', 'published', false, NULL, 'editor', 11, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);
INSERT INTO prayers (id, slug, title, body, category, author_display, status, is_daily, daily_date, source, thanks_count, created_at, submitter_device, flagged, moderation_note) VALUES (43, 'a-prayer-for-the-goldfish', 'A Prayer for the Goldfish', 'Dear God, thank you for the goldfish, who greets every day like it is brand new, swimming the same happy circles. Maybe that is the lesson: the water is fine, the day is new, and there is food coming. Help me live more like that. Amen.', 'pets', NULL, 'published', true, '2026-12-09', 'editor', 6, '2026-12-10 02:37:19.402174+00', NULL, false, NULL);


--
-- Data for Name: daily_schedule; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-01', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-02', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-03', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-04', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-05', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-06', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-07', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-08', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-09', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-10', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-11', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-12', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-13', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-14', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-15', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-16', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-17', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-18', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-19', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-20', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-21', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-22', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-23', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-24', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-25', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-26', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-27', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-28', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-29', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-30', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-01-31', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-01', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-02', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-03', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-04', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-05', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-06', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-07', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-08', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-09', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-10', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-11', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-12', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-13', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-14', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-15', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-16', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-17', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-18', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-19', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-20', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-21', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-22', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-23', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-24', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-25', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-26', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-27', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-02-28', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-01', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-02', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-03', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-04', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-05', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-06', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-07', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-08', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-09', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-10', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-11', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-12', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-13', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-14', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-15', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-16', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-17', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-18', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-19', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-20', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-21', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-22', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-23', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-24', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-25', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-26', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-27', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-28', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-29', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-30', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-03-31', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-01', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-02', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-03', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-04', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-05', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-06', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-07', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-08', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-09', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-10', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-11', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-12', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-13', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-14', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-15', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-16', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-17', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-18', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-19', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-20', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-21', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-22', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-23', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-24', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-25', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-26', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-27', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-28', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-29', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-04-30', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-01', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-02', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-03', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-04', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-05', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-06', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-07', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-08', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-09', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-10', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-11', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-12', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-13', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-14', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-15', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-16', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-17', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-18', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-19', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-20', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-21', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-22', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-23', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-24', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-25', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-26', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-27', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-28', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-29', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-30', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-05-31', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-01', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-02', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-03', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-04', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-05', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-06', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-07', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-08', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-09', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-10', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-11', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-12', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-13', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-14', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-15', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-16', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-17', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-18', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-19', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-20', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-21', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-22', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-23', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-24', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-25', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-26', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-27', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-28', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-29', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-06-30', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-01', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-02', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-03', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-04', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-05', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-06', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-07', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-08', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-09', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-10', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-11', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-12', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-13', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-14', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-15', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-16', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-17', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-18', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-19', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-20', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-21', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-22', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-23', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-24', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-25', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-26', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-27', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-28', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-29', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-30', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-07-31', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-01', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-02', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-03', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-04', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-05', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-06', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-07', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-08', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-09', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-10', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-11', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-12', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-13', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-14', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-15', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-16', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-17', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-18', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-19', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-20', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-21', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-22', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-23', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-24', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-25', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-26', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-27', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-28', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-29', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-30', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-08-31', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-01', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-02', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-03', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-04', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-05', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-06', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-07', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-08', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-09', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-10', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-11', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-12', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-13', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-14', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-15', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-16', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-17', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-18', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-19', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-20', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-21', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-22', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-23', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-24', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-25', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-26', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-27', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-28', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-29', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-09-30', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-01', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-02', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-03', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-04', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-05', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-06', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-07', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-08', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-09', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-10', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-11', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-12', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-13', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-14', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-15', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-16', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-17', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-18', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-19', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-20', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-21', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-22', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-23', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-24', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-25', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-26', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-27', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-28', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-29', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-30', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-10-31', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-01', 5);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-02', 6);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-03', 7);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-04', 8);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-05', 9);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-06', 10);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-07', 11);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-08', 12);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-09', 13);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-10', 14);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-11', 15);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-12', 16);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-13', 17);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-14', 18);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-15', 19);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-16', 20);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-17', 21);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-18', 22);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-19', 23);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-20', 24);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-21', 25);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-22', 26);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-23', 27);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-24', 28);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-25', 29);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-26', 30);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-27', 31);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-28', 32);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-29', 33);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-11-30', 34);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-01', 35);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-02', 36);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-03', 37);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-04', 38);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-05', 39);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-06', 40);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-07', 41);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-08', 42);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-09', 43);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-10', 44);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-11', 45);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-12', 46);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-13', 47);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-14', 48);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-15', 49);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-16', 50);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-17', 51);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-18', 52);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-19', 53);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-20', 54);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-21', 55);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-22', 56);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-23', 57);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-24', 58);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-25', 59);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-26', 60);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-27', 1);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-28', 2);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-29', 3);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-30', 4);
INSERT INTO daily_schedule (date, prayer_id) VALUES ('2026-12-31', 5);


--
-- Name: prayers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('prayers_id_seq', 60, true);


--
-- PostgreSQL database dump complete
--

--
-- YouTube sync (added 11 Dec 2026)
-- The server job /opt/funnyprayer-yt-sync keeps these in step with the channel.
-- Everything is IF NOT EXISTS so this section is safe to re-run.
--

ALTER TABLE prayers ADD COLUMN IF NOT EXISTS youtube_video_id TEXT;
ALTER TABLE prayers ADD COLUMN IF NOT EXISTS youtube_url TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_prayers_youtube_video_id
  ON prayers(youtube_video_id) WHERE youtube_video_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS youtube_videos (
  video_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT NOT NULL,
  thumbnail_url TEXT,
  published_at TIMESTAMPTZ NOT NULL,
  prayer_id INTEGER REFERENCES prayers(id) ON DELETE SET NULL,
  prayer_slug TEXT,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_youtube_videos_published_at ON youtube_videos(published_at DESC);

