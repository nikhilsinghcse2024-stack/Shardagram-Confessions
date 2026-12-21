import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Instagram, Link2 } from 'lucide-react';
import { Category, Confession, PastelKey, REACTION_META } from '../types';
import { buildConfessionShareUrl } from '../lib/device';
import {
  downloadBlob,
  renderElementToPngBlob,
  shareImageBlob,
} from '../lib/instagram';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { useToast } from './ui/Toast';

type StoryThemeId = 'paper' | 'peach' | 'lavender' | 'mint' | 'butter' | 'night';

interface StoryThemeSpec {
  id: StoryThemeId;
  label: string;
  swatchBg: string;
  canvasBg: string;
  dotColor: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentText: string;
  doodleA: string;
  doodleB: string;
  tapeBg: string;
  tapeBorder: string;
  divider: string;
  invertLogo: boolean;
  chipBg: string;
}

const LIGHT_PASTELS: Record<PastelKey, string> = {
  peach: '#FFD9C7',
  lavender: '#E3D9FF',
  mint: '#D3F0E4',
  butter: '#FFF1B8',
};

const DARK_PASTELS: Record<PastelKey, string> = {
  peach: '#3B2822',
  lavender: '#2C2540',
  mint: '#1D352E',
  butter: '#3A321B',
};

function getThemeSpec(theme: StoryThemeId, pastel: PastelKey): StoryThemeSpec {
  switch (theme) {
    case 'peach':
      return {
        id: 'peach',
        label: 'Peach',
        swatchBg: '#FFD9C7',
        canvasBg: '#FFD9C7',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: '12px 14px 0 rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(255,241,184,0.9)',
        tapeBorder: 'rgba(23,21,31,0.18)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
      };
    case 'lavender':
      return {
        id: 'lavender',
        label: 'Lavender',
        swatchBg: '#E3D9FF',
        canvasBg: '#E3D9FF',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: '12px 14px 0 rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFD9C7',
        doodleB: '#D3F0E4',
        tapeBg: 'rgba(255,217,199,0.9)',
        tapeBorder: 'rgba(23,21,31,0.18)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
      };
    case 'mint':
      return {
        id: 'mint',
        label: 'Mint',
        swatchBg: '#D3F0E4',
        canvasBg: '#D3F0E4',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: '12px 14px 0 rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#FFD9C7',
        tapeBg: 'rgba(227,217,255,0.9)',
        tapeBorder: 'rgba(23,21,31,0.18)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
      };
    case 'butter':
      return {
        id: 'butter',
        label: 'Butter',
        swatchBg: '#FFF1B8',
        canvasBg: '#FFF1B8',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: '12px 14px 0 rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#D3F0E4',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(211,240,228,0.92)',
        tapeBorder: 'rgba(23,21,31,0.18)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
      };
    case 'night':
      return {
        id: 'night',
        label: 'Night',
        swatchBg: '#17151F',
        canvasBg: '#121019',
        dotColor: 'rgba(245,242,236,0.07)',
        cardBg: DARK_PASTELS[pastel] || '#2C2540',
        cardBorder: 'rgba(245,242,236,0.82)',
        cardShadow: '12px 14px 0 rgba(0,0,0,0.45)',
        ink: '#F5F2EC',
        inkSoft: '#C9C3D6',
        accent: '#FF886A',
        accentText: '#17151F',
        doodleA: '#FF886A',
        doodleB: '#3A321B',
        tapeBg: 'rgba(255,136,106,0.88)',
        tapeBorder: 'rgba(245,242,236,0.28)',
        divider: 'rgba(245,242,236,0.18)',
        invertLogo: true,
        chipBg: '#1B1825',
      };
    case 'paper':
    default:
      return {
        id: 'paper',
        label: 'Paper',
        swatchBg: '#FBF8F3',
        canvasBg: '#FBF8F3',
        dotColor: 'rgba(23,21,31,0.075)',
        cardBg: LIGHT_PASTELS[pastel] || '#FFD9C7',
        cardBorder: '#17151F',
        cardShadow: '12px 14px 0 rgba(23,21,31,0.12)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(255,255,255,0.85)',
        tapeBorder: 'rgba(23,21,31,0.2)',
        divider: 'rgba(23,21,31,0.16)',
        invertLogo: false,
        chipBg: '#FFFFFF',
      };
  }
}

