import React, { useState } from 'react';
import { Flag, Instagram, MessageCircle, Pin, Share2 } from 'lucide-react';
import { Confession, REACTION_META, ReactionKey } from '../types';
import {
  buildConfessionShareUrl,
  copyTextSafe,
  formatRelativeTime,
  UserReactionState,
} from '../lib/device';
import { Card } from './ui/Card';
import { useToast } from './ui/Toast';

interface ConfessionCardProps {
  confession: Confession;
  userState: UserReactionState;
  onToggleRelate: (confession: Confession) => void;
  onToggleReaction: (confession: Confession, key: ReactionKey) => void;
  onOpenDetail: (confession: Confession) => void;
  onOpenReport: (confession: Confession) => void;
  onOpenStory?: (confession: Confession) => void;
  featured?: boolean;
}

export const ConfessionCard: React.FC<ConfessionCardProps> = ({
  confession,
  userState,
  onToggleRelate,
  onToggleReaction,
  onOpenDetail,
  onOpenReport,
  onOpenStory,
  featured = false,
}) => {
  const { showToast } = useToast();
  const [poppedKey, setPoppedKey] = useState<string | null>(null);

  const triggerPop = (key: string) => {
    setPoppedKey(key);
    setTimeout(() => setPoppedKey(null), 240);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = buildConfessionShareUrl(confession.number);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: `Shardagram Confession #${confession.number}`,
          text: `"${confession.text.slice(0, 120)}${confession.text.length > 120 ? '...' : ''}"`,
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
      showToast('Could not copy link right now.', 'error');
    }
  };

  return (
    <Card
      pastel={confession.pastel}
      className={[
        'p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 animate-rise',
        featured ? 'border-[2px] border-[var(--ink)]' : '',
      ].join(' ')}
    >
      <div onClick={() => onOpenDetail(confession)} className="cursor-pointer space-y-3.5">
        <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-[var(--ink-soft)]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {featured && (
              <>
                <span className="inline-flex items-center gap-1 font-bold text-[var(--ink)]">
                  <Pin className="w-3.5 h-3.5 text-[var(--accent)]" />
                  Confession of the week
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-bold text-[var(--ink)] tabular-nums">
              #{confession.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{confession.category}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeTime(confession.publishedAt || confession.createdAt)}</span>
          </div>
          {confession.mood && (
            <span className="text-lg leading-none shrink-0" aria-hidden="true">
              {confession.mood}
            </span>
          )}
        </div>

        {confession.replyTo && (
          <p className="text-xs font-medium text-[var(--ink-soft)]">
            Replying to confession #{confession.replyTo}
          </p>
        )}

        <p
          className={[
            'text-[var(--ink)] leading-relaxed whitespace-pre-wrap break-words',
            featured ? 'text-lg sm:text-[21px] font-medium' : 'text-[15.5px]',
          ].join(' ')}
        >
          {confession.text}
        </p>
      </div>

      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPop('relate');
              onToggleRelate(confession);
            }}
            aria-pressed={Boolean(userState.relate)}
            className={[
              'inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 min-h-[40px] sm:min-h-[38px] text-sm font-semibold border-[1.5px] cursor-pointer transition-colors whitespace-nowrap',
              userState.relate
                ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                : 'bg-[var(--card)]/90 text-[var(--ink)] border-[var(--ink)]/25 hover:border-[var(--ink)]',
              poppedKey === 'relate' ? 'animate-pop' : '',
            ].join(' ')}
          >
            <span aria-hidden="true">🙋</span>
            <span>Relate</span>
            <span className="tabular-nums">{confession.relateCount}</span>
          </button>

          {REACTION_META.map(({ key, emoji, label }) => {
            const active = Boolean(userState.reactions?.[key]);
            const count = confession.reactions[key] || 0;
            return (
              <button
                key={key}
                type="button"
                aria-label={`${label} (${count})`}
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerPop(key);
                  onToggleReaction(confession, key);
                }}
                className={[
                  'inline-flex items-center gap-1 rounded-full px-2.5 min-h-[40px] sm:min-h-[38px] text-xs font-semibold border-[1.5px] cursor-pointer transition-colors tabular-nums',
                  active
                    ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                    : 'bg-[var(--card)]/80 text-[var(--ink-soft)] border-transparent hover:border-[var(--ink)]/30 hover:text-[var(--ink)]',
                  poppedKey === key ? 'animate-pop' : '',
                ].join(' ')}
              >
                <span className="text-sm leading-none" aria-hidden="true">
                  {emoji}
                </span>
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ink)]/10 text-xs font-medium text-[var(--ink-soft)]">
          <button
            type="button"
            onClick={() => onOpenDetail(confession)}
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] hover:text-[var(--ink)] cursor-pointer tabular-nums whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {confession.commentCount}{' '}
              <span className="hidden sm:inline">
                {confession.commentCount === 1 ? 'comment' : 'comments'}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {onOpenStory && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenStory(confession);
                }}
                aria-label={`Share confession #${confession.number} to Instagram Story`}
                className="inline-flex items-center gap-1 px-2.5 min-h-[40px] sm:min-h-[34px] rounded-full text-[var(--ink)] hover:bg-[var(--ink)]/8 cursor-pointer font-semibold whitespace-nowrap"
              >
                <Instagram className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Story</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share confession #${confession.number}`}
              className="inline-flex items-center justify-center gap-1 min-w-[40px] sm:min-w-0 px-2.5 min-h-[40px] sm:min-h-[34px] rounded-full hover:bg-[var(--ink)]/8 hover:text-[var(--ink)] cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenReport(confession);
              }}
              aria-label={`Report confession #${confession.number}`}
              className="inline-flex items-center justify-center gap-1 min-w-[40px] sm:min-w-0 px-2.5 min-h-[40px] sm:min-h-[34px] rounded-full hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report</span>
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};
