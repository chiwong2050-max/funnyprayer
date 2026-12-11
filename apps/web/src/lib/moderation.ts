// Shared, dependency-free content checks used by both the API (submit flow)
// and the browser (search empty states). No server-only imports here.

const RUDE_WORDS = [
  'damn',
  'crap',
  'hell',
  'arse',
  'ass',
  'bloody',
  'sexy',
  'sex',
  'boobs',
  'naked',
  'nude',
  'drunk',
  'vodka',
  'beer',
  'weed',
  'cocaine',
  'stupid',
  'idiot',
  'dumb',
  'loser',
  'ugly',
  'sucks',
  'hate',
  'kill',
  'shut up',
];

function wordBoundaryRe(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i');
}

/** Returns the rude words found in a piece of text (empty array = clean). */
export function findRudeWords(text: string): string[] {
  const found: string[] = [];
  for (const word of RUDE_WORDS) {
    if (wordBoundaryRe(word).test(text)) {
      found.push(word);
    }
  }
  return found;
}

/** True when a search box entry contains words we would rather not echo back. */
export function isRudeSearch(text: string): boolean {
  return findRudeWords(text).length > 0;
}

export type SubmissionCheck = {
  flagged: boolean;
  reasons: string[];
};

/**
 * Flags suspicious visitor submissions for human review.
 * Nothing is rejected outright — an admin always makes the final call.
 */
export function checkSubmission(input: {
  title: string;
  body: string;
  nickname?: string;
}): SubmissionCheck {
  const reasons: string[] = [];
  const text = `${input.title}\n${input.body}\n${input.nickname || ''}`;

  const rude = findRudeWords(text);
  if (rude.length > 0) {
    reasons.push('Contains words that may not be family-friendly');
  }

  // Links and email addresses in prayers are usually spam
  if (/https?:\/\/|www\.|\S+@\S+\.\S+/i.test(input.body)) {
    reasons.push('Contains a link or email address');
  }

  // Shouting: most words in full capitals
  const words = input.body.split(/\s+/).filter((w) => w.length >= 3);
  const shouted = words.filter((w) => w === w.toUpperCase() && /[A-Z]/.test(w));
  if (words.length >= 6 && shouted.length / words.length > 0.5) {
    reasons.push('Mostly written in full capitals');
  }

  // Excessive punctuation or repeated characters (e.g. "!!!!!" or "aaaaa")
  if (/[!?]{4,}/.test(input.body)) {
    reasons.push('Excessive punctuation');
  }
  if (/(.)\1{4,}/.test(input.body)) {
    reasons.push('Repeated characters');
  }

  // Very short prayers are usually tests or spam
  if (input.body.trim().length < 20) {
    reasons.push('Very short prayer text');
  }

  return { flagged: reasons.length > 0, reasons };
}
