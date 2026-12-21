import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Download,
  ExternalLink,
  Instagram,
  Link2,
  Loader2,
  Maximize2,
  RefreshCw,
  X,
} from 'lucide-react';
import { Confession } from '../types';
import {
  buildAndroidChromeIntentUrl,
  buildConfessionShareUrl,
  buildStoryHandoffUrl,
  copyTextSafe,
  detectBrowserEnv,
} from '../lib/device';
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
  const [copiedBrowserLink, setCopiedBrowserLink] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [showBrowserDownloadPrompt, setShowBrowserDownloadPrompt] = useState(false);
  const fullscreenOpenedAtRef = useRef(0);

  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(236);

  const env = useMemo(() => detectBrowserEnv(), []);

  const openFullscreen = () => {
    fullscreenOpenedAtRef.current = Date.now();
    setFullscreenOpen(true);
  };

  const closeFullscreenOnBackdrop = () => {
    // Prevent slow Android WebView tap events from closing the overlay immediately on open.
    if (Date.now() - fullscreenOpenedAtRef.current < 350) return;
    setFullscreenOpen(false);
  };

  useEffect(() => {
    if (!confession) return;
    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const queryTheme = params?.get('theme');
    const querySticker = params?.get('sticker');
    const validTheme = STORY_THEME_OPTIONS.some((t) => t.id === queryTheme)
      ? (queryTheme as StoryThemeId)
      : appTheme === 'dark'
      ? 'night'
      : 'paper';
    const validSticker = VIBE_STICKERS.some((s) => s.id === querySticker)
      ? (querySticker as VibeStickerId)
      : defaultStickerForCategory(confession.category);

    setSelectedTheme(validTheme);
    setStickerId(validSticker);
    setCopiedLink(false);
    setCopiedBrowserLink(false);
    setFullscreenOpen(false);
    setShowBrowserDownloadPrompt(false);
    setRenderError(false);
  }, [confession?.id, appTheme]);

  useEffect(() => {
    if (!confession) return;
    const el = previewWrapRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.max(196, Math.min(264, Math.floor(el.clientWidth)));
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

  // Pre-render real 1080x1920 PNG on Canvas 2D so preview = download = Instagram Story.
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
  const handoffUrl = buildStoryHandoffUrl(confession.number, {
    theme: selectedTheme,
    sticker: stickerId,
  });
  const androidChromeUrl = buildAndroidChromeIntentUrl(handoffUrl);

  const ensureReadyBlob = async (): Promise<Blob> => {
    if (rendered?.blob && !rendering) return rendered.blob;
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

  const handleCopyBrowserLink = async () => {
    const ok = await copyTextSafe(handoffUrl);
    if (ok) {
      setCopiedBrowserLink(true);
      showToast('Link copied! Open Safari and paste to download the card.', 'success');
      setTimeout(() => setCopiedBrowserLink(false), 3000);
    } else {
      showToast('Tap ··· at the top-right and choose Open in Browser.', 'info');
    }
  };

  const handleShareToStory = async () => {
    setBusyAction('share');
    try {
      // Attempt real native file share first (including inside in-app browsers that support it).
      if (rendered?.blob && shareSupported && !rendering) {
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

      if (env.isInApp) {
        // Browser sandbox lacks file sharing — open the full-screen Story card with Chrome handoff.
        openFullscreen();
        return;
      }

      downloadBlob(blob, filename);
      showToast(
        'Story image saved! Open Instagram → Your Story and pick it from your gallery.',
        'success'
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (env.isInApp) {
        openFullscreen();
        return;
      }
      try {
        const blob = await ensureReadyBlob();
        downloadBlob(blob, filename);
        showToast(
          'Story image saved! Open Instagram → Your Story to upload it.',
          'success'
        );
      } catch {
        openFullscreen();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownload = async () => {
    if (env.isInApp) {
      // Inside Instagram's in-app browser, prompt clearly to open in Chrome/Safari to download.
      setShowBrowserDownloadPrompt(true);
      return;
    }

    setBusyAction('download');
    try {
      const blob = await ensureReadyBlob();
      downloadBlob(blob, filename);
      showToast(`Story card #${confession.number} saved!`, 'success');
    } catch {
      showToast('Could not save story image. Please try again.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyLink = async () => {
    const url = buildConfessionShareUrl(confession.number);
    const ok = await copyTextSafe(url);
    if (ok) {
      setCopiedLink(true);
      showToast('Link copied! Paste it in an Instagram Link sticker.', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      showToast('Could not copy link right now.', 'error');
    }
  };

  const fullscreenOverlay =
    fullscreenOpen && rendered ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Full-screen Story card #${confession.number}`}
        onClick={closeFullscreenOnBackdrop}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          zIndex: 99999,
          backgroundColor: 'rgba(0, 0, 0, 0.96)',
        }}
        className="flex flex-col items-center justify-center px-4 py-6 gap-3"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFullscreenOpen(false);
          }}
          aria-label="Close full-screen preview"
          style={{ top: 'max(14px, env(safe-area-inset-top, 0px))' }}
          className="fixed right-4 min-h-[44px] min-w-[44px] px-3 rounded-full bg-white/18 text-white flex items-center justify-center gap-1.5 text-sm font-semibold cursor-pointer border border-white/25"
        >
          <X className="w-4 h-4" />
          <span>Done</span>
        </button>

        <img
          src={rendered.dataUrl}
          alt={`Shardagram Confession #${confession.number} Instagram Story card`}
          onClick={(e) => e.stopPropagation()}
          style={{ maxHeight: '72vh', maxWidth: '100%' }}
          className="max-h-[72dvh] w-auto rounded-[16px] object-contain shadow-2xl select-auto"
        />

        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-col items-center gap-2.5 text-center px-3 max-w-sm"
        >
          <p className="text-xs sm:text-sm font-medium text-white leading-snug">
            Press &amp; hold the image (or screenshot) to add it to your Story, or open in {env.isAndroid ? 'Chrome' : 'Safari'} for direct sharing.
          </p>
          {env.isInApp &&
            (env.isAndroid ? (
              <a
                href={androidChromeUrl}
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[42px] rounded-full bg-[var(--accent)] text-[#17151F] text-xs sm:text-sm font-bold border-[1.5px] border-white/20"
              >
                <Instagram className="w-4 h-4" />
                Open in Chrome to share to Story
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCopyBrowserLink}
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[42px] rounded-full bg-white text-[#17151F] text-xs sm:text-sm font-bold cursor-pointer"
              >
                {copiedBrowserLink ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
                {copiedBrowserLink ? 'Link copied for Safari' : 'Copy link for Safari'}
              </button>
            ))}
        </div>
      </div>
    ) : null;

  const browserDownloadModal = showBrowserDownloadPrompt ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Open in browser to download"
      onClick={() => setShowBrowserDownloadPrompt(false)}
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 99998,
        backgroundColor: 'rgba(23, 21, 31, 0.72)',
      }}
      className="flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[22px] bg-[var(--card)] border-[1.5px] border-[var(--hairline)] p-5 space-y-4 shadow-[var(--shadow-pop)] animate-rise"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
              {env.isAndroid ? 'Open in Chrome to download' : 'Open in Safari to download'}
            </h3>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              {env.isAndroid
                ? "Instagram's built-in browser blocks direct file downloads. Open this exact card in Chrome to save the PNG image in one tap."
                : "Instagram's built-in browser blocks direct file downloads. Tap ··· (top-right) → Open in Safari, or copy the link below."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBrowserDownloadPrompt(false)}
            aria-label="Close download dialog"
            className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center border-[1.5px] border-[var(--hairline)] text-[var(--ink-soft)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {env.isAndroid ? (
            <a
              href={androidChromeUrl}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[46px] px-5 rounded-full bg-[var(--accent)] text-[#17151F] border-[1.5px] border-[var(--ink)] text-sm font-bold shadow-[0_2px_0_var(--ink)]"
            >
              <ExternalLink className="w-4 h-4" />
              Open in Chrome to download
            </a>
          ) : (
            <Button size="md" fullWidth onClick={handleCopyBrowserLink}>
              {copiedBrowserLink ? (
                <Check className="w-4 h-4" />
              ) : (
                <ExternalLink className="w-4 h-4" />
              )}
              {copiedBrowserLink ? 'Link copied for Safari' : 'Copy link for Safari'}
            </Button>
          )}
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => {
              setShowBrowserDownloadPrompt(false);
              openFullscreen();
            }}
          >
            <Maximize2 className="w-4 h-4" />
            View card here instead
          </Button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <Modal
        open={Boolean(confession)}
        onClose={onClose}
        title={`Share #${confession.number} to Story`}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Real 1080x1920 PNG Preview */}
          <div
            ref={previewWrapRef}
            className="md:col-span-6 flex flex-col items-center w-full min-w-0"
          >
            <div
              className="relative rounded-[20px] border-[1.5px] border-[var(--hairline)] overflow-hidden shadow-[var(--shadow-pop)] flex items-center justify-center"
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
                  onClick={() => {
                    if (!rendering) openFullscreen();
                  }}
                  className={[
                    'w-full h-full object-contain select-auto cursor-pointer transition-opacity duration-150',
                    rendering ? 'opacity-65' : 'opacity-100',
                  ].join(' ')}
                />
              )}

              {rendered && !rendering && (
                <button
                  type="button"
                  onClick={openFullscreen}
                  aria-label="Open full-screen card preview"
                  className="absolute bottom-2.5 right-2.5 min-h-[34px] px-2.5 rounded-full bg-[var(--card)]/92 border border-[var(--hairline)] text-[var(--ink)] flex items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer shadow-sm"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Full</span>
                </button>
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

            <p className="mt-2 text-xs text-[var(--ink-mute)] text-center">
              Ready for Instagram Story (1080×1920 PNG)
            </p>
          </div>

          {/* Customization & Actions */}
          <div className="md:col-span-6 space-y-4 sm:space-y-5">
            <div className="space-y-2">
              <span className="block text-sm font-bold text-[var(--ink)]">
                Card vibe
              </span>
              <div className="grid grid-cols-3 gap-2">
                {STORY_THEME_OPTIONS.map((t) => {
                  const active = selectedTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTheme(t.id)}
                      className={[
                        'inline-flex items-center justify-center gap-1.5 px-2.5 min-h-[38px] rounded-full text-xs sm:text-[13px] font-medium border-[1.5px] cursor-pointer transition-colors whitespace-nowrap',
                        active
                          ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                          : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink)]',
                      ].join(' ')}
                    >
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full border border-black/25 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-bold text-[var(--ink)]">
                Sticker badge
              </span>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {VIBE_STICKERS.map((s) => {
                  const active = stickerId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStickerId(s.id)}
                      className={[
                        'inline-flex items-center px-2.5 sm:px-3 min-h-[36px] rounded-full text-xs font-medium border-[1.5px] cursor-pointer transition-colors whitespace-nowrap',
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

            <div className="space-y-2.5 pt-3 border-t-[1.5px] border-[var(--hairline)]">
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
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  className="px-3 sm:px-5 text-[13px] sm:text-sm gap-1.5"
                  disabled={busyAction !== null || rendering || renderError}
                  onClick={handleDownload}
                >
                  {busyAction === 'download' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {busyAction === 'download' ? 'Saving...' : 'Save image'}
                  </span>
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  className="px-3 sm:px-5 text-[13px] sm:text-sm gap-1.5"
                  onClick={handleCopyLink}
                >
                  {copiedLink ? (
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Link2 className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {copiedLink ? 'Link copied' : 'Copy link'}
                  </span>
                </Button>
              </div>
              <p className="text-xs text-[var(--ink-soft)] leading-relaxed pt-0.5">
                {shareSupported && !env.isInApp
                  ? `Tap "Share to Instagram Story" and choose Instagram → Stories. Paste the copied link into a Link sticker so friends can jump straight to #${confession.number}.`
                  : `Tap "Share to Instagram Story" to share directly, or tap "Save image" to download the PNG card in ${env.isIOS ? 'Safari' : 'Chrome'}.`}
              </p>

              {env.isInApp && (
                <div className="pt-0.5 flex items-center justify-start">
                  {env.isAndroid ? (
                    <a
                      href={androidChromeUrl}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-mute)] underline underline-offset-4 hover:text-[var(--ink)] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open this card in Chrome
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCopyBrowserLink}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-mute)] underline underline-offset-4 hover:text-[var(--ink)] transition-colors cursor-pointer"
                    >
                      {copiedBrowserLink ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <ExternalLink className="w-3 h-3" />
                      )}
                      {copiedBrowserLink
                        ? 'Link copied for Safari'
                        : 'Copy link to open in Safari'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      {browserDownloadModal && typeof document !== 'undefined'
        ? createPortal(browserDownloadModal, document.body)
        : browserDownloadModal}

      {fullscreenOverlay && typeof document !== 'undefined'
        ? createPortal(fullscreenOverlay, document.body)
        : fullscreenOverlay}
    </>
  );
};
