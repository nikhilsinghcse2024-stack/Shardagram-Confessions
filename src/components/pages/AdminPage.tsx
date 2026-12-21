import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  CheckSquare,
  Flag,
  Instagram,
  LogOut,
  Settings,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { CommentItem, Confession, PublicSettings, ReportItem } from '../../types';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../../lib/firebase';
import {
  subscribeAllCommentsAdmin,
  subscribeAllConfessionsAdmin,
  subscribeReportsAdmin,
} from '../../lib/store';
import { Button } from '../ui/Button';
import { WavyUnderline } from '../ui/Doodles';
import { useToast } from '../ui/Toast';
import { AdminQueue } from '../admin/AdminQueue';
import { AdminPublished } from '../admin/AdminPublished';
import { AdminReportsComments } from '../admin/AdminReportsComments';
import { AdminInstagramStudio } from '../admin/AdminInstagramStudio';
import { AdminAnalytics } from '../admin/AdminAnalytics';
import { AdminSettings } from '../admin/AdminSettings';

type AdminTab = 'queue' | 'published' | 'reports' | 'instagram' | 'analytics' | 'settings';

interface AdminPageProps {
  settings: PublicSettings;
}

export const AdminPage: React.FC<AdminPageProps> = ({ settings }) => {
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  const [tab, setTab] = useState<AdminTab>('published');
  const [igTargetId, setIgTargetId] = useState<string | null>(null);

  const [allConfessions, setAllConfessions] = useState<Confession[]>([]);
  const [allComments, setAllComments] = useState<CommentItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser?.email || !nextUser.emailVerified) {
        setAllowed(false);
        return;
      }
      try {
        const resp = await fetch(
          `/api/admin/allowlist-status?email=${encodeURIComponent(nextUser.email)}`
        );
        const ct = resp.headers.get('content-type') || '';
        if (resp.ok && ct.includes('application/json')) {
          const data = (await resp.json()) as { allowed?: boolean };
          setAllowed(Boolean(data.allowed));
          return;
        }
      } catch {
        // Backend API unavailable (e.g. static hosting like Vercel) — verify via Firestore rules.
      }
      try {
        await getDoc(doc(db, 'settings', 'moderation'));
        setAllowed(true);
      } catch {
        setAllowed(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user || !allowed) return;
    const u1 = subscribeAllConfessionsAdmin(setAllConfessions, () => {
      showToast('Firestore denied admin access. Verify your email in firestore.rules.', 'error');
    });
    const u2 = subscribeAllCommentsAdmin(setAllComments, () => {});
    const u3 = subscribeReportsAdmin(setReports, () => {});
    return () => {
      u1();
      u2();
      u3();
    };
  }, [authReady, user, allowed, showToast]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      showToast('Sign-in was cancelled or blocked.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto px-4 pt-20 text-center text-sm text-[var(--ink-soft)]">
        Checking moderator session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 pt-16 sm:pt-20">
        <div className="rounded-[24px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[var(--lavender)] border-[1.5px] border-[var(--ink)] flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 text-[var(--ink)]" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
            Moderator sign-in
          </h1>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
            This panel is restricted to allowlisted Shardagram Agra admins. Public visitors never sign in.
          </p>
          <Button fullWidth size="lg" onClick={handleSignIn}>
            Sign in with Google
          </Button>
        </div>
      </div>
    );
  }

  if (allowed === null) {
    return (
      <div className="max-w-md mx-auto px-4 pt-20 text-center text-sm text-[var(--ink-soft)]">
        Verifying permissions...
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="max-w-md mx-auto px-4 pt-16 sm:pt-20">
        <div className="rounded-[24px] border-[1.5px] border-rose-300 dark:border-rose-800 bg-[var(--card)] p-8 text-center space-y-4">
          <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
            Access restricted
          </h1>
          <p className="text-sm text-[var(--ink-soft)]">
            The signed-in account (<strong>{user.email}</strong>) is not on the admin allowlist.
          </p>
          <Button variant="outline" onClick={() => signOut(auth)}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  const published = allConfessions.filter((c) => c.status === 'approved');
  const queueCount = allConfessions.filter(
    (c) => c.status !== 'approved' && c.status !== 'rejected'
  ).length;
  const reportsBadge =
    reports.filter((r) => !r.resolved).length +
    allComments.filter((c) => c.status === 'pending' || c.status === 'hidden').length;

  const TABS: { id: AdminTab; label: string; Icon: React.ElementType; badge?: number }[] = [
    { id: 'queue', label: 'Queue', Icon: CheckSquare, badge: queueCount },
    { id: 'published', label: 'Published', Icon: SlidersHorizontal, badge: published.length },
    { id: 'reports', label: 'Reports & replies', Icon: Flag, badge: reportsBadge },
    { id: 'instagram', label: 'IG Export', Icon: Instagram },
    { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.02em] text-[var(--ink)] inline-block">
            Moderation studio
            <WavyUnderline className="mt-1 max-w-[160px]" />
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            Signed in as {user.email}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => signOut(auth)}>
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </Button>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {TABS.map(({ id, label, Icon, badge }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={[
              'inline-flex items-center gap-2 px-4 min-h-[42px] sm:min-h-[40px] rounded-full text-sm font-medium border-[1.5px] whitespace-nowrap shrink-0 snap-start cursor-pointer transition-colors',
              tab === id
                ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                : 'bg-[var(--card)] text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)]',
            ].join(' ')}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
            {typeof badge === 'number' && badge > 0 && (
              <span
                className={[
                  'text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums',
                  tab === id
                    ? 'bg-[var(--accent)] text-[#17151F]'
                    : 'bg-[var(--paper)] text-[var(--ink)]',
                ].join(' ')}
              >
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'queue' && <AdminQueue items={allConfessions} />}
      {tab === 'published' && (
        <AdminPublished
          published={published}
          onExportToInstagram={(c) => {
            setIgTargetId(c.id);
            setTab('instagram');
          }}
        />
      )}
      {tab === 'reports' && (
        <AdminReportsComments reports={reports} comments={allComments} />
      )}
      {tab === 'instagram' && (
        <AdminInstagramStudio published={published} initialSelectedId={igTargetId} />
      )}
      {tab === 'analytics' && <AdminAnalytics allConfessions={allConfessions} />}
      {tab === 'settings' && <AdminSettings settings={settings} />}
    </div>
  );
};
