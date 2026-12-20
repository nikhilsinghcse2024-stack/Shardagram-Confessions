export type Category =
  | 'Crush'
  | 'Campus life'
  | 'Hostel'
  | 'Canteen'
  | 'Teachers'
  | 'Exams'
  | 'Friendship'
  | 'Funny'
  | 'Regret'
  | 'Wholesome'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Crush',
  'Campus life',
  'Hostel',
  'Canteen',
  'Teachers',
  'Exams',
  'Friendship',
  'Funny',
  'Regret',
  'Wholesome',
  'Other',
];

export type PastelKey = 'peach' | 'lavender' | 'mint' | 'butter';

export const PASTEL_ORDER: PastelKey[] = ['peach', 'lavender', 'mint', 'butter'];

export interface MoodOption {
  emoji: string;
  label: string;
  pastel: PastelKey;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { emoji: '❤️', label: 'Soft', pastel: 'peach' },
  { emoji: '😂', label: 'Chaos', pastel: 'butter' },
  { emoji: '😮', label: 'Plot twist', pastel: 'lavender' },
  { emoji: '🥲', label: 'Feels', pastel: 'mint' },
  { emoji: '🔥', label: 'Spicy', pastel: 'peach' },
  { emoji: '✨', label: 'Wholesome', pastel: 'butter' },
  { emoji: '☕', label: 'Late night', pastel: 'lavender' },
  { emoji: '📚', label: 'Academic', pastel: 'mint' },
];

export type ReactionKey = 'heart' | 'laugh' | 'wow' | 'sad' | 'fire';

export const REACTION_META: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'heart', emoji: '❤️', label: 'Love' },
  { key: 'laugh', emoji: '😂', label: 'Laugh' },
  { key: 'wow', emoji: '😮', label: 'Whoa' },
  { key: 'sad', emoji: '🥲', label: 'Felt that' },
  { key: 'fire', emoji: '🔥', label: 'Wild' },
];

export type ConfessionStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'hidden'
  | 'care'
  | 'scheduled';

export type AiRisk = 'ok' | 'review' | 'reject';

export interface ReactionsMap {
  heart: number;
  laugh: number;
  wow: number;
  sad: number;
  fire: number;
}

export interface Confession {
  id: string;
  number: number;
  text: string;
  category: Category;
  mood?: string;
  pastel: PastelKey;
  replyTo?: number;
  status: ConfessionStatus;
  scheduledFor?: string;
  createdAt: Date | null;
  publishedAt?: Date | null;
  updatedAt: Date | null;
  relateCount: number;
  reactions: ReactionsMap;
  commentCount: number;
  reportCount: number;
  isPinned: boolean;
  isSample: boolean;
  aiRisk: AiRisk;
  aiReasons: string[];
  flaggedPhrases: string[];
  containsPersonalInfo: boolean;
  selfHarm: boolean;
  rejectionReason?: string;
}

export interface CommentItem {
  id: string;
  confessionId: string;
  text: string;
  status: 'pending' | 'approved' | 'rejected' | 'hidden';
  createdAt: Date | null;
  reportCount: number;
}

export interface ReportItem {
  id: string;
  targetType: 'confession' | 'comment';
  targetId: string;
  reason: string;
  resolved: boolean;
  createdAt: Date | null;
}

export interface PublicSettings {
  sponsorEnabled: boolean;
  sponsorLabel?: string;
  sponsorBrand?: string;
  sponsorText?: string;
  sponsorUrl?: string;
  sponsorLogoUrl?: string;
  submissionsOpen: boolean;
  rateLimitPerHour: number;
  rulesIntro: string;
  rulesNeverPost: string[];
  updatedAt: Date | null;
}

export interface ModerationSettings {
  bannedWords: string[];
  updatedAt: Date | null;
}

export interface StatsCounter {
  nextConfessionNumber: number;
  publishedCount: number;
  reactionsCount: number;
  relatesCount: number;
  totalSubmitted: number;
  totalApproved: number;
  seededSamples: boolean;
}

export interface ScreeningResult {
  decision: 'approve' | 'care' | 'auto_reject';
  risk: AiRisk;
  reasons: string[];
  flaggedPhrases: string[];
  containsPersonalInfo: boolean;
  selfHarm: boolean;
  category_suggestion?: Category;
  message?: string;
  cooldownMinutes?: number;
}

export type AppRoute =
  | 'home'
  | 'wall'
  | 'confess'
  | 'top'
  | 'rules'
  | 'admin';

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  sponsorEnabled: false,
  sponsorLabel: 'Confession Friday, presented by',
  sponsorBrand: '',
  sponsorText: 'Late-night chai, Maggi & student offers just outside the campus gate.',
  sponsorUrl: '',
  sponsorLogoUrl: '',
  submissionsOpen: true,
  rateLimitPerHour: 3,
  rulesIntro:
    'Shardagram Confessions is a safe, anonymous corner for Sharda University Agra students to share funny moments, campus stories, crushes, and honest thoughts. Automated safety checks block personal details and banned words before posts go live, and anything reported 3 times is automatically hidden for review.',
  rulesNeverPost: [
    'Full names, nicknames that point to one person, or any identifying details of students, staff, or teachers.',
    'Phone numbers, emails, WhatsApp links, Instagram/Snapchat @handles, or external URLs.',
    'Roll numbers, ERP IDs, room numbers with names, or hostel block call-outs targeting someone.',
    'Accusations of crimes, cheating, or misconduct aimed at identifiable people.',
    'Explicit sexual content, non-consensual photos/rumours, or body shaming.',
    'Hate speech, slurs, ragging threats, bullying, or targeted harassment.',
    'Self-harm or suicide content — we never publish it; instead we gently share free 24x7 support.',
    'Ads, promotional spam, or copy-pasted chain messages.',
  ],
  updatedAt: null,
};

