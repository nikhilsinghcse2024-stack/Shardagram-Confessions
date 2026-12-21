import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Category,
  CommentItem,
  Confession,
  ConfessionStatus,
  DEFAULT_BANNED_WORDS,
  DEFAULT_PUBLIC_SETTINGS,
  ModerationSettings,
  PASTEL_ORDER,
  PastelKey,
  PublicSettings,
  ReactionKey,
  ReportItem,
  SAMPLE_CONFESSIONS,
  ScreeningResult,
  StatsCounter,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function mapConfession(id: string, data: Record<string, unknown>): Confession {
  const rawReactions = (data.reactions as Record<string, number>) || {};
  return {
    id,
    number: typeof data.number === 'number' ? data.number : 0,
    text: typeof data.text === 'string' ? data.text : '',
    category: (data.category as Category) || 'Other',
    mood: typeof data.mood === 'string' ? data.mood : undefined,
    pastel: (data.pastel as PastelKey) || 'peach',
    replyTo: typeof data.replyTo === 'number' ? data.replyTo : undefined,
    status: (data.status as ConfessionStatus) || 'pending',
    scheduledFor: typeof data.scheduledFor === 'string' ? data.scheduledFor : undefined,
    createdAt: toDate(data.createdAt),
    publishedAt: toDate(data.publishedAt),
    updatedAt: toDate(data.updatedAt),
    relateCount: typeof data.relateCount === 'number' ? data.relateCount : 0,
    reactions: {
      heart: rawReactions.heart ?? 0,
      laugh: rawReactions.laugh ?? 0,
      wow: rawReactions.wow ?? 0,
      sad: rawReactions.sad ?? 0,
      fire: rawReactions.fire ?? 0,
    },
    commentCount: typeof data.commentCount === 'number' ? data.commentCount : 0,
    reportCount: typeof data.reportCount === 'number' ? data.reportCount : 0,
    isPinned: Boolean(data.isPinned),
    isSample: Boolean(data.isSample),
    aiRisk: (data.aiRisk as Confession['aiRisk']) || 'ok',
    aiReasons: Array.isArray(data.aiReasons) ? (data.aiReasons as string[]) : [],
    flaggedPhrases: Array.isArray(data.flaggedPhrases)
      ? (data.flaggedPhrases as string[])
      : [],
    containsPersonalInfo: Boolean(data.containsPersonalInfo),
    selfHarm: Boolean(data.selfHarm),
    rejectionReason:
      typeof data.rejectionReason === 'string' ? data.rejectionReason : undefined,
  };
}

function mapComment(id: string, data: Record<string, unknown>): CommentItem {
  return {
    id,
    confessionId: typeof data.confessionId === 'string' ? data.confessionId : '',
    text: typeof data.text === 'string' ? data.text : '',
    status: (data.status as CommentItem['status']) || 'pending',
    createdAt: toDate(data.createdAt),
    reportCount: typeof data.reportCount === 'number' ? data.reportCount : 0,
  };
}

function mapReport(id: string, data: Record<string, unknown>): ReportItem {
  return {
    id,
    targetType: data.targetType === 'comment' ? 'comment' : 'confession',
    targetId: typeof data.targetId === 'string' ? data.targetId : '',
    reason: typeof data.reason === 'string' ? data.reason : '',
    resolved: Boolean(data.resolved),
    createdAt: toDate(data.createdAt),
  };
}

