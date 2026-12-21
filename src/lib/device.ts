import { ReactionKey } from '../types';

const DEVICE_ID_KEY = 'shardagram_device_id';
const DRAFT_KEY = 'shardagram_confession_draft';
const REACTIONS_KEY = 'shardagram_user_reactions';
const REPORTS_KEY = 'shardagram_user_reports';
const THEME_KEY = 'shardagram_theme';

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.length >= 12) return existing;
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const id = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(DEVICE_ID_KEY, id);
    return id;
  } catch {
    return 'ephemeral-device';
  }
}

export interface ConfessionDraft {
  text: string;
  category: string;
  mood: string;
  replyTo: string;
}

export function loadDraft(): ConfessionDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConfessionDraft;
  } catch {
    return null;
  }
}

export function saveDraft(draft: ConfessionDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage errors
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export interface UserReactionState {
  relate?: boolean;
  reactions?: Partial<Record<ReactionKey, boolean>>;
}

export function getUserReactionsMap(): Record<string, UserReactionState> {
  try {
    const raw = localStorage.getItem(REACTIONS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, UserReactionState>;
  } catch {
    return {};
  }
}

export function setUserReactionState(
  confessionId: string,
  state: UserReactionState
): void {
  try {
    const map = getUserReactionsMap();
    map[confessionId] = state;
    localStorage.setItem(REACTIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function hasReportedTarget(targetId: string): boolean {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return list.includes(targetId);
  } catch {
    return false;
  }
}

export function markTargetReported(targetId: string): void {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    if (!list.includes(targetId)) {
      list.push(targetId);
      localStorage.setItem(REPORTS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore
  }
}

export function getInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return 'light';
  } catch {
    return 'light';
  }
}

export function persistTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function formatRelativeTime(date: Date | null | undefined): string {
  if (!date) return 'just now';
  const diffMs = Date.now() - date.getTime();
  const sec = Math.max(0, Math.floor(diffMs / 1000));
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function buildConfessionShareUrl(confessionNumber: number): string {
  return `${window.location.origin}/?c=${confessionNumber}`;
}

export function buildStoryHandoffUrl(
  confessionNumber: number,
  options?: { theme?: string; sticker?: string }
): string {
  const params = new URLSearchParams({ story: String(confessionNumber) });
  if (options?.theme) params.set('theme', options.theme);
  if (options?.sticker) params.set('sticker', options.sticker);
  return `${window.location.origin}/?${params.toString()}`;
}

export function buildAndroidChromeIntentUrl(targetUrl: string): string {
  try {
    const parsed = new URL(targetUrl);
    const pathAndQuery = `${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`;
    const scheme = parsed.protocol.replace(':', '') || 'https';
    const fallback = encodeURIComponent(targetUrl);
    return `intent://${pathAndQuery}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
  } catch {
    return targetUrl;
  }
}

export interface BrowserEnv {
  isInApp: boolean;
  isAndroid: boolean;
  isIOS: boolean;
}

export function detectBrowserEnv(): BrowserEnv {
  if (typeof navigator === 'undefined') {
    return { isInApp: false, isAndroid: false, isIOS: false };
  }
  const ua = navigator.userAgent || '';
  const isInApp = /Instagram|FBAN|FBAV|FB_IAB|FB4A|FBIOS|Line\/|Twitter|Snapchat|MicroMessenger/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  return { isInApp, isAndroid, isIOS };
}

export async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for Instagram / Android / iOS in-app browsers
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

