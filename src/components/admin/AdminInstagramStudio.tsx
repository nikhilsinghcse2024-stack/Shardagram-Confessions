import React, { useEffect, useRef, useState } from 'react';
import { Copy, Download, Layers } from 'lucide-react';
import { Confession, PastelKey } from '../../types';
import {
  buildCarouselCaption,
  buildInstagramCaption,
  downloadCarouselZip,
  downloadElementAsPng,
} from '../../lib/instagram';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

interface AdminInstagramStudioProps {
  published: Confession[];
  initialSelectedId?: string | null;
}

const PASTEL_HEX: Record<PastelKey, string> = {
  peach: '#FFD9C7',
  lavender: '#E3D9FF',
  mint: '#D3F0E4',
  butter: '#FFF1B8',
};

interface BrandSlideProps {
  confession: Confession;
  format: 'post' | 'story';
  slideLabel?: string;
}

const BrandSlide: React.FC<BrandSlideProps> = ({ confession, format, slideLabel }) => {
  const isStory = format === 'story';
  const width = 1080;
  const height = isStory ? 1920 : 1350;
  const cardBg = PASTEL_HEX[confession.pastel] || '#FFD9C7';

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: '#FBF8F3',
        color: '#17151F',
        fontFamily: "'DM Sans', sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isStory ? '140px 84px' : '90px 84px',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Decorative doodles */}
      <svg
        width="96"
        height="96"
        viewBox="0 0 48 48"
        fill="none"
        style={{ position: 'absolute', top: isStory ? 110 : 54, right: 72 }}
      >
        <path
          d="M24 4C25.6 15.6 32.4 22.4 44 24C32.4 25.6 25.6 32.4 24 44C22.4 32.4 15.6 25.6 4 24C15.6 22.4 22.4 15.6 24 4Z"
          fill="#FFD9C7"
          stroke="#17151F"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        width="74"
        height="74"
        viewBox="0 0 40 40"
        fill="none"
        style={{ position: 'absolute', bottom: isStory ? 160 : 84, left: 60 }}
      >
        <circle cx="20" cy="20" r="16" fill="#E3D9FF" stroke="#17151F" strokeWidth="2.5" />
      </svg>

      {/* Top brand bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <img
            src="/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png"
            alt="Shardagram Agra logo"
            style={{ width: 148, height: 148, objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <div
              style={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 800,
                fontSize: 44,
                letterSpacing: '-1.5px',
                lineHeight: 1,
              }}
            >
              Shardagram Confessions
            </div>
            <svg width="290" height="20" viewBox="0 0 260 18" fill="none" style={{ marginTop: 10 }}>
              <path
                d="M4 11C22 3 40 16 62 9C84 2 104 15 128 8C152 1 174 15 198 8C222 1 240 13 256 7"
                stroke="#FF7A59"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        {slideLabel && (
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              padding: '12px 26px',
              borderRadius: 999,
              border: '3px solid #17151F',
              backgroundColor: '#FFFFFF',
            }}
          >
            {slideLabel}
          </div>
        )}
      </div>

      {/* Center pastel card */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 48,
          border: '3px solid #17151F',
          padding: isStory ? '96px 76px' : '82px 72px',
          boxShadow: '0 10px 0 rgba(23,21,31,0.1)',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 38,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 30,
            fontWeight: 700,
            color: '#4A4658',
          }}
        >
          <span>
            <strong style={{ color: '#17151F' }}>#{confession.number}</strong> · {confession.category}
          </span>
          {confession.mood && <span style={{ fontSize: 44 }}>{confession.mood}</span>}
        </div>

        <div
          style={{
            fontSize: confession.text.length > 260 ? 40 : confession.text.length > 160 ? 46 : 54,
            lineHeight: 1.38,
            fontWeight: 500,
            color: '#17151F',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          &ldquo;{confession.text}&rdquo;
        </div>

        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: '#17151F',
            paddingTop: 22,
            borderTop: '2.5px solid rgba(23,21,31,0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>Relate? Comment 🙋</span>
          <span>🙋 {confession.relateCount}</span>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 1,
          borderTop: '3px solid #17151F',
          paddingTop: 32,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 800,
              fontSize: 34,
            }}
          >
            @shardagram.agra
          </div>
          <div style={{ fontSize: 24, color: '#4A4658', marginTop: 4 }}>
            Sharda University Agra · Confess anonymously, link in bio
          </div>
        </div>
        <div
          style={{
            backgroundColor: '#FF7A59',
            border: '3px solid #17151F',
            borderRadius: 999,
            padding: '14px 30px',
            fontSize: 24,
            fontWeight: 700,
            color: '#17151F',
          }}
        >
          Anonymous
        </div>
      </div>
    </div>
  );
};