const THEME_OPTIONS: { id: StoryThemeId; label: string; swatch: string }[] = [
  { id: 'paper', label: 'Paper', swatch: '#FBF8F3' },
  { id: 'peach', label: 'Peach', swatch: '#FFD9C7' },
  { id: 'lavender', label: 'Lavender', swatch: '#E3D9FF' },
  { id: 'mint', label: 'Mint', swatch: '#D3F0E4' },
  { id: 'butter', label: 'Butter', swatch: '#FFF1B8' },
  { id: 'night', label: 'Night', swatch: '#17151F' },
];

const VIBE_STICKERS = [
  { id: 'tea', label: 'Spilled the tea ☕' },
  { id: 'classic', label: 'Campus classic 🎓' },
  { id: 'late', label: '2 AM thought 🌙' },
  { id: 'crush', label: 'Who is this? 👀' },
  { id: 'real', label: 'Real talk 💯' },
  { id: 'vibes', label: 'No names, just vibes 🤫' },
  { id: 'none', label: 'No sticker' },
] as const;

type VibeStickerId = (typeof VIBE_STICKERS)[number]['id'];

function defaultStickerForCategory(category: Category): VibeStickerId {
  switch (category) {
    case 'Crush':
      return 'crush';
    case 'Hostel':
      return 'late';
    case 'Canteen':
    case 'Campus life':
    case 'Exams':
      return 'classic';
    case 'Funny':
      return 'tea';
    case 'Regret':
    case 'Wholesome':
      return 'real';
    default:
      return 'vibes';
  }
}

interface FunStoryCardProps {
  confession: Confession;
  theme: StoryThemeId;
  stickerId: VibeStickerId;
}