export function subscribeApprovedConfessions(
  pageLimit: number,
  onData: (items: Confession[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'confessions';
  const q = query(
    collection(db, path),
    where('status', '==', 'approved'),
    orderBy('createdAt', 'desc'),
    limit(Math.min(100, Math.max(20, pageLimit)))
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => mapConfession(d.id, d.data()));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function fetchApprovedConfessionByNumber(
  number: number
): Promise<Confession | null> {
  if (!Number.isInteger(number) || number < 1) return null;
  try {
    const q = query(
      collection(db, 'confessions'),
      where('status', '==', 'approved'),
      where('number', '==', number),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapConfession(d.id, d.data());
  } catch {
    return null;
  }
}

export function subscribeAllConfessionsAdmin(
  onData: (items: Confession[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'confessions';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => mapConfession(d.id, d.data()))),
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeApprovedComments(
  confessionId: string,
  onData: (items: CommentItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'comments';
  const q = query(
    collection(db, path),
    where('confessionId', '==', confessionId),
    where('status', '==', 'approved'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => mapComment(d.id, d.data()))),
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeAllCommentsAdmin(
  onData: (items: CommentItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'comments';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => mapComment(d.id, d.data()))),
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeReportsAdmin(
  onData: (items: ReportItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'reports';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => mapReport(d.id, d.data()))),
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribePublicSettings(
  onData: (settings: PublicSettings) => void
): () => void {
  const ref = doc(db, 'settings', 'public');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_PUBLIC_SETTINGS);
        return;
      }
      const d = snap.data();
      onData({
        sponsorEnabled: Boolean(d.sponsorEnabled),
        sponsorLabel:
          typeof d.sponsorLabel === 'string'
            ? d.sponsorLabel
            : DEFAULT_PUBLIC_SETTINGS.sponsorLabel,
        sponsorBrand: typeof d.sponsorBrand === 'string' ? d.sponsorBrand : '',
        sponsorText: typeof d.sponsorText === 'string' ? d.sponsorText : '',
        sponsorUrl: typeof d.sponsorUrl === 'string' ? d.sponsorUrl : '',
        sponsorLogoUrl: typeof d.sponsorLogoUrl === 'string' ? d.sponsorLogoUrl : '',
        submissionsOpen:
          typeof d.submissionsOpen === 'boolean' ? d.submissionsOpen : true,
        rateLimitPerHour:
          typeof d.rateLimitPerHour === 'number' ? d.rateLimitPerHour : 3,
        rulesIntro:
          typeof d.rulesIntro === 'string' &&
          d.rulesIntro !==
            'Shardagram Confessions is a safe, anonymous corner for Sharda University Agra students to share funny moments, campus stories, crushes, and honest thoughts. Every post is reviewed by student moderators before it goes live.' &&
          d.rulesIntro !==
            'Shardagram Confessions is a safe, anonymous corner for Sharda University Agra students to share funny moments, campus stories, crushes, and honest thoughts. Automated safety checks block personal details and banned words before posts go live, and anything reported 3 times is automatically hidden for review.'
            ? d.rulesIntro
            : DEFAULT_PUBLIC_SETTINGS.rulesIntro,
        rulesNeverPost: Array.isArray(d.rulesNeverPost)
          ? (d.rulesNeverPost as string[]).map((rule) => {
              if (
                rule ===
                'Full names, nicknames that point to one person, or any identifying details of students, staff, or teachers.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[0];
              }
              if (
                rule ===
                'Phone numbers, emails, WhatsApp links, Instagram/Snapchat @handles, or external URLs.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[1];
              }
              if (
                rule ===
                'Roll numbers, ERP IDs, room numbers with names, or hostel block call-outs targeting someone.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[2];
              }
              if (
                rule ===
                'Accusations of crimes, cheating, or misconduct aimed at identifiable people.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[3];
              }
              if (
                rule ===
                'Explicit sexual content, non-consensual photos/rumours, or body shaming.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[4];
              }
              if (
                rule ===
                'Hate speech, slurs, ragging threats, bullying, or targeted harassment.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[5];
              }
              if (
                rule ===
                'Ads, promotional spam, or copy-pasted chain messages.'
              ) {
                return DEFAULT_PUBLIC_SETTINGS.rulesNeverPost[7];
              }
              return rule;
            })
          : DEFAULT_PUBLIC_SETTINGS.rulesNeverPost,
        updatedAt: toDate(d.updatedAt),
      });
    },
    () => onData(DEFAULT_PUBLIC_SETTINGS)
  );
}

export function subscribeStatsCounter(
  onData: (stats: StatsCounter) => void
): () => void {
  const ref = doc(db, 'counters', 'stats');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData({
          nextConfessionNumber: 1,
          publishedCount: 0,
          reactionsCount: 0,
          relatesCount: 0,
          totalSubmitted: 0,
          totalApproved: 0,
          seededSamples: false,
        });
        return;
      }
      const d = snap.data();
      onData({
        nextConfessionNumber: d.nextConfessionNumber ?? 1,
        publishedCount: d.publishedCount ?? 0,
        reactionsCount: d.reactionsCount ?? 0,
        relatesCount: d.relatesCount ?? 0,
        totalSubmitted: d.totalSubmitted ?? 0,
        totalApproved: d.totalApproved ?? 0,
        seededSamples: Boolean(d.seededSamples),
      });
    },
    () => {
      // keep silent default on read error
    }
  );
}