export const AdminInstagramStudio: React.FC<AdminInstagramStudioProps> = ({
  published,
  initialSelectedId,
}) => {
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || published[0]?.id || ''
  );
  const [format, setFormat] = useState<'post' | 'story'>('post');
  const [carouselIds, setCarouselIds] = useState<string[]>([]);
  const [exporting, setExporting] = useState(false);

  const exportSingleRef = useRef<HTMLDivElement>(null);
  const carouselRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(320);

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const update = () => {
      const cap = format === 'story' ? 324 : 378;
      setPreviewWidth(Math.max(220, Math.min(cap, Math.floor(el.clientWidth))));
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [format]);

  const selected =
    published.find((c) => c.id === selectedId) || published[0] || null;
  const carouselItems = published.filter((c) => carouselIds.includes(c.id)).slice(0, 5);

  const toggleCarousel = (id: string) => {
    setCarouselIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) {
        showToast('You can select up to 5 confessions for one carousel.', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleDownloadSingle = async () => {
    if (!selected || !exportSingleRef.current) return;
    setExporting(true);
    try {
      const w = 1080;
      const h = format === 'story' ? 1920 : 1350;
      await downloadElementAsPng(
        exportSingleRef.current,
        `shardagram-${selected.number}-${format}.png`,
        w,
        h
      );
      showToast(`Downloaded ${format} image for #${selected.number}!`, 'success');
    } catch {
      showToast('Could not generate PNG. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadCarousel = async () => {
    if (carouselItems.length < 2) {
      showToast('Select at least 2 confessions for a carousel.', 'info');
      return;
    }
    setExporting(true);
    try {
      const targets = carouselItems
        .map((c, idx) => ({
          el: carouselRefs.current[c.id],
          name: `slide-${idx + 1}-confession-${c.number}.png`,
        }))
        .filter((t): t is { el: HTMLDivElement; name: string } => Boolean(t.el));

      await downloadCarouselZip(
        targets,
        1080,
        1350,
        `shardagram-carousel-${Date.now()}.zip`
      );
      showToast(`Downloaded ${targets.length}-slide carousel ZIP!`, 'success');
    } catch {
      showToast('Could not bundle carousel ZIP.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyCaption = async () => {
    if (!selected) return;
    const caption =
      carouselItems.length >= 2
        ? buildCarouselCaption(carouselItems)
        : buildInstagramCaption(selected);
    try {
      await navigator.clipboard.writeText(caption);
      showToast('Instagram caption copied!', 'success');
    } catch {
      showToast('Could not copy caption.', 'error');
    }
  };

  if (published.length === 0) {
    return (
      <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-10 text-center text-sm text-[var(--ink-soft)]">
        Publish or seed a confession first to export Instagram graphics.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-[var(--ink)]">
              Pick a confession
            </label>
            <select
              value={selected?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
            >
              {published.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.number} · {c.category} — {c.text.slice(0, 48)}...
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormat('post')}
              className={[
                'flex-1 min-h-[40px] rounded-full text-sm font-medium border-[1.5px] cursor-pointer',
                format === 'post'
                  ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                  : 'bg-[var(--paper)] text-[var(--ink-soft)] border-[var(--hairline)]',
              ].join(' ')}
            >
              Post (1080×1350)
            </button>
            <button
              type="button"
              onClick={() => setFormat('story')}
              className={[
                'flex-1 min-h-[40px] rounded-full text-sm font-medium border-[1.5px] cursor-pointer',
                format === 'story'
                  ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                  : 'bg-[var(--paper)] text-[var(--ink-soft)] border-[var(--hairline)]',
              ].join(' ')}
            >
              Story (1080×1920)
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button onClick={handleDownloadSingle} disabled={exporting}>
              <Download className="w-4 h-4" />
              {exporting ? 'Exporting...' : `Download ${format}`}
            </Button>
            <Button variant="outline" onClick={handleCopyCaption}>
              <Copy className="w-4 h-4" />
              Copy caption
            </Button>
          </div>
        </div>

        {/* Multi-slide Carousel Builder */}
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[var(--ink)] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[var(--accent)]" />
              Carousel bundle (up to 5)
            </h3>
            <span className="text-xs text-[var(--ink-mute)] tabular-nums">
              {carouselIds.length}/5
            </span>
          </div>
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {published.map((c) => {
              const checked = carouselIds.includes(c.id);
              return (
                <label
                  key={c.id}
                  className="flex items-center gap-2.5 p-2 rounded-[10px] hover:bg-[var(--paper)] cursor-pointer text-xs text-[var(--ink)]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCarousel(c.id)}
                    className="accent-[var(--accent)]"
                  />
                  <span className="font-bold tabular-nums shrink-0">#{c.number}</span>
                  <span className="truncate">{c.text}</span>
                </label>
              );
            })}
          </div>
          <Button
            fullWidth
            variant="outline"
            disabled={exporting || carouselItems.length < 2}
            onClick={handleDownloadCarousel}
          >
            <Download className="w-4 h-4" />
            Download carousel ZIP ({carouselItems.length} slides)
          </Button>
        </div>
      </div>

      {/* Live Scaled Preview */}
      <div ref={previewWrapRef} className="lg:col-span-7 flex flex-col items-center w-full min-w-0">
        {selected && (
          <div
            className="rounded-[20px] border-[1.5px] border-[var(--hairline)] overflow-hidden bg-[#FBF8F3] shadow-[var(--shadow-pop)]"
            style={{
              width: previewWidth,
              height:
                format === 'story'
                  ? Math.round((previewWidth * 1920) / 1080)
                  : Math.round((previewWidth * 1350) / 1080),
            }}
          >
            <div
              style={{
                width: 1080,
                height: format === 'story' ? 1920 : 1350,
                transform: `scale(${previewWidth / 1080})`,
                transformOrigin: 'top left',
              }}
            >
              <BrandSlide confession={selected} format={format} />
            </div>
          </div>
        )}
        <p className="text-xs text-[var(--ink-mute)] mt-3 text-center">
          Full export renders at exact crisp {format === 'story' ? '1080×1920' : '1080×1350'}px.
        </p>
      </div>

      {/* Off-screen full-resolution render containers for html-to-image */}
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
        {selected && (
          <div ref={exportSingleRef}>
            <BrandSlide confession={selected} format={format} />
          </div>
        )}
        {carouselItems.map((c, idx) => (
          <div
            key={c.id}
            ref={(el) => {
              carouselRefs.current[c.id] = el;
            }}
          >
            <BrandSlide
              confession={c}
              format="post"
              slideLabel={`${idx + 1}/${carouselItems.length}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
