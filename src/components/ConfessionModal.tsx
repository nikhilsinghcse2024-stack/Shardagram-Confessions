import React, { useEffect, useState } from 'react';
import { Flag, HeartHandshake, Instagram, Send, Share2 } from 'lucide-react';
import {
  CommentItem,
  Confession,
  REACTION_META,
  ReactionKey,
} from '../types';
import {
  buildConfessionShareUrl,
  copyTextSafe,
  formatRelativeTime,
  getOrCreateDeviceId,
  hasReportedTarget,
  markTargetReported,
  UserReactionState,
} from '../lib/device';
import {
  submitComment,
  submitReport,
  subscribeApprovedComments,
} from '../lib/store';
import { screenCommentSubmission } from '../lib/screening';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { useToast } from './ui/Toast';

interface ConfessionModalProps {
  confession: Confession | null;
  onClose: () => void;
  userState: UserReactionState;
  onToggleRelate: (confession: Confession) => void;
  onToggleReaction: (confession: Confession, key: ReactionKey) => void;
  onOpenReport: (confession: Confession) => void;
  onOpenStory?: (confession: Confession) => void;
}

export const ConfessionModal: React.FC<ConfessionModalProps> = ({
  confession,
  onClose,
  userState,
  onToggleRelate,
  onToggleReaction,
  onOpenReport,
  onOpenStory,
}) => {
  const { showToast } = useToast();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [showCare, setShowCare] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!confession) return;
    setLoadingComments(true);
    setSentSuccess(false);
    setShowCare(false);
    setCommentError('');
    setCommentText('');
    const unsub = subscribeApprovedComments(
      confession.id,
      (items) => {
        setComments(items);
        setLoadingComments(false);
      },
      () => {
        setLoadingComments(false);
      }
    );
    return unsub;
  }, [confession?.id]);

  if (!confession) return null;

  const handleShare = async () => {
    const url = buildConfessionShareUrl(confession.number);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `Shardagram Confession #${confession.number}`,
          url,
        });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
    }
    const ok = await copyTextSafe(url);
    if (ok) {
      showToast(`Link to #${confession.number} copied!`, 'success');
    } else {
      showToast('Could not share link.', 'error');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if (clean.length < 2) {
      setCommentError('Please write a short comment first.');
      return;
    }
    setSubmitting(true);
    setCommentError('');
    try {
      const { ok, result: data } = await screenCommentSubmission({
        text: clean,
        honeypot,
        deviceId: getOrCreateDeviceId(),
      });
      if (!ok) {
        setCommentError(data.message || 'Could not submit comment.');
        return;
      }
      if (data.decision === 'care') {
        setShowCare(true);
        setCommentText('');
        return;
      }
      await submitComment(confession.id, clean);
      setCommentText('');
      setSentSuccess(true);
      showToast('Reply posted!', 'success');
    } catch {
      setCommentError('Could not send your comment right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportComment = async (comment: CommentItem) => {
    if (hasReportedTarget(comment.id)) {
      showToast('You already reported this comment.', 'info');
      return;
    }
    try {
      const { autoHidden } = await submitReport('comment', comment.id, 'Reported by reader');
      markTargetReported(comment.id);
      showToast(
        autoHidden
          ? 'Comment hidden for moderator review.'
          : 'Thanks for letting moderators know.',
        'success'
      );
    } catch {
      showToast('Could not submit report right now.', 'error');
    }
  };

  return (
    <Modal
      open={Boolean(confession)}
      onClose={onClose}
      title={`Confession #${confession.number}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        <div
          className={`rounded-[18px] p-5 border-[1.5px] border-[var(--hairline)] pastel-${confession.pastel}`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-soft)] mb-3">
            <span>
              {confession.category} · {formatRelativeTime(confession.publishedAt || confession.createdAt)}
            </span>
            {confession.mood && <span className="text-lg">{confession.mood}</span>}
          </div>
          {confession.replyTo && (
            <p className="text-xs font-medium text-[var(--ink-soft)] mb-2">
              Replying to confession #{confession.replyTo}
            </p>
          )}
          <p className="text-[17px] leading-relaxed text-[var(--ink)] whitespace-pre-wrap break-words">
            {confession.text}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleRelate(confession)}
              className={[
                'inline-flex items-center gap-1.5 rounded-full px-4 min-h-[40px] text-sm font-semibold border-[1.5px] cursor-pointer transition-colors tabular-nums',
                userState.relate
                  ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                  : 'bg-[var(--card)] text-[var(--ink)] border-[var(--ink)]/25 hover:border-[var(--ink)]',
              ].join(' ')}
            >
              <span>🙋</span>
              <span>Relate</span>
              <span>{confession.relateCount}</span>
            </button>
            {REACTION_META.map(({ key, emoji, label }) => {
              const active = Boolean(userState.reactions?.[key]);
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={label}
                  onClick={() => onToggleReaction(confession, key)}
                  className={[
                    'inline-flex items-center gap-1 rounded-full px-3 min-h-[40px] text-xs font-semibold border-[1.5px] cursor-pointer transition-colors tabular-nums',
                    active
                      ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                      : 'bg-[var(--paper)] text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)]',
                  ].join(' ')}
                >
                  <span className="text-sm">{emoji}</span>
                  <span>{confession.reactions[key] || 0}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenStory && (
              <Button size="sm" onClick={() => onOpenStory(confession)}>
                <Instagram className="w-3.5 h-3.5" />
                Story card
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="w-3.5 h-3.5" />
              Share
            </Button>
            <Button variant="danger" size="sm" onClick={() => onOpenReport(confession)}>
              <Flag className="w-3.5 h-3.5" />
              Report
            </Button>
          </div>
        </div>

        <div className="border-t-[1.5px] border-[var(--hairline)] pt-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-[var(--ink)]">
            Anonymous replies
          </h3>

          {showCare && (
            <div className="rounded-[18px] p-4 bg-[var(--mint)] border-[1.5px] border-[var(--ink)]/15 flex gap-3">
              <HeartHandshake className="w-5 h-5 shrink-0 text-[var(--ink)] mt-0.5" />
              <p className="text-sm text-[var(--ink)] leading-relaxed">
                It sounds like you&apos;re going through something heavy. You&apos;re not alone.
                Call <strong>Tele-MANAS</strong> at <strong>14416</strong> (free, 24x7) or{' '}
                <strong>112</strong> if you&apos;re in immediate danger.
              </p>
            </div>
          )}

          {loadingComments ? (
            <p className="text-sm text-[var(--ink-soft)]">Loading replies...</p>
          ) : comments.length === 0 ? (
            <p className="text-sm text-[var(--ink-soft)]">
              No replies yet. Be the first to say something kind or relatable.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="rounded-[14px] p-3.5 bg-[var(--paper)] border border-[var(--hairline)] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm text-[var(--ink)] leading-relaxed break-words">
                      {c.text}
                    </p>
                    <p className="text-xs text-[var(--ink-mute)]">
                      Anonymous · {formatRelativeTime(c.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReportComment(c)}
                    aria-label="Report comment"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-rose-600 cursor-pointer shrink-0 -mr-1.5 -mt-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleCommentSubmit} className="space-y-2.5 pt-2">
            <label htmlFor="anon-comment" className="block text-sm font-medium text-[var(--ink)]">
              Add an anonymous reply
            </label>
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="anon-comment"
                type="text"
                maxLength={300}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write something supportive or relatable (no names)..."
                className="flex-1 min-h-[44px] px-4 rounded-full bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-base sm:text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
              />
              <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                <Send className="w-4 h-4" />
                {submitting ? 'Checking...' : 'Send reply'}
              </Button>
            </div>
            {commentError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {commentError}
              </p>
            )}
            {sentSuccess && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Reply posted!
              </p>
            )}
          </form>
        </div>
      </div>
    </Modal>
  );
};

interface ReportModalProps {
  confession: Confession | null;
  onClose: () => void;
}

const REPORT_REASONS = [
  'Contains a name or personal details',
  'Harassment, hate, or bullying',
  'Phone number, handle, or spam link',
  'Inappropriate or explicit content',
  'Other concern',
];

export const ReportModal: React.FC<ReportModalProps> = ({ confession, onClose }) => {
  const { showToast } = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [submitting, setSubmitting] = useState(false);

  if (!confession) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasReportedTarget(confession.id)) {
      showToast('You have already reported this confession.', 'info');
      onClose();
      return;
    }
    setSubmitting(true);
    try {
      const { autoHidden } = await submitReport('confession', confession.id, reason);
      markTargetReported(confession.id);
      showToast(
        autoHidden
          ? `Confession #${confession.number} was hidden for moderator review.`
          : 'Report sent to moderators. Thank you for keeping the wall safe.',
        'success'
      );
      onClose();
    } catch {
      showToast('Could not submit report right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(confession)}
      onClose={onClose}
      title={`Report confession #${confession.number}`}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
          Posts with 3 reports are automatically hidden and sent back to student moderators.
        </p>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-[var(--ink)] mb-2">
            Why are you flagging this?
          </legend>
          {REPORT_REASONS.map((r) => (
            <label
              key={r}
              className="flex items-center gap-3 p-3 rounded-[14px] border-[1.5px] border-[var(--hairline)] bg-[var(--paper)] cursor-pointer hover:border-[var(--ink)] transition-colors"
            >
              <input
                type="radio"
                name="reportReason"
                checked={reason === r}
                onChange={() => setReason(r)}
                className="accent-[var(--accent)] w-4 h-4"
              />
              <span className="text-sm text-[var(--ink)]">{r}</span>
            </label>
          ))}
        </fieldset>
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Submit report'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
