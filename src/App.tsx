import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  AppRoute,
  Confession,
  DEFAULT_PUBLIC_SETTINGS,
  PublicSettings,
  ReactionKey,
  StatsCounter,
} from './types';
import {
  getInitialTheme,
  getUserReactionsMap,
  persistTheme,
  setUserReactionState,
  UserReactionState,
} from './lib/device';
import {
  subscribeApprovedConfessions,
  subscribePublicSettings,
  subscribeStatsCounter,
  toggleReaction,
  toggleRelate,
} from './lib/store';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastProvider, useToast } from './components/ui/Toast';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ConfessionModal, ReportModal } from './components/ConfessionModal';
import { StoryShareModal } from './components/StoryShareModal';
import { SplashPreview } from './components/SplashPreview';
import { HomePage } from './components/pages/HomePage';
import { WallPage } from './components/pages/WallPage';
import { ConfessPage } from './components/pages/ConfessPage';
import { TopPage } from './components/pages/TopPage';
import { RulesPage } from './components/pages/RulesPage';
const AdminPage = lazy(() =>
  import('./components/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function routeFromPath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/wall' || clean === '/feed') return 'wall';
  if (clean === '/confess') return 'confess';
  if (clean === '/top') return 'top';
  if (clean === '/rules' || clean === '/privacy') return 'rules';
  if (clean === '/admin') return 'admin';
  return 'home';
}

