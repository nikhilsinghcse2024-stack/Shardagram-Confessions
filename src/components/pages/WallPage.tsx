import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  AppRoute,
  CATEGORIES,
  Category,
  Confession,
  PublicSettings,
  ReactionKey,
} from '../../types';
import { UserReactionState } from '../../lib/device';
import { sanitizeExternalUrl } from '../../lib/moderation';
import { ConfessionCard } from '../ConfessionCard';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Card';
import { WavyUnderline } from '../ui/Doodles';
import { ConfessionSkeletonGrid } from '../ui/Skeleton';

type SortMode = 'latest' | 'related' | 'trending';

interface WallPageProps {
  confessions: Confession[];
  loading: boolean;
  loadError?: boolean;
  onRetry?: () => void;
  hasMore: boolean;
  onLoadMore: () => void;
  settings: PublicSettings;
  userReactions: Record<string, UserReactionState>;
  onToggleRelate: (confession: Confession) => void;
  onToggleReaction: (confession: Confession, key: ReactionKey) => void;
  onOpenDetail: (confession: Confession) => void;
  onOpenReport: (confession: Confession) => void;
  onOpenStory: (confession: Confession) => void;
  navigate: (route: AppRoute) => void;
}

function trendingScore(c: Confession): number {
  const totalReact =
    c.reactions.heart +
    c.reactions.laugh +
    c.reactions.wow +
    c.reactions.sad +
    c.reactions.fire +
    c.relateCount * 1.4;
  const ageHours = c.publishedAt
    ? Math.max(1, (Date.now() - c.publishedAt.getTime()) / 3_600_000)
    : c.createdAt
    ? Math.max(1, (Date.now() - c.createdAt.getTime()) / 3_600_000)
    : 24;
  return totalReact / Math.pow(ageHours + 6, 0.75);
}

export const WallPage: React.FC<WallPageProps> = ({
  confessions,
  loading,
  loadError = false,
  onRetry,
  hasMore,
  onLoadMore,
  settings,
  userReactions,
  onToggleRelate,
  onToggleReaction,
  onOpenDetail,
  onOpenReport,
  onOpenStory,
  navigate,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [sortMode, setSortMode] = useState<SortMode>('latest');

  const pinnedConfession = useMemo(
    () => confessions.find((c) => c.isPinned) || null,
    [confessions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = confessions.filter((c) => {
      if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
      if (q) {
        const hitText = c.text.toLowerCase().includes(q);
        const hitNum = String(c.number) === q.replace(/^#/, '');
        const hitCat = c.category.toLowerCase().includes(q);
        if (!hitText && !hitNum && !hitCat) return false;
      }
      return true;
    });

    if (sortMode === 'related') {
      list = [...list].sort((a, b) => b.relateCount - a.relateCount);
    } else if (sortMode === 'trending') {
      list = [...list].sort((a, b) => trendingScore(b) - trendingScore(a));
    } else {
      list = [...list].sort(
        (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0)
      );
    }

    if (pinnedConfession && !q && selectedCategory === 'All' && sortMode === 'latest') {
      list = list.filter((c) => c.id !== pinnedConfession.id);
    }
    return list;
  }, [confessions, search, selectedCategory, sortMode, pinnedConfession]);

  const sponsorHref = sanitizeExternalUrl(settings.sponsorUrl);
  const sponsorLogo = sanitizeExternalUrl(settings.sponsorLogoUrl);
  const showSponsor = Boolean(settings.sponsorEnabled && settings.sponsorBrand?.trim());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 space-y-5 sm:space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-[30px] sm:text-5xl tracking-[-0.03em] text-[var(--ink)] inline-block leading-tight">
            The Confession Wall
            <WavyUnderline className="mt-1 max-w-[170px] sm:max-w-[200px]" />
          </h1>
          <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[var(--ink-soft)]">
            Real stories from Sharda University Agra Students, updated live.
          </p>
        </div>
        <Button onClick={() => navigate('confess')} className="w-full sm:w-auto">
          Write a confession
        </Button>
      </div>

      {/* Optional configurable Sponsor Banner */}
      {showSponsor && (
        <div className="rounded-[18px] border-[1.5px] border-[var(--ink)]/20 bg-[var(--butter)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {sponsorLogo && (
              <img
                src={sponsorLogo}
                alt={settings.sponsorBrand}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-[var(--ink)]/20 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--ink)]">
                {settings.sponsorLabel || 'Confession Friday, presented by'}{' '}
                <span>{settings.sponsorBrand}</span>
              </p>
              {settings.sponsorText && (
                <p className="text-xs sm:text-sm text-[var(--ink-soft)] truncate">
                  {settings.sponsorText}
                </p>
              )}
            </div>
          </div>
          {sponsorHref && (
            <a
              href={sponsorHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-4 min-h-[36px] text-xs font-semibold bg-[var(--ink)] text-[var(--paper)] whitespace-nowrap shrink-0 hover:opacity-90"
            >
              Visit
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Confession of the Week */}
      {pinnedConfession &&
        !search.trim() &&
        selectedCategory === 'All' &&
        sortMode === 'latest' && (
          <ConfessionCard
            featured
            confession={pinnedConfession}
            userState={userReactions[pinnedConfession.id] || {}}
            onToggleRelate={onToggleRelate}
            onToggleReaction={onToggleReaction}
            onOpenDetail={onOpenDetail}
            onOpenReport={onOpenReport}
            onOpenStory={onOpenStory}
          />
        )}

      {/* Search & Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 text-[var(--ink-mute)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by text, category, or #number..."
            aria-label="Search confessions"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-[var(--card)] border-[1.5px] border-[var(--hairline)] text-base sm:text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Sort confessions"
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-full bg-[var(--card)] border-[1.5px] border-[var(--hairline)] w-full sm:w-auto"
        >
          {(
            [
              { id: 'latest', label: 'Latest' },
              { id: 'related', label: 'Most related' },
              { id: 'trending', label: 'Trending' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={sortMode === t.id}
              onClick={() => setSortMode(t.id)}
              className={[
                'px-2.5 sm:px-3.5 min-h-[38px] sm:min-h-[34px] rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors truncate',
                sortMode === t.id
                  ? 'bg-[var(--ink)] text-[var(--paper)]'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]',
              ].join(' ')}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        <Chip
          active={selectedCategory === 'All'}
          onClick={() => setSelectedCategory('All')}
        >
          All
        </Chip>
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            active={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </Chip>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <ConfessionSkeletonGrid count={6} />
      ) : loadError && confessions.length === 0 ? (
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-10 text-center space-y-3">
          <h2 className="font-display font-bold text-xl text-[var(--ink)]">
            Couldn&apos;t load the wall right now
          </h2>
          <p className="text-sm text-[var(--ink-soft)] max-w-sm mx-auto">
            Please check your connection and try again to see the latest confessions.
          </p>
          {onRetry && (
            <div className="pt-2 flex justify-center">
              <Button size="sm" onClick={onRetry}>
                Try again
              </Button>
            </div>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-10 text-center space-y-3">
          <h2 className="font-display font-bold text-xl text-[var(--ink)]">
            No confessions match right now
          </h2>
          <p className="text-sm text-[var(--ink-soft)] max-w-sm mx-auto">
            Try clearing your filters, or be the first to drop something for this category.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            {(search || selectedCategory !== 'All') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
              >
                Clear filters
              </Button>
            )}
            <Button size="sm" onClick={() => navigate('confess')}>
              Confess something
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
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

          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={onLoadMore}>
                Load more confessions
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
