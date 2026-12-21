import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AppRoute, Confession, ReactionKey, StatsCounter } from '../../types';
import { UserReactionState } from '../../lib/device';
import { Button } from '../ui/Button';
import { CircleDoodle, StarDoodle, WavyUnderline } from '../ui/Doodles';
import { ConfessionCard } from '../ConfessionCard';

interface HomePageProps {
  stats: StatsCounter;
  latestConfessions: Confession[];
  userReactions: Record<string, UserReactionState>;
  navigate: (route: AppRoute) => void;
  onToggleRelate: (confession: Confession) => void;
  onToggleReaction: (confession: Confession, key: ReactionKey) => void;
  onOpenDetail: (confession: Confession) => void;
  onOpenReport: (confession: Confession) => void;
  onOpenStory: (confession: Confession) => void;
}

const STEPS = [
  {
    num: '1',
    title: 'Write anonymously',
    body: 'Share a Campus Crush, Hostel story or late-night thought. No login, No name, No IP saved.',
    bg: 'bg-[var(--peach)]',
  },
  {
    num: '2',
    title: 'Instant safety check',
    body: 'Automated checks block phone numbers, emails, @handles, links, roll numbers and banned words right away.',
    bg: 'bg-[var(--lavender)]',
  },
  {
    num: '3',
    title: 'Live on the wall',
    body: 'Clean confessions appear immediately. Anything reported 3 times auto-hides for student moderators to review.',
    bg: 'bg-[var(--mint)]',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  stats,
  latestConfessions,
  userReactions,
  navigate,
  onToggleRelate,
  onToggleReaction,
  onOpenDetail,
  onOpenReport,
  onOpenStory,
}) => {
  const displayPublished =
    stats.publishedCount > 0 ? stats.publishedCount : latestConfessions.length;
  const displayRelates =
    stats.relatesCount > 0
      ? stats.relatesCount
      : latestConfessions.reduce((sum, c) => sum + c.relateCount, 0);
  const displayReactions =
    stats.reactionsCount > 0
      ? stats.reactionsCount
      : latestConfessions.reduce(
          (sum, c) =>
            sum +
            c.reactions.heart +
            c.reactions.laugh +
            c.reactions.wow +
            c.reactions.sad +
            c.reactions.fire,
          0
        );

  return (
    <div className="space-y-14 sm:space-y-24">
      {/* Hero */}
      <section className="relative pt-7 sm:pt-16 pb-4 sm:pb-6 overflow-x-clip">
        <div className="hidden sm:block absolute top-8 left-4 lg:left-10 animate-wobble pointer-events-none">
          <StarDoodle fill="var(--peach)" size={48} />
        </div>
        <div className="hidden sm:block absolute top-24 right-6 lg:right-14 animate-wobble-slow pointer-events-none">
          <CircleDoodle fill="var(--lavender)" size={42} />
        </div>
        <div className="hidden md:block absolute bottom-8 right-16 lg:right-28 animate-wobble pointer-events-none">
          <StarDoodle fill="var(--mint)" size={36} />
        </div>

        <div className="max-w-3xl mx-auto text-center px-4">
          <div className="inline-flex items-center rounded-full px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium bg-[var(--butter)] border-[1.5px] border-[var(--ink)]/20 text-[var(--ink)] mb-5 sm:mb-6">
            Anonymous · Moderated · By Students
          </div>

          <h1 className="font-display font-extrabold text-[36px] sm:text-[56px] leading-[1.08] tracking-[-0.03em] text-[var(--ink)] text-center flex flex-col items-center sm:block">
            <span className="whitespace-nowrap">Say it.</span>{' '}
            <span className="inline-block relative whitespace-nowrap">
              Stay anonymous.
              <WavyUnderline className="mt-1" />
            </span>
          </h1>

          <p className="mt-5 sm:mt-6 text-[15px] sm:text-lg text-[var(--ink-soft)] leading-relaxed max-w-xl mx-auto">
            The Confession Wall of Sharda University Agra Students. No names, No logins, No judgement.
          </p>

          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-xs sm:max-w-none mx-auto">
            <Button size="lg" onClick={() => navigate('confess')} className="w-full sm:w-auto">
              Confess something
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('wall')} className="w-full sm:w-auto">
              Read the wall
            </Button>
          </div>

          {/* Live Counters */}
          <div className="mt-9 sm:mt-12 grid grid-cols-3 gap-2.5 sm:gap-5 max-w-xl mx-auto">
            <div className="rounded-[18px] sm:rounded-[20px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] px-2 py-3.5 sm:px-3 sm:py-5">
              <div className="font-display font-extrabold text-xl sm:text-3xl text-[var(--ink)] tabular-nums">
                {displayPublished}
              </div>
              <div className="text-[11px] sm:text-sm text-[var(--ink-soft)] mt-0.5 truncate">
                Published
              </div>
            </div>
            <div className="rounded-[18px] sm:rounded-[20px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] px-2 py-3.5 sm:px-3 sm:py-5">
              <div className="font-display font-extrabold text-xl sm:text-3xl text-[var(--ink)] tabular-nums">
                {displayReactions}
              </div>
              <div className="text-[11px] sm:text-sm text-[var(--ink-soft)] mt-0.5 truncate">
                Reactions
              </div>
            </div>
            <div className="rounded-[18px] sm:rounded-[20px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] px-2 py-3.5 sm:px-3 sm:py-5">
              <div className="font-display font-extrabold text-xl sm:text-3xl text-[var(--ink)] tabular-nums">
                {displayRelates}
              </div>
              <div className="text-[11px] sm:text-sm text-[var(--ink-soft)] mt-0.5 truncate">
                Relates
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-start mb-6 sm:mb-8">
          <h2 className="font-display font-extrabold text-[26px] sm:text-4xl tracking-[-0.02em] text-[var(--ink)] inline-block">
            How it stays safe
            <WavyUnderline className="mt-1 max-w-[160px] sm:max-w-[180px]" />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className={`rounded-[20px] border-[1.5px] border-[var(--hairline)] p-6 ${s.bg}`}
            >
              <div className="w-10 h-10 rounded-full bg-[var(--accent)] border-[1.5px] border-[var(--ink)] text-[#17151F] font-display font-extrabold text-lg flex items-center justify-center mb-4">
                {s.num}
              </div>
              <h3 className="font-display font-bold text-xl text-[var(--ink)] mb-2">
                {s.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-[var(--ink-soft)] leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Fresh on the wall */}
      {latestConfessions.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <h2 className="font-display font-extrabold text-[26px] sm:text-4xl tracking-[-0.02em] text-[var(--ink)] inline-block">
                Fresh on the wall
                <WavyUnderline className="mt-1 max-w-[140px] sm:max-w-[160px]" />
              </h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('wall')}>
              See all confessions
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latestConfessions.slice(0, 3).map((c) => (
              <ConfessionCard
                key={c.id}
                confession={c}
                userState={userReactions[c.id] || {}}
                onToggleRelate={onToggleRelate}
                onToggleReaction={onToggleReaction}
                onOpenDetail={onOpenDetail}
                onOpenReport={onOpenReport}
                onOpenStory={onOpenStory}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