function pathFromRoute(route: AppRoute): string {
  switch (route) {
    case 'wall':
      return '/feed';
    case 'confess':
      return '/confess';
    case 'top':
      return '/top';
    case 'rules':
      return '/rules';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

function AppInner() {
  const { showToast } = useToast();
  const [route, setRoute] = useState<AppRoute>(() =>
    routeFromPath(window.location.pathname)
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme());

  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageLimit, setPageLimit] = useState(20);
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_PUBLIC_SETTINGS);
  const [stats, setStats] = useState<StatsCounter>({
    nextConfessionNumber: 1,
    publishedCount: 0,
    reactionsCount: 0,
    relatesCount: 0,
    totalSubmitted: 0,
    totalApproved: 0,
    seededSamples: false,
  });

  const [userReactions, setUserReactions] = useState<Record<string, UserReactionState>>(
    () => getUserReactionsMap()
  );
  const [activeConfession, setActiveConfession] = useState<Confession | null>(null);
  const [reportTarget, setReportTarget] = useState<Confession | null>(null);
  const [storyTarget, setStoryTarget] = useState<Confession | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    persistTheme(theme);
  }, [theme]);

  // History navigation
  useEffect(() => {
    const onPop = () => setRoute(routeFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const targetPath = pathFromRoute(next);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Firestore real-time listeners
  useEffect(() => {
    setLoading(true);
    const unsub = subscribeApprovedConfessions(
      pageLimit,
      (items) => {
        setConfessions(items);
        setLoading(false);
        // Handle deep-link ?c=NUMBER on first load
        const params = new URLSearchParams(window.location.search);
        const deepNum = params.get('c');
        if (deepNum) {
          const match = items.find((c) => String(c.number) === deepNum);
          if (match) setActiveConfession(match);
        }
      },
      () => {
        setLoading(false);
        showToast('Could not load the confession wall right now.', 'error');
      }
    );
    return unsub;
  }, [pageLimit, showToast]);

  useEffect(() => subscribePublicSettings(setSettings), []);
  useEffect(() => subscribeStatsCounter(setStats), []);

  // Keep detail modal synced with live updates
  useEffect(() => {
    if (!activeConfession) return;
    const latest = confessions.find((c) => c.id === activeConfession.id);
    if (latest) setActiveConfession(latest);
  }, [confessions, activeConfession?.id]);

  const handleToggleRelate = useCallback(
    async (confession: Confession) => {
      const prev = userReactions[confession.id] || {};
      const nextActive = !prev.relate;
      const delta: 1 | -1 = nextActive ? 1 : -1;

      const updatedUserState: UserReactionState = { ...prev, relate: nextActive };
      setUserReactions((map) => ({ ...map, [confession.id]: updatedUserState }));
      setUserReactionState(confession.id, updatedUserState);

      // Optimistic update
      setConfessions((list) =>
        list.map((c) =>
          c.id === confession.id
            ? { ...c, relateCount: Math.max(0, c.relateCount + delta) }
            : c
        )
      );

      try {
        await toggleRelate(confession, delta);
      } catch {
        // Revert local toggle on error
        setUserReactions((map) => ({ ...map, [confession.id]: prev }));
        setUserReactionState(confession.id, prev);
        showToast('Could not save your relate. Please try again.', 'error');
      }
    },
    [userReactions, showToast]
  );

  const handleToggleReaction = useCallback(
    async (confession: Confession, key: ReactionKey) => {
      const prev = userReactions[confession.id] || {};
      const prevReactions = prev.reactions || {};
      const nextActive = !prevReactions[key];
      const delta: 1 | -1 = nextActive ? 1 : -1;

      const updatedUserState: UserReactionState = {
        ...prev,
        reactions: { ...prevReactions, [key]: nextActive },
      };
      setUserReactions((map) => ({ ...map, [confession.id]: updatedUserState }));
      setUserReactionState(confession.id, updatedUserState);

      // Optimistic update
      setConfessions((list) =>
        list.map((c) =>
          c.id === confession.id
            ? {
                ...c,
                reactions: {
                  ...c.reactions,
                  [key]: Math.max(0, c.reactions[key] + delta),
                },
              }
            : c
        )
      );

      try {
        await toggleReaction(confession, key, delta);
      } catch {
        setUserReactions((map) => ({ ...map, [confession.id]: prev }));
        setUserReactionState(confession.id, prev);
        showToast('Could not save your reaction. Please try again.', 'error');
      }
    },
    [userReactions, showToast]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      <SplashPreview theme={theme} />
      <Header
        route={route}
        navigate={navigate}
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            stats={stats}
            latestConfessions={confessions}
            userReactions={userReactions}
            navigate={navigate}
            onToggleRelate={handleToggleRelate}
            onToggleReaction={handleToggleReaction}
            onOpenDetail={setActiveConfession}
            onOpenReport={setReportTarget}
            onOpenStory={setStoryTarget}
          />
        )}
        {route === 'wall' && (
          <WallPage
            confessions={confessions}
            loading={loading}
            hasMore={confessions.length >= pageLimit && pageLimit < 100}
            onLoadMore={() => setPageLimit((n) => n + 20)}
            settings={settings}
            userReactions={userReactions}
            onToggleRelate={handleToggleRelate}
            onToggleReaction={handleToggleReaction}
            onOpenDetail={setActiveConfession}
            onOpenReport={setReportTarget}
            onOpenStory={setStoryTarget}
            navigate={navigate}
          />
        )}
        {route === 'confess' && (
          <ConfessPage settings={settings} navigate={navigate} />
        )}
        {route === 'top' && (
          <TopPage
            confessions={confessions}
            userReactions={userReactions}
            onToggleRelate={handleToggleRelate}
            onToggleReaction={handleToggleReaction}
            onOpenDetail={setActiveConfession}
            onOpenReport={setReportTarget}
            onOpenStory={setStoryTarget}
            navigate={navigate}
          />
        )}
        {route === 'rules' && (
          <RulesPage settings={settings} navigate={navigate} />
        )}
        {route === 'admin' && (
          <Suspense
            fallback={
              <div className="max-w-md mx-auto px-4 pt-20 text-center text-sm text-[var(--ink-soft)]">
                Loading moderation studio...
              </div>
            }
          >
            <AdminPage settings={settings} />
          </Suspense>
        )}
      </main>

      <Footer navigate={navigate} />

      <ConfessionModal
        confession={activeConfession}
        onClose={() => {
          setActiveConfession(null);
          if (window.location.search.includes('c=')) {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }}
        userState={activeConfession ? userReactions[activeConfession.id] || {} : {}}
        onToggleRelate={handleToggleRelate}
        onToggleReaction={handleToggleReaction}
        onOpenReport={(c) => {
          setActiveConfession(null);
          setReportTarget(c);
        }}
        onOpenStory={(c) => {
          setActiveConfession(null);
          setStoryTarget(c);
        }}
      />

      <ReportModal
        confession={reportTarget}
        onClose={() => setReportTarget(null)}
      />

      <StoryShareModal
        confession={storyTarget}
        onClose={() => setStoryTarget(null)}
        appTheme={theme}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </ErrorBoundary>
  );
}
