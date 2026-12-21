import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Instagram, Link2, Loader2, RefreshCw } from 'lucide-react';
import { Confession } from '../types';
import { buildConfessionShareUrl } from '../lib/device';
import { downloadBlob } from '../lib/instagram';
import {
  defaultStickerForCategory,
  getStoryThemeSpec,
  renderStoryCardToPngBlob,
  STORY_THEME_OPTIONS,
  StoryThemeId,
  VIBE_STICKERS,
  VibeStickerId,
} from '../lib/storyCanvas';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { useToast } from './ui/Toast';

interface StoryShareModalProps {
  confession: Confession | null;
  onClose: () => void;
  appTheme: 'light' | 'dark';
}

interface RenderedCard {
  blob: Blob;
  dataUrl: string;
  key: string;
}

function detectInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Instagram|FBAN|FBAV|FB_IAB|Line\/|Twitter/i.test(navigator.userAgent || '');
}

function canNativeShareFile(filename: string): boolean {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function' ||
    typeof File === 'undefined'
  ) {
    return false;
  }
  try {
    const probe = new File([new Uint8Array([137, 80, 78, 71])], filename, {
      type: 'image/png',
    });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export const StoryShareModal: React.FC<StoryShareModalProps> = ({
  confession,
  onClose,
  appTheme,
}) => {
  const { showToast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState<StoryThemeId>('paper');
  const [stickerId, setStickerId] = useState<VibeStickerId>('vibes');
  const [rendered, setRendered] = useState<RenderedCard | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState(false);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [busyAction, setBusyAction] = useState<'share' | 'download' | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showLongPressHint, setShowLongPressHint] = useState(false);

  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(252);

  const isInAppBrowser = useMemo(() => detectInAppBrowser(), []);

  // Reset theme & sticker when opening a different confession
  useEffect(() => {
    if (!confession) return;
    setSelectedTheme(appTheme === 'dark' ? 'night' : 'paper');
    setStickerId(defaultStickerForCategory(confession.category));
    setCopiedLink(false);
    setShowLongPressHint(isInAppBrowser);
    setRenderError(false);
  }, [confession?.id, appTheme, isInAppBrowser]);

  // Scale preview smoothly for 360px phones up to desktop
  useEffect(() => {
    if (!confession) return;
    const el = previewWrapRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.max(200, Math.min(280, Math.floor(el.clientWidth)));
      setPreviewWidth(next);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [confession]);

  const activePalette = useMemo(
    () =>
      confession
        ? getStoryThemeSpec(selectedTheme, confession.pastel)
        : getStoryThemeSpec('paper', 'peach'),
    [selectedTheme, confession]
  );

  // Pre-render the exact 1080x1920 PNG on Canvas 2D so:
  // 1. Preview matches the downloaded/shared file 1:1
  // 2. Share button fires navigator.share({ files }) synchronously inside the tap gesture
  // 3. Long-press on mobile/Instagram in-app browser saves directly to Photos
  useEffect(() => {
    if (!confession) return;
    const currentKey = `${confession.id}|${confession.updatedAt?.getTime() || 0}|${confession.relateCount}|${selectedTheme}|${stickerId}|${renderAttempt}`;
    let cancelled = false;
    setRendering(true);
    setRenderError(false);

    renderStoryCardToPngBlob({
      confession,
      theme: selectedTheme,
      stickerId,
    })
      .then(({ blob, dataUrl }) => {
        if (cancelled) return;
        setRendered({ blob, dataUrl, key: currentKey });
        setRendering(false);
      })
      .catch(() => {
        if (cancelled) return;
        setRenderError(true);
        setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [confession, selectedTheme, stickerId, renderAttempt]);

  if (!confession) return null;

  const previewHeight = Math.round((previewWidth * 1920) / 1080);
  const filename = `shardagram-story-${confession.number}.png`;
  const shareSupported = canNativeShareFile(filename);

  const ensureReadyBlob = async (): Promise<Blob> => {
    if (rendered?.blob) return rendered.blob;
    const fresh = await renderStoryCardToPngBlob({
      confession,
      theme: selectedTheme,
      stickerId,
    });
    setRendered({
      blob: fresh.blob,
      dataUrl: fresh.dataUrl,
      key: `${confession.id}|fresh|${Date.now()}`,
    });
    return fresh.blob;
  };

  const handleShareToStory = async () => {
    setBusyAction('share');
    try {
      // Keep the native share call synchronous whenever the PNG blob is already cached
      if (rendered?.blob && shareSupported) {
        const file = new File([rendered.blob], filename, { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: `Shardagram Confession #${confession.number}`,
          text: `Confession #${confession.number} from @shardagram.agra`,
        });
        showToast('Shared! Pick Instagram → Story to post it.', 'success');
        return;
      }

      const blob = await ensureReadyBlob();
      if (canNativeShareFile(filename)) {
        const file = new File([blob], filename, { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: `Shardagram Confession #${confession.number}`,
          text: `Confession #${confession.number} from @shardagram.agra`,
        });
        showToast('Shared! Pick Instagram → Story to post it.', 'success');
        return;
      }

      // Desktop / non-file-share fallback: save image directly
      downloadBlob(blob, filename);
      setShowLongPressHint(true);
      showToast(
        isInAppBrowser
          ? 'Press and hold the card image above to save, then share to your Story!'
          : 'Story image saved! Open Instagram → Your Story and pick the image.',
        'success'
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      // If navigator.share failed (e.g. WebView restriction), fall back to direct download
      try {
        const blob = await ensureReadyBlob();
        downloadBlob(blob, filename);
        setShowLongPressHint(true);
        showToast(
          isInAppBrowser
            ? 'Press and hold the card image above to save to Photos!'
            : 'Story image saved! Open Instagram → Your Story to upload it.',
          'success'
        );
      } catch {
        showToast('Could not share story card. Try pressing and holding the image to save.', 'error');
        setShowLongPressHint(true);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownload = async () => {
    setBusyAction('download');
    try {
      const blob = await ensureReadyBlob();
      downloadBlob(blob, filename);
      if (isInAppBrowser) {
        setShowLongPressHint(true);
        showToast(
          'If download does not start, press and hold the card image to save it.',
          'info'
        );
      } else {
        showToast(`Story card #${confession.number} saved!`, 'success');
      }
    } catch {
      showToast('Could not save story image. Please try again.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyLink = async () => {
    const url = buildConfessionShareUrl(confession.number);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      showToast('Link copied! Paste it in an Instagram Link sticker.', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback for older WebViews
      try {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        setCopiedLink(true);
        showToast('Link copied! Paste it in an Instagram Link sticker.', 'success');
        setTimeout(() => setCopiedLink(false), 2000);
      } catch {
        showToast('Could not copy link right now.', 'error');
      }
    }
  };

  return (
    <Modal
      open={Boolean(confession)}
      onClose={onClose}
      title={`Share #${confession.number} to Story`}
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Real 1080x1920 PNG Preview (supports long-press save on iOS / Instagram browser) */}
        <div
          ref={previewWrapRef}
          className="md:col-span-6 flex flex-col items-center w-full min-w-0"
        >
          <div
            className="relative rounded-[22px] border-[1.5px] border-[var(--hairline)] overflow-hidden shadow-[var(--shadow-pop)] flex items-center justify-center"
            style={{
              width: previewWidth,
              height: previewHeight,
              backgroundColor: activePalette.canvasBg,
            }}
          >
            {rendered && (
              <img
                src={rendered.dataUrl}
                alt={`Shardagram Confession #${confession.number} Instagram Story card`}
                draggable={true}
                className={[
                  'w-full h-full object-contain select-auto transition-opacity duration-150',
                  rendering ? 'opacity-65' : 'opacity-100',
                ].join(' ')}
              />
            )}

            {rendering && !rendered && (
              <div className="flex flex-col items-center gap-2 text-xs font-medium px-4 text-center text-[var(--ink)]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Preparing story card...</span>
              </div>
            )}

            {rendering && rendered && (
              <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[var(--card)]/90 border border-[var(--hairline)] flex items-center justify-center text-[var(--ink)]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              </div>
            )}

            {renderError && (
              <div className="p-5 text-center space-y-3">
                <p className="text-xs font-medium text-[var(--ink)]">
                  Could not render the card image right now.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRenderAttempt((n) => n + 1)}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Try again
                </Button>
              </div>
            )}
          </div>

          <p className="mt-2.5 text-xs text-[var(--ink-mute)] text-center">
            {showLongPressHint
              ? 'Press and hold the card above to save directly to Photos'
              : 'Ready for Instagram Story (1080×1920 PNG)'}
          </p>
        </div>

        {/* Customization & Actions */}
        <div className="md:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <span className="block text-sm font-bold text-[var(--ink)]">
              Card vibe
            </span>
            <div className="flex flex-wrap gap-2">
              {STORY_THEME_OPTIONS.map((t) => {
                const active = selectedTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTheme(t.id)}
                    className={[
                      'inline-flex items-center gap-2 px-3 min-h-[40px] rounded-full text-xs sm:text-sm font-medium border-[1.5px] cursor-pointer transition-colors whitespace-nowrap',
                      active
                        ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                        : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink)]',
                    ].join(' ')}
                  >
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-sm font-bold text-[var(--ink)]">
              Sticker badge
            </span>
            <div className="flex flex-wrap gap-2">
              {VIBE_STICKERS.map((s) => {
                const active = stickerId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStickerId(s.id)}
                    className={[
                      'inline-flex items-center px-3 min-h-[40px] rounded-full text-xs font-medium border-[1.5px] cursor-pointer transition-colors whitespace-nowrap',
                      active
                        ? 'bg-[var(--accent)] text-[#17151F] border-[var(--ink)]'
                        : 'bg-[var(--paper)] text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)] hover:text-[var(--ink)]',
                    ].join(' ')}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t-[1.5px] border-[var(--hairline)]">
            <Button
              size="lg"
              fullWidth
              disabled={busyAction !== null || rendering || renderError}
              onClick={handleShareToStory}
            >
              {busyAction === 'share' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Instagram className="w-4 h-4" />
              )}
              {busyAction === 'share'
                ? 'Opening share sheet...'
                : 'Share to Instagram Story'}
            </Button>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                size="md"
                fullWidth
                disabled={busyAction !== null || rendering || renderError}
                onClick={handleDownload}
              >
                {busyAction === 'download' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {busyAction === 'download' ? 'Saving...' : 'Save image'}
              </Button>
              <Button
                variant="outline"
                size="md"
                fullWidth
                onClick={handleCopyLink}
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Link2 className="w-4 h-4" />
                )}
                {copiedLink ? 'Link copied' : 'Copy link'}
              </Button>
            </div>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed pt-1">
              {shareSupported
                ? `Tap "Share to Instagram Story" and choose Instagram → Stories. Paste the copied link into a Link sticker so friends can jump straight to #${confession.number}.`
                : `Save the PNG image (or press and hold it), then open Instagram → Your Story and pick it from your gallery. Paste the copied link into a Link sticker for #${confession.number}.`}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