export async function submitScreenedConfession(params: {
  text: string;
  category: Category;
  mood?: string;
  pastel: PastelKey;
  replyTo?: number;
  screening: ScreeningResult;
}): Promise<void> {
  // Never store or publish crisis/self-harm submissions.
  if (params.screening.decision === 'care') {
    return;
  }

  const newRef = doc(collection(db, 'confessions'));
  const statsRef = doc(db, 'counters', 'stats');

  const basePayload: Record<string, unknown> = {
    text: params.text.trim().slice(0, 600),
    category: params.category,
    pastel: params.pastel || PASTEL_ORDER[Math.floor(Math.random() * PASTEL_ORDER.length)],
    status: 'approved',
    createdAt: serverTimestamp(),
    publishedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    relateCount: 0,
    reactions: { heart: 0, laugh: 0, wow: 0, sad: 0, fire: 0 },
    commentCount: 0,
    reportCount: 0,
    isPinned: false,
    isSample: false,
    aiRisk: 'ok',
    aiReasons: [],
    flaggedPhrases: [],
    containsPersonalInfo: false,
    selfHarm: false,
  };

  if (params.mood && params.mood.trim()) {
    basePayload.mood = params.mood.trim().slice(0, 8);
  }
  if (typeof params.replyTo === 'number' && params.replyTo >= 1) {
    basePayload.replyTo = Math.floor(params.replyTo);
  }

  try {
    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      if (statsSnap.exists()) {
        const d = statsSnap.data();
        const currentNext = Number(d.nextConfessionNumber || 1);
        const currentSubmitted = Number(d.totalSubmitted || 0);
        const currentPublished = Number(d.publishedCount || 0);
        const currentApproved = Number(d.totalApproved || 0);
        tx.set(newRef, { ...basePayload, number: currentNext });
        tx.update(statsRef, {
          nextConfessionNumber: currentNext + 1,
          totalSubmitted: currentSubmitted + 1,
          publishedCount: currentPublished + 1,
          totalApproved: currentApproved + 1,
        });
      } else {
        // Fallback when admin hasn't initialized counters/stats yet
        const assignedNumber = Math.max(1, Math.floor(Date.now() / 1000) % 100000);
        tx.set(newRef, { ...basePayload, number: assignedNumber });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'confessions');
  }
}