export const DEFAULT_BANNED_WORDS: string[] = [
  'kys',
  'kill yourself',
  'slur_placeholder',
  'randi',
  'chutiya',
  'madarchod',
  'bhenchod',
  'harami',
  'nudes',
  'leak her',
  'leak his',
  'address is',
  'phone number',
  'call this number',
  'dm me for',
];

export interface SampleConfessionSeed {
  number: number;
  text: string;
  category: Category;
  mood: string;
  pastel: PastelKey;
  relateCount: number;
  reactions: ReactionsMap;
  isPinned: boolean;
  daysAgo: number;
}

export const SAMPLE_CONFESSIONS: SampleConfessionSeed[] = [
  {
    number: 1,
    text: 'I have walked into the wrong lecture hall twice this semester, sat down with complete confidence, nodded seriously at the slides, and waited for the bell so nobody would know.',
    category: 'Funny',
    mood: '😂',
    pastel: 'butter',
    relateCount: 48,
    reactions: { heart: 19, laugh: 44, wow: 5, sad: 7, fire: 12 },
    isPinned: true,
    daysAgo: 1,
  },
  {
    number: 2,
    text: 'The canteen uncle remembers my exact chai order better than half my group project remembers the deadline. That man genuinely keeps this campus running.',
    category: 'Canteen',
    mood: '✨',
    pastel: 'peach',
    relateCount: 62,
    reactions: { heart: 51, laugh: 18, wow: 4, sad: 2, fire: 14 },
    isPinned: false,
    daysAgo: 2,
  },
  {
    number: 3,
    text: '2 AM hostel Maggi tastes like a Michelin star meal right until you realise you borrowed the electric kettle, the bowl, and the fork from three different rooms.',
    category: 'Hostel',
    mood: '☕',
    pastel: 'lavender',
    relateCount: 54,
    reactions: { heart: 26, laugh: 37, wow: 8, sad: 4, fire: 11 },
    isPinned: false,
    daysAgo: 2,
  },
  {
    number: 4,
    text: 'To the stranger who lent me a blue pen right before the mid-sem exam without even asking for my name — thank you. I passed because of that pen and I still owe you a samosa.',
    category: 'Wholesome',
    mood: '✨',
    pastel: 'mint',
    relateCount: 71,
    reactions: { heart: 68, laugh: 9, wow: 6, sad: 5, fire: 15 },
    isPinned: false,
    daysAgo: 3,
  },
  {
    number: 5,
    text: 'Every time a professor says "this topic is very simple, I will go fast," my brain quietly shuts down and starts planning what I will eat after class.',
    category: 'Teachers',
    mood: '📚',
    pastel: 'butter',
    relateCount: 83,
    reactions: { heart: 24, laugh: 59, wow: 3, sad: 22, fire: 9 },
    isPinned: false,
    daysAgo: 3,
  },
  {
    number: 6,
    text: 'There is someone who always takes the window seat in the library on rainy afternoons with headphones on and a sketchbook. I never have the courage to say hi, so I just borrow books from that aisle.',
    category: 'Crush',
    mood: '❤️',
    pastel: 'peach',
    relateCount: 39,
    reactions: { heart: 57, laugh: 6, wow: 13, sad: 11, fire: 8 },
    isPinned: false,
    daysAgo: 4,
  },
  {
    number: 7,
    text: 'Me at 9 PM before an exam: "If I sleep now and wake up at 4 AM, I will finish all five units." Me at 4 AM: aggressively snoozing the alarm and inventing a new religion around grace marks.',
    category: 'Exams',
    mood: '🥲',
    pastel: 'lavender',
    relateCount: 91,
    reactions: { heart: 21, laugh: 63, wow: 4, sad: 34, fire: 17 },
    isPinned: false,
    daysAgo: 4,
  },
  {
    number: 8,
    text: 'Came to Sharda Agra thinking I would only survive on my own for four years. Somehow ended up with a found family that shares notes, auto fare, and bad decisions.',
    category: 'Friendship',
    mood: '❤️',
    pastel: 'mint',
    relateCount: 66,
    reactions: { heart: 74, laugh: 11, wow: 3, sad: 16, fire: 10 },
    isPinned: false,
    daysAgo: 5,
  },
  {
    number: 9,
    text: 'I told my parents I was spending Sunday in the library catching up on practical files. In reality I sat on the campus lawn for three hours just watching the sunset and drinking cold coffee.',
    category: 'Campus life',
    mood: '☕',
    pastel: 'peach',
    relateCount: 44,
    reactions: { heart: 35, laugh: 29, wow: 5, sad: 8, fire: 7 },
    isPinned: false,
    daysAgo: 6,
  },
  {
    number: 10,
    text: 'My biggest regret of first year was skipping the college fest just because I felt shy going alone. To all freshers reading this: go anyway. You will never regret the loud evenings.',
    category: 'Regret',
    mood: '🥲',
    pastel: 'butter',
    relateCount: 58,
    reactions: { heart: 49, laugh: 4, wow: 7, sad: 28, fire: 13 },
    isPinned: false,
    daysAgo: 6,
  },
];