const FunStoryCard: React.FC<FunStoryCardProps> = ({
  confession,
  theme,
  stickerId,
}) => {
  const palette = getThemeSpec(theme, confession.pastel);
  const sticker =
    stickerId === 'none'
      ? null
      : VIBE_STICKERS.find((s) => s.id === stickerId)?.label || null;

  const trimmedText = confession.text.trim();
  const textLen = trimmedText.length;
  const lineBreaks = trimmedText.split('\n').length - 1;
  const effectiveLen = textLen + lineBreaks * 42;
  const bodyFontSize =
    effectiveLen > 480
      ? 34
      : effectiveLen > 360
      ? 38
      : effectiveLen > 260
      ? 44
      : effectiveLen > 180
      ? 48
      : effectiveLen > 110
      ? 54
      : 60;
  const bodyLineHeight = effectiveLen > 360 ? 1.36 : 1.32;

  const topReactions = REACTION_META.map((r) => ({
    emoji: r.emoji,
    count: confession.reactions[r.key] || 0,
  }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const isDark = theme === 'night';

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: palette.canvasBg,
        backgroundImage: `radial-gradient(${palette.dotColor} 3px, transparent 3px)`,
        backgroundSize: '44px 44px',
        color: palette.ink,
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '215px 68px 205px',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Background playful doodles */}
      <svg
        width="104"
        height="104"
        viewBox="0 0 48 48"
        fill="none"
        style={{
          position: 'absolute',
          top: 138,
          right: 64,
          transform: 'rotate(12deg)',
        }}
      >
        <path
          d="M24 4C25.6 15.6 32.4 22.4 44 24C32.4 25.6 25.6 32.4 24 44C22.4 32.4 15.6 25.6 4 24C15.6 22.4 22.4 15.6 24 4Z"
          fill={palette.doodleA}
          stroke={palette.cardBorder}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        width="82"
        height="82"
        viewBox="0 0 40 40"
        fill="none"
        style={{ position: 'absolute', bottom: 340, left: 42 }}
      >
        <circle
          cx="20"
          cy="20"
          r="16"
          fill={palette.doodleB}
          stroke={palette.cardBorder}
          strokeWidth="2.4"
        />
        <circle cx="14" cy="14" r="2.2" fill={palette.ink} opacity="0.2" />
      </svg>

      <svg
        width="64"
        height="64"
        viewBox="0 0 48 48"
        fill="none"
        style={{
          position: 'absolute',
          top: 470,
          left: 36,
          transform: 'rotate(-16deg)',
        }}
      >
        <path
          d="M24 4C25.6 15.6 32.4 22.4 44 24C32.4 25.6 25.6 32.4 24 44C22.4 32.4 15.6 25.6 4 24C15.6 22.4 22.4 15.6 24 4Z"
          fill={palette.accent}
          stroke={palette.cardBorder}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        width="54"
        height="54"
        viewBox="0 0 40 40"
        fill="none"
        style={{ position: 'absolute', bottom: 450, right: 48 }}
      >
        <circle
          cx="20"
          cy="20"
          r="15"
          fill={palette.accent}
          stroke={palette.cardBorder}
          strokeWidth="2.4"
        />
      </svg>

      {/* Brand Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          zIndex: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          <img
            src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
            alt="Shardagram Agra logo"
            style={{
              width: 268,
              height: 268,
              objectFit: 'contain',
              flexShrink: 0,
              margin: '-34px -22px -34px -28px',
              filter: palette.invertLogo ? 'invert(1) hue-rotate(180deg)' : 'none',
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
                fontWeight: 800,
                fontSize: 56,
                letterSpacing: '-1.8px',
                lineHeight: 1.04,
                color: palette.ink,
                whiteSpace: 'nowrap',
              }}
            >
              Shardagram Agra
            </div>
            <div
              style={{
                fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
                fontWeight: 700,
                fontSize: 34,
                color: palette.inkSoft,
                marginTop: 4,
                whiteSpace: 'nowrap',
              }}
            >
              Confession Wall
            </div>
            <svg
              width="340"
              height="18"
              viewBox="0 0 260 18"
              fill="none"
              style={{ marginTop: 8, display: 'block' }}
            >
              <path
                d="M4 11C22 3 40 16 62 9C84 2 104 15 128 8C152 1 174 15 198 8C222 1 240 13 256 7"
                stroke={palette.accent}
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Number badge */}
        <div
          style={{
            backgroundColor: palette.accent,
            color: palette.accentText,
            border: `3.5px solid ${palette.cardBorder}`,
            borderRadius: 999,
            padding: '14px 30px',
            fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
            fontWeight: 800,
            fontSize: 36,
            transform: 'rotate(4deg)',
            boxShadow: isDark
              ? '0 6px 0 rgba(0,0,0,0.45)'
              : '0 6px 0 rgba(23,21,31,0.16)',
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          #{confession.number}
        </div>
      </div>

      {/* Main Fun Tilted Confession Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {/* Masking tape piece at top of card */}
        <div
          style={{
            width: 224,
            height: 46,
            backgroundColor: palette.tapeBg,
            border: `2.5px dashed ${palette.tapeBorder}`,
            borderRadius: 8,
            transform: 'rotate(-2.2deg)',
            marginBottom: -23,
            zIndex: 4,
            boxShadow: '0 4px 10px rgba(0,0,0,0.06)',
          }}
        />

        <div
          style={{
            width: '100%',
            backgroundColor: palette.cardBg,
            border: `4px solid ${palette.cardBorder}`,
            borderRadius: 48,
            padding: sticker
              ? effectiveLen > 360
                ? '60px 60px 68px'
                : '70px 64px 76px'
              : effectiveLen > 360
              ? '58px 60px 54px'
              : '68px 64px 60px',
            boxShadow: palette.cardShadow,
            transform: 'rotate(-1.1deg)',
            position: 'relative',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: effectiveLen > 360 ? 22 : 28,
          }}
        >
          {/* Header row inside card */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: palette.inkSoft,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                whiteSpace: 'nowrap',
              }}
            >
              <span>{confession.category}</span>
              <span style={{ opacity: 0.45 }}>·</span>
              <span>Sharda University Agra</span>
            </div>
            {confession.mood && (
              <div
                style={{
                  fontSize: 48,
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                {confession.mood}
              </div>
            )}
          </div>

          {confession.replyTo && (
            <div
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: palette.inkSoft,
                marginTop: -12,
              }}
            >
              Replying to confession #{confession.replyTo}
            </div>
          )}

          {/* Chunky quote mark */}
          <div
            style={{
              fontFamily: "'Bricolage Grotesque', Georgia, serif",
              fontWeight: 800,
              fontSize: 108,
              lineHeight: 0.72,
              color: palette.accent,
              marginBottom: -22,
              marginLeft: -4,
              userSelect: 'none',
            }}
          >
            &ldquo;
          </div>

          {/* Confession body text */}
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: bodyFontSize,
              lineHeight: bodyLineHeight,
              fontWeight: 500,
              color: palette.ink,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              letterSpacing: '-0.01em',
            }}
          >
            {trimmedText}
          </div>

          {/* Reactions mini strip */}
          <div
            style={{
              borderTop: `3px solid ${palette.divider}`,
              paddingTop: 22,
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              columnGap: 14,
              rowGap: 8,
              fontSize: 28,
              fontWeight: 700,
              color: palette.ink,
            }}
          >
            <span>🙋 {confession.relateCount} related</span>
            {topReactions.map((r) => (
              <span
                key={r.emoji}
                style={{
                  fontSize: 26,
                  color: palette.inkSoft,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  whiteSpace: 'nowrap',
                }}
              >
                <span>·</span>
                <span>
                  {r.emoji} {r.count}
                </span>
              </span>
            ))}
          </div>

          {/* Fun tilted vibe sticker on bottom-right corner */}
          {sticker && (
            <div
              style={{
                position: 'absolute',
                bottom: -30,
                right: 44,
                backgroundColor: palette.chipBg,
                color: palette.ink,
                border: `3.5px solid ${palette.cardBorder}`,
                borderRadius: 999,
                padding: '12px 28px',
                fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
                fontWeight: 800,
                fontSize: 26,
                transform: 'rotate(3deg)',
                boxShadow: isDark
                  ? '0 7px 0 rgba(0,0,0,0.45)'
                  : '0 7px 0 rgba(23,21,31,0.14)',
                whiteSpace: 'nowrap',
              }}
            >
              {sticker}
            </div>
          )}
        </div>

        {/* Playful Story Engagement Prompt */}
        <div
          style={{
            marginTop: sticker ? 64 : 44,
            textAlign: 'center',
            fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
            fontWeight: 700,
            fontSize: 32,
            lineHeight: 1.25,
            color: palette.ink,
            opacity: 0.92,
            padding: '0 16px',
          }}
        >
          Seen this on campus too? Drop yours anonymously
        </div>
      </div>

      {/* Footer Handle Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `3.5px solid ${palette.cardBorder}`,
          paddingTop: 28,
          zIndex: 2,
          gap: 18,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
              fontWeight: 800,
              fontSize: 36,
              color: palette.ink,
              letterSpacing: '-0.8px',
              whiteSpace: 'nowrap',
            }}
          >
            @shardagram.agra
          </div>
          <div
            style={{
              fontSize: 24,
              color: palette.inkSoft,
              marginTop: 5,
              whiteSpace: 'nowrap',
            }}
          >
            No names · No logins · By Sharda Agra Students
          </div>
        </div>

        <div
          style={{
            backgroundColor: palette.accent,
            color: palette.accentText,
            border: `3.5px solid ${palette.cardBorder}`,
            borderRadius: 999,
            padding: '14px 28px',
            fontFamily: "'Bricolage Grotesque', 'DM Sans', sans-serif",
            fontWeight: 800,
            fontSize: 26,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          Send yours
        </div>
      </div>
    </div>
  );
};

interface StoryShareModalProps {
  confession: Confession | null;
  onClose: () => void;
  appTheme: 'light' | 'dark';
}

export const StoryShareModal: React.FC<StoryShareModalProps> = ({
  confession,
  onClose,
  appTheme,
}) => {
  const { showToast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState<StoryThemeId>('paper');
  const [stickerId, setStickerId] = useState<VibeStickerId>('vibes');
  const [busy, setBusy] = useState<'share' | 'download' | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(252);

  // Pick a playful theme & sticker matching the confession whenever opened
  useEffect(() => {
    if (!confession) return;
    setSelectedTheme(appTheme === 'dark' ? 'night' : 'paper');
    setStickerId(defaultStickerForCategory(confession.category));
    setCopiedLink(false);
  }, [confession?.id, appTheme]);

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
        ? getThemeSpec(selectedTheme, confession.pastel)
        : getThemeSpec('paper', 'peach'),
    [selectedTheme, confession]
  );

  if (!confession) return null;

  const previewHeight = Math.round((previewWidth * 1920) / 1080);
  const filename = `shardagram-story-${confession.number}.png`;

  const handleShareToStory = async () => {
    if (!exportRef.current) return;
    setBusy('share');
    try {
      const blob = await renderElementToPngBlob(
        exportRef.current,
        1080,
        1920,
        activePalette.canvasBg
      );
      const outcome = await shareImageBlob(
        blob,
        filename,
        `Shardagram Confession #${confession.number}`,
        `Confession #${confession.number} from @shardagram.agra`
      );
      if (outcome === 'shared') {
        showToast('Shared! Pick Instagram → Story to post it.', 'success');
      } else if (outcome === 'downloaded') {
        showToast(
          'Story card saved! Open Instagram → Your Story and pick the image.',
          'success'
        );
      }
    } catch {
      showToast('Could not create story card. Please try again.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleDownload = async () => {
    if (!exportRef.current) return;
    setBusy('download');
    try {
      const blob = await renderElementToPngBlob(
        exportRef.current,
        1080,
        1920,
        activePalette.canvasBg
      );
      downloadBlob(blob, filename);
      showToast(`Story card #${confession.number} saved!`, 'success');
    } catch {
      showToast('Could not save story image. Please try again.', 'error');
    } finally {
      setBusy(null);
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
      showToast('Could not copy link right now.', 'error');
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
        {/* Live 9:16 Preview */}
        <div
          ref={previewWrapRef}
          className="md:col-span-6 flex flex-col items-center w-full min-w-0"
        >
          <div
            className="rounded-[22px] border-[1.5px] border-[var(--hairline)] overflow-hidden shadow-[var(--shadow-pop)]"
            style={{
              width: previewWidth,
              height: previewHeight,
              backgroundColor: activePalette.canvasBg,
            }}
          >
            <div
              style={{
                width: 1080,
                height: 1920,
                transform: `scale(${previewWidth / 1080})`,
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            >
              <FunStoryCard
                confession={confession}
                theme={selectedTheme}
                stickerId={stickerId}
              />
            </div>
          </div>
          <p className="mt-2.5 text-xs text-[var(--ink-mute)] text-center">
            Ready for Instagram Story (9:16)
          </p>
        </div>

        {/* Customization & Actions */}
        <div className="md:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <span className="block text-sm font-bold text-[var(--ink)]">
              Card vibe
            </span>
            <div className="flex flex-wrap gap-2">
              {THEME_OPTIONS.map((t) => {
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
              disabled={busy !== null}
              onClick={handleShareToStory}
            >
              <Instagram className="w-4 h-4" />
              {busy === 'share' ? 'Creating story card...' : 'Share to Instagram Story'}
            </Button>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                size="md"
                fullWidth
                disabled={busy !== null}
                onClick={handleDownload}
              >
                <Download className="w-4 h-4" />
                {busy === 'download' ? 'Saving...' : 'Save image'}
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
              Tip: On Instagram Story, tap the sticker icon and paste the copied link so friends can tap right back to confession #{confession.number}.
            </p>
          </div>
        </div>
      </div>

      {/* Off-screen full-resolution 1080x1920 node for crisp PNG capture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: -10000,
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <div ref={exportRef}>
          <FunStoryCard
            confession={confession}
            theme={selectedTheme}
            stickerId={stickerId}
          />
        </div>
      </div>
    </Modal>
  );
};