export async function toggleRelate(
  confession: Confession,
  delta: 1 | -1
): Promise<void> {
  const confRef = doc(db, 'confessions', confession.id);
  const statsRef = doc(db, 'counters', 'stats');
  try {
    await runTransaction(db, async (tx) => {
      const [snap, statsSnap] = await Promise.all([
        tx.get(confRef),
        tx.get(statsRef),
      ]);
      if (!snap.exists()) return;
      const cur = Number(snap.data().relateCount || 0);
      const next = Math.max(0, cur + delta);
      if (next === cur) return;
      tx.update(confRef, { relateCount: next });

      if (statsSnap.exists()) {
        const curStat = Number(statsSnap.data().relatesCount || 0);
        const nextStat = Math.max(0, curStat + (next - cur));
        if (nextStat !== curStat) {
          tx.update(statsRef, { relatesCount: nextStat });
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `confessions/${confession.id}`);
  }
}

export async function toggleReaction(
  confession: Confession,
  key: ReactionKey,
  delta: 1 | -1
): Promise<void> {
  const confRef = doc(db, 'confessions', confession.id);
  const statsRef = doc(db, 'counters', 'stats');
  try {
    await runTransaction(db, async (tx) => {
      const [snap, statsSnap] = await Promise.all([
        tx.get(confRef),
        tx.get(statsRef),
      ]);
      if (!snap.exists()) return;
      const reactions = {
        heart: Number(snap.data().reactions?.heart || 0),
        laugh: Number(snap.data().reactions?.laugh || 0),
        wow: Number(snap.data().reactions?.wow || 0),
        sad: Number(snap.data().reactions?.sad || 0),
        fire: Number(snap.data().reactions?.fire || 0),
      };
      const prevVal = reactions[key];
      const nextVal = Math.max(0, prevVal + delta);
      if (nextVal === prevVal) return;
      reactions[key] = nextVal;
      tx.update(confRef, { reactions });

      if (statsSnap.exists()) {
        const curStat = Number(statsSnap.data().reactionsCount || 0);
        const nextStat = Math.max(0, curStat + (nextVal - prevVal));
        if (nextStat !== curStat) {
          tx.update(statsRef, { reactionsCount: nextStat });
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `confessions/${confession.id}`);
  }
}

export async function submitComment(
  confessionId: string,
  text: string
): Promise<void> {
  const path = 'comments';
  const commentRef = doc(collection(db, path));
  const confRef = doc(db, 'confessions', confessionId);
  try {
    await runTransaction(db, async (tx) => {
      const confSnap = await tx.get(confRef);
      if (!confSnap.exists() || confSnap.data().status !== 'approved') {
        throw new Error('This confession is no longer available for replies.');
      }
      const nextCount = Number(confSnap.data().commentCount || 0) + 1;
      tx.set(commentRef, {
        confessionId,
        text: text.trim().slice(0, 300),
        status: 'approved',
        createdAt: serverTimestamp(),
        reportCount: 0,
      });
      tx.update(confRef, { commentCount: nextCount });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitReport(
  targetType: 'confession' | 'comment',
  targetId: string,
  reason: string
): Promise<{ autoHidden: boolean }> {
  const reportRef = doc(collection(db, 'reports'));
  const targetRef = doc(
    db,
    targetType === 'confession' ? 'confessions' : 'comments',
    targetId
  );

  let autoHidden = false;
  try {
    await runTransaction(db, async (tx) => {
      const targetSnap = await tx.get(targetRef);
      if (!targetSnap.exists()) return;
      const curReports = Number(targetSnap.data().reportCount || 0);
      const nextReports = curReports + 1;
      tx.set(reportRef, {
        targetType,
        targetId,
        reason: reason.trim().slice(0, 200),
        resolved: false,
        createdAt: serverTimestamp(),
      });
      if (nextReports >= 3) {
        autoHidden = true;
        tx.update(targetRef, { reportCount: nextReports, status: 'hidden' });
      } else {
        tx.update(targetRef, { reportCount: nextReports });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'reports');
  }
  return { autoHidden };
}

// ---------------------------------------------------------------------------
// Admin Operations
// ---------------------------------------------------------------------------

export async function adminApproveConfession(
  confession: Confession,
  overrides?: { text?: string; category?: Category }
): Promise<void> {
  const ref = doc(db, 'confessions', confession.id);
  const statsRef = doc(db, 'counters', 'stats');
  try {
    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      const wasApproved = confession.status === 'approved';
      tx.update(ref, {
        status: 'approved',
        text: (overrides?.text ?? confession.text).trim().slice(0, 600),
        category: overrides?.category ?? confession.category,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (!wasApproved && statsSnap.exists()) {
        tx.update(statsRef, {
          publishedCount: increment(1),
          totalApproved: increment(1),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `confessions/${confession.id}`);
  }
}

export async function adminUpdateConfessionStatus(
  confession: Confession,
  status: ConfessionStatus,
  extra?: { rejectionReason?: string; scheduledFor?: string; text?: string; category?: Category }
): Promise<void> {
  const ref = doc(db, 'confessions', confession.id);
  const statsRef = doc(db, 'counters', 'stats');
  try {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (extra?.text !== undefined) payload.text = extra.text.trim().slice(0, 600);
    if (extra?.category !== undefined) payload.category = extra.category;
    if (extra?.rejectionReason !== undefined) {
      payload.rejectionReason = extra.rejectionReason.trim().slice(0, 240);
    }
    if (extra?.scheduledFor !== undefined) {
      payload.scheduledFor = extra.scheduledFor.slice(0, 40);
    }
    if (status === 'approved') {
      payload.publishedAt = serverTimestamp();
    }

    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      tx.update(ref, payload);
      if (statsSnap.exists()) {
        const curPub = Number(statsSnap.data().publishedCount || 0);
        if (confession.status !== 'approved' && status === 'approved') {
          tx.update(statsRef, {
            publishedCount: curPub + 1,
            totalApproved: increment(1),
          });
        } else if (confession.status === 'approved' && status !== 'approved') {
          tx.update(statsRef, {
            publishedCount: Math.max(0, curPub - 1),
          });
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `confessions/${confession.id}`);
  }
}

export async function adminPinConfession(
  targetId: string,
  allApproved: Confession[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const c of allApproved) {
      if (c.id === targetId) {
        batch.update(doc(db, 'confessions', c.id), {
          isPinned: !c.isPinned,
          updatedAt: serverTimestamp(),
        });
      } else if (c.isPinned) {
        batch.update(doc(db, 'confessions', c.id), {
          isPinned: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'confessions');
  }
}

export async function adminDeleteConfession(confession: Confession): Promise<void> {
  const statsRef = doc(db, 'counters', 'stats');
  try {
    await deleteDoc(doc(db, 'confessions', confession.id));
    if (confession.status === 'approved') {
      const snap = await getDoc(statsRef);
      if (snap.exists()) {
        await updateDoc(statsRef, {
          publishedCount: Math.max(0, Number(snap.data().publishedCount || 0) - 1),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `confessions/${confession.id}`);
  }
}

export async function adminModerateComment(
  comment: CommentItem,
  status: 'approved' | 'rejected' | 'hidden'
): Promise<void> {
  const commentRef = doc(db, 'comments', comment.id);
  const confRef = doc(db, 'confessions', comment.confessionId);
  try {
    await runTransaction(db, async (tx) => {
      const confSnap = await tx.get(confRef);
      tx.update(commentRef, { status });
      if (confSnap.exists()) {
        const cur = Number(confSnap.data().commentCount || 0);
        if (comment.status !== 'approved' && status === 'approved') {
          tx.update(confRef, { commentCount: cur + 1 });
        } else if (comment.status === 'approved' && status !== 'approved') {
          tx.update(confRef, { commentCount: Math.max(0, cur - 1) });
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `comments/${comment.id}`);
  }
}

export async function adminDeleteComment(comment: CommentItem): Promise<void> {
  try {
    await deleteDoc(doc(db, 'comments', comment.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `comments/${comment.id}`);
  }
}

export async function adminResolveReport(reportId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), { resolved: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function adminSavePublicSettings(
  settings: Omit<PublicSettings, 'updatedAt'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'public'), {
      sponsorEnabled: Boolean(settings.sponsorEnabled),
      sponsorLabel: (settings.sponsorLabel || '').slice(0, 80),
      sponsorBrand: (settings.sponsorBrand || '').slice(0, 80),
      sponsorText: (settings.sponsorText || '').slice(0, 180),
      sponsorUrl: (settings.sponsorUrl || '').slice(0, 300),
      sponsorLogoUrl: (settings.sponsorLogoUrl || '').slice(0, 300),
      submissionsOpen: Boolean(settings.submissionsOpen),
      rateLimitPerHour: Math.max(1, Math.min(20, Math.floor(settings.rateLimitPerHour || 3))),
      rulesIntro: (settings.rulesIntro || '').slice(0, 600),
      rulesNeverPost: settings.rulesNeverPost
        .map((r) => r.trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 25),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/public');
  }
}

export async function adminGetModerationSettings(): Promise<ModerationSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'moderation'));
    if (!snap.exists()) {
      return { bannedWords: DEFAULT_BANNED_WORDS, updatedAt: null };
    }
    const d = snap.data();
    return {
      bannedWords: Array.isArray(d.bannedWords)
        ? (d.bannedWords as string[])
        : DEFAULT_BANNED_WORDS,
      updatedAt: toDate(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/moderation');
  }
}

export async function adminSaveModerationSettings(
  bannedWords: string[]
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'moderation'), {
      bannedWords: bannedWords
        .map((w) => w.trim().toLowerCase().slice(0, 60))
        .filter(Boolean)
        .slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/moderation');
  }
}

export async function adminSeedSamples(): Promise<number> {
  const statsRef = doc(db, 'counters', 'stats');
  try {
    const batch = writeBatch(db);
    let totalReactions = 0;
    let totalRelates = 0;
    const now = Date.now();

    for (const s of SAMPLE_CONFESSIONS) {
      const ref = doc(db, 'confessions', `sample-${s.number}`);
      const created = Timestamp.fromMillis(now - s.daysAgo * 86400 * 1000);
      totalRelates += s.relateCount;
      totalReactions +=
        s.reactions.heart +
        s.reactions.laugh +
        s.reactions.wow +
        s.reactions.sad +
        s.reactions.fire;

      batch.set(ref, {
        number: s.number,
        text: s.text,
        category: s.category,
        mood: s.mood,
        pastel: s.pastel,
        status: 'approved',
        createdAt: created,
        publishedAt: created,
        updatedAt: created,
        relateCount: s.relateCount,
        reactions: s.reactions,
        commentCount: 0,
        reportCount: 0,
        isPinned: s.isPinned,
        isSample: true,
        aiRisk: 'ok',
        aiReasons: [],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
      });
    }

    batch.set(statsRef, {
      nextConfessionNumber: 11,
      publishedCount: SAMPLE_CONFESSIONS.length,
      reactionsCount: totalReactions,
      relatesCount: totalRelates,
      totalSubmitted: SAMPLE_CONFESSIONS.length,
      totalApproved: SAMPLE_CONFESSIONS.length,
      seededSamples: true,
    });

    const pubSettingsRef = doc(db, 'settings', 'public');
    const pubSnap = await getDoc(pubSettingsRef);
    if (!pubSnap.exists()) {
      batch.set(pubSettingsRef, {
        ...DEFAULT_PUBLIC_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return SAMPLE_CONFESSIONS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'confessions');
  }
}

export async function adminDeleteAllSamples(): Promise<number> {
  try {
    const q = query(
      collection(db, 'confessions'),
      where('isSample', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return 0;

    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();

    const statsRef = doc(db, 'counters', 'stats');
    const statsSnap = await getDoc(statsRef);
    if (statsSnap.exists()) {
      await updateDoc(statsRef, {
        publishedCount: Math.max(
          0,
          Number(statsSnap.data().publishedCount || 0) - snap.size
        ),
        seededSamples: false,
      });
    }
    return snap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'confessions');
  }
}

export function exportConfessionsToCsv(confessions: Confession[]): void {
  const headers = [
    'Number',
    'Category',
    'Mood',
    'Text',
    'Relates',
    'Heart',
    'Laugh',
    'Wow',
    'Sad',
    'Fire',
    'Comments',
    'Pinned',
    'Sample',
    'PublishedAt',
  ];
  const escape = (val: string | number | boolean) =>
    `"${String(val).replace(/"/g, '""')}"`;

  const rows = confessions.map((c) =>
    [
      c.number,
      c.category,
      c.mood || '',
      c.text,
      c.relateCount,
      c.reactions.heart,
      c.reactions.laugh,
      c.reactions.wow,
      c.reactions.sad,
      c.reactions.fire,
      c.commentCount,
      c.isPinned ? 'yes' : 'no',
      c.isSample ? 'yes' : 'no',
      c.publishedAt ? c.publishedAt.toISOString() : '',
    ]
      .map(escape)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shardagram-confessions-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
