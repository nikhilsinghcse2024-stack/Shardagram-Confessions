import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, HeartHandshake, Lock, PauseCircle, Send } from 'lucide-react';
import {
  AppRoute,
  CATEGORIES,
  Category,
  MOOD_OPTIONS,
  PASTEL_ORDER,
  PastelKey,
  PublicSettings,
  ScreeningResult,
} from '../../types';
import {
  clearDraft,
  getOrCreateDeviceId,
  loadDraft,
  saveDraft,
} from '../../lib/device';
import { submitScreenedConfession } from '../../lib/store';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Card';
import { CircleDoodle, StarDoodle, WavyUnderline } from '../ui/Doodles';
import { useToast } from '../ui/Toast';

interface ConfessPageProps {
  settings: PublicSettings;
  navigate: (route: AppRoute) => void;
}

const MIN_LEN = 20;
const MAX_LEN = 600;

export const ConfessPage: React.FC<ConfessPageProps> = ({ settings, navigate }) => {
  const { showToast } = useToast();
  const mountTimeRef = useRef<number>(Date.now());

  const [text, setText] = useState('');
  const [category, setCategory] = useState<Category>('Campus life');
  const [mood, setMood] = useState<string>('');
  const [pastel, setPastel] = useState<PastelKey>('peach');
  const [replyTo, setReplyTo] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [flaggedList, setFlaggedList] = useState<string[]>([]);
  const [resultState, setResultState] = useState<'idle' | 'published' | 'care'>('idle');

  // Restore saved draft from localStorage
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      if (draft.text) setText(draft.text);
      if (draft.category && CATEGORIES.includes(draft.category as Category)) {
        setCategory(draft.category as Category);
      }
      if (draft.mood) {
        setMood(draft.mood);
        const match = MOOD_OPTIONS.find((m) => m.emoji === draft.mood);
        if (match) setPastel(match.pastel);
      }
      if (draft.replyTo) setReplyTo(draft.replyTo);
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (resultState !== 'idle') return;
    const t = setTimeout(() => {
      saveDraft({ text, category, mood, replyTo });
    }, 300);
    return () => clearTimeout(t);
  }, [text, category, mood, replyTo, resultState]);

  const handleSelectMood = (emoji: string) => {
    if (mood === emoji) {
      setMood('');
      setPastel(PASTEL_ORDER[Math.floor(Math.random() * PASTEL_ORDER.length)]);
    } else {
      setMood(emoji);
      const option = MOOD_OPTIONS.find((m) => m.emoji === emoji);
      if (option) setPastel(option.pastel);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFlaggedList([]);

    const clean = text.trim();
    if (clean.length < MIN_LEN) {
      setErrorMsg(`Please write at least ${MIN_LEN} characters so your confession makes sense.`);
      return;
    }
    if (clean.length > MAX_LEN) {
      setErrorMsg(`Please keep it under ${MAX_LEN} characters.`);
      return;
    }
    if (!acceptedRules) {
      setErrorMsg('Please confirm the privacy & community rules checkbox.');
      return;
    }

    const parsedReply = replyTo.trim()
      ? Number(replyTo.trim().replace(/^#/, ''))
      : undefined;
    if (parsedReply !== undefined && (!Number.isInteger(parsedReply) || parsedReply < 1)) {
      setErrorMsg('Reply-to must be a valid confession number (like 42).');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/screen-confession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          category,
          mood,
          replyTo: parsedReply,
          honeypot,
          elapsedMs: Date.now() - mountTimeRef.current,
          deviceId: getOrCreateDeviceId(),
          rateLimitPerHour: settings.rateLimitPerHour || 3,
        }),
      });

      const data = (await resp.json()) as ScreeningResult & { error?: string };

      if (!resp.ok) {
        setErrorMsg(
          data.message || data.error || 'Please review your confession and try again.'
        );
        if (Array.isArray(data.flaggedPhrases) && data.flaggedPhrases.length > 0) {
          setFlaggedList(data.flaggedPhrases);
        }
        return;
      }

      if (data.decision === 'care') {
        clearDraft();
        setText('');
        setMood('');
        setReplyTo('');
        setAcceptedRules(false);
        setResultState('care');
        return;
      }

      // Persist anonymously to Firestore directly as 'approved'
      await submitScreenedConfession({
        text: clean,
        category,
        mood: mood || undefined,
        pastel,
        replyTo: parsedReply,
        screening: data,
      });

      clearDraft();
      setText('');
      setMood('');
      setReplyTo('');
      setAcceptedRules(false);
      setResultState('published');
      showToast('Published live on the wall!', 'success');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not send right now. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!settings.submissionsOpen) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-[var(--butter)] border-[1.5px] border-[var(--ink)] flex items-center justify-center mx-auto">
          <PauseCircle className="w-8 h-8 text-[var(--ink)]" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[var(--ink)]">
          Submissions are paused for a bit
        </h1>
        <p className="text-[var(--ink-soft)] leading-relaxed">
          Student moderators are catching up on the queue. Check back soon — you can still read and react on the wall.
        </p>
        <Button onClick={() => navigate('wall')}>Read the wall</Button>
      </div>
    );
  }

  if (resultState === 'care') {
    return (
      <div className="max-w-xl mx-auto px-4 pt-12 sm:pt-16">
        <div className="rounded-[24px] bg-[var(--mint)] border-[2px] border-[var(--ink)] p-7 sm:p-9 space-y-5 animate-rise">
          <div className="w-14 h-14 rounded-full bg-[var(--card)] border-[1.5px] border-[var(--ink)] flex items-center justify-center">
            <HeartHandshake className="w-7 h-7 text-[var(--ink)]" />
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)] leading-tight">
            You&apos;re not alone in this.
          </h1>
          <p className="text-[15.5px] text-[var(--ink)] leading-relaxed">
            It sounds like you&apos;re going through something heavy. You&apos;re not alone.
            You can talk to <strong>Tele-MANAS</strong> (India&apos;s free 24x7 mental health
            helpline) at <strong>14416</strong>. If you&apos;re in immediate danger, call{' '}
            <strong>112</strong>.
          </p>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
            We haven&apos;t published your message publicly to keep you safe, and we never store your name, phone number, or IP address.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => navigate('wall')}>Back to the wall</Button>
            <Button variant="outline" onClick={() => setResultState('idle')}>
              Write something else
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (resultState === 'published') {
    return (
      <div className="max-w-xl mx-auto px-4 pt-12 sm:pt-16">
        <div className="rounded-[24px] bg-[var(--peach)] border-[2px] border-[var(--ink)] p-7 sm:p-9 text-center space-y-5 animate-rise">
          <div className="w-14 h-14 rounded-full bg-[var(--card)] border-[1.5px] border-[var(--ink)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)]">
            Published on the wall!
          </h1>
          <p className="text-[15.5px] text-[var(--ink)] leading-relaxed max-w-md mx-auto">
            Your confession passed our safety check and is live right now with zero identifying info attached.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button onClick={() => navigate('wall')}>View on the wall</Button>
            <Button variant="outline" onClick={() => setResultState('idle')}>
              Send another
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const charCount = text.trim().length;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 pb-2 relative">
      <div className="hidden lg:block absolute top-14 -left-12 animate-wobble pointer-events-none">
        <StarDoodle fill="var(--mint)" size={40} />
      </div>
      <div className="hidden lg:block absolute bottom-20 -right-10 animate-wobble-slow pointer-events-none">
        <CircleDoodle fill="var(--lavender)" size={36} />
      </div>

      <div className="mb-6 sm:mb-8">
        <h1 className="font-display font-extrabold text-[30px] sm:text-5xl tracking-[-0.03em] text-[var(--ink)] inline-block leading-tight">
          Confess anonymously
          <WavyUnderline className="mt-1 max-w-[180px] sm:max-w-[210px]" />
        </h1>
        <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[var(--ink-soft)]">
          Drafts save automatically on your device so you never lose a thought.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-[22px] sm:rounded-[24px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] p-4 sm:p-8 space-y-5 sm:space-y-6"
      >
        {/* Textarea with pastel preview hint */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="confession-text" className="text-sm font-bold text-[var(--ink)]">
              Your confession
            </label>
            <span
              className={[
                'text-xs font-medium tabular-nums',
                charCount > MAX_LEN
                  ? 'text-rose-600'
                  : charCount >= MIN_LEN
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[var(--ink-mute)]',
              ].join(' ')}
            >
              {charCount}/{MAX_LEN}
            </span>
          </div>
          <textarea
            id="confession-text"
            rows={5}
            maxLength={MAX_LEN + 20}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Example: I still sit in the canteen corner pretending to study just for the cold coffee and the vibes..."
            className={`w-full rounded-[16px] sm:rounded-[18px] border-[1.5px] border-[var(--ink)]/20 p-3.5 sm:p-4 text-base sm:text-[15.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-mute)]/70 focus:outline-none focus:border-[var(--ink)] resize-y transition-colors pastel-${pastel}`}
          />
          <p className="text-xs text-[var(--ink-mute)]">
            Minimum {MIN_LEN} characters. Please don&apos;t include names, phone numbers, @handles, or roll numbers.
          </p>
        </div>

        {/* Category Picker */}
        <div className="space-y-2.5">
          <span className="block text-sm font-bold text-[var(--ink)]">Category</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                active={category === cat}
                onClick={() => setCategory(cat)}
              >
                {cat === 'Teachers' ? 'Teachers (no names)' : cat}
              </Chip>
            ))}
          </div>
        </div>

        {/* Mood Picker */}
        <div className="space-y-2.5">
          <span className="block text-sm font-bold text-[var(--ink)]">
            Mood <span className="font-normal text-[var(--ink-mute)]">(optional — colours your card)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((m) => {
              const active = mood === m.emoji;
              return (
                <button
                  key={m.emoji}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectMood(m.emoji)}
                  className={[
                    'inline-flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[40px] sm:min-h-[38px] rounded-full text-sm font-medium border-[1.5px] cursor-pointer transition-colors',
                    active
                      ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                      : `pastel-${m.pastel} text-[var(--ink)] border-[var(--ink)]/15 hover:border-[var(--ink)]`,
                  ].join(' ')}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reply-to optional field */}
        <div className="space-y-1.5 sm:max-w-xs">
          <label htmlFor="reply-to" className="block text-sm font-bold text-[var(--ink)]">
            Reply to confession # <span className="font-normal text-[var(--ink-mute)]">(optional)</span>
          </label>
          <input
            id="reply-to"
            type="text"
            inputMode="numeric"
            value={replyTo}
            onChange={(e) => setReplyTo(e.target.value.replace(/[^\d#]/g, ''))}
            placeholder="e.g. 42"
            className="w-full min-h-[44px] px-4 rounded-full bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-base sm:text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)] tabular-nums"
          />
        </div>

        {/* Invisible honeypot */}
        <input
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        {/* Rules Checkbox */}
        <label className="flex items-start gap-3 cursor-pointer p-3.5 rounded-[16px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)]">
          <input
            type="checkbox"
            checked={acceptedRules}
            onChange={(e) => setAcceptedRules(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[var(--accent)] shrink-0"
          />
          <span className="text-sm text-[var(--ink)] leading-snug">
            I understand names, phone numbers and personal details will be rejected.
          </span>
        </label>

        {errorMsg && (
          <div className="rounded-[16px] p-4 bg-rose-50 dark:bg-rose-950/40 border-[1.5px] border-rose-300 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-200 space-y-1.5">
            <p className="font-medium">{errorMsg}</p>
            {flaggedList.length > 0 && (
              <p className="text-xs opacity-90">
                Please check: <strong>{flaggedList.join(', ')}</strong>
              </p>
            )}
          </div>
        )}

        <Button type="submit" size="lg" fullWidth disabled={submitting}>
          <Send className="w-4 h-4" />
          {submitting ? 'Checking safety...' : 'Publish anonymously'}
        </Button>

        <p className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[var(--ink-soft)] text-center pt-1">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            We never ask for your name, email or login. We don&apos;t store your IP address.
          </span>
        </p>
      </form>
    </div>
  );
};
