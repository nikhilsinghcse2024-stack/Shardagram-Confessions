import React, { useMemo } from 'react';
import { AppRoute, Confession, ReactionKey } from '../../types';
import { UserReactionState } from '../../lib/device';
import { ConfessionCard } from '../ConfessionCard';
import { Button } from '../ui/Button';
import { WavyUnderline } from '../ui/Doodles';

interface TopPageProps {
  confessions: Confession[];
  userReactions: Record<string, UserReactionState>;
  onToggleRelate: (confession: Confession) => void;
  onToggleReaction: (confession: Confession, key: ReactionKey) => void;
  onOpenDetail: (confession: Confession) => void;
  onOpenReport: (confession: Confession) => void;
  onOpenStory: (confession: Confession) => void;
  navigate: (route: AppRoute) => void;
}

export const TopPage: React.FC<TopPageProps> = ({
  confessions,
  userReactions,
  onToggleRelate,
  onToggleReaction,
  onOpenDetail,
  onOpenReport,
  onOpenStory,
  navigate,
}) => {
  const topList = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 86400 * 1000;
    const recent = confessions.filter((c) => {
      const ts = c.publishedAt?.getTime() || c.createdAt?.getTime() || 0;
      return ts >= sevenDaysAgo;
    });
    const pool = recent.length > 0 ? recent : confessions;
    return [...pool].sort((a, b) => b.relateCount - a.relateCount).slice(0, 10);
  }, [confessions]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display font-extrabold text-[30px] sm:text-5xl tracking-[-0.03em] text-[var(--ink)] inline-block leading-tight">
          Top this week
          <WavyUnderline className="mt-1 max-w-[155px] sm:max-w-[175px]" />
        </h1>
        <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[var(--ink-soft)]">
          The most-related confessions from the last 7 days at Sharda University Agra.
        </p>
      </div>

      {topList.length === 0 ? (
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-8 sm:p-10 text-center space-y-3">
          <p className="text-[var(--ink-soft)]">No confessions on the leaderboard yet.</p>
          <Button onClick={() => navigate('confess')}>Write the first one</Button>
        </div>
      ) : (
        <ol className="space-y-4 sm:space-y-5">
          {topList.map((c, idx) => (
            <li key={c.id} className="flex items-start gap-2.5 sm:gap-4">
              <div
                className={[
                  'w-8 h-8 sm:w-12 sm:h-12 rounded-full border-[1.5px] border-[var(--ink)] flex items-center justify-center font-display font-extrabold text-sm sm:text-lg shrink-0 mt-3 sm:mt-4 tabular-nums',
                  idx === 0
                    ? 'bg-[var(--accent)] text-[#17151F]'
                    : idx === 1
                    ? 'bg-[var(--butter)] text-[var(--ink)]'
                    : idx === 2
                    ? 'bg-[var(--lavender)] text-[var(--ink)]'
                    : 'bg-[var(--card)] text-[var(--ink)]',
                ].join(' ')}
              >
                {idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <ConfessionCard
                  confession={c}
                  userState={userReactions[c.id] || {}}
                  onToggleRelate={onToggleRelate}
                  onToggleReaction={onToggleReaction}
                  onOpenDetail={onOpenDetail}
                  onOpenReport={onOpenReport}
                  onOpenStory={onOpenStory}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
