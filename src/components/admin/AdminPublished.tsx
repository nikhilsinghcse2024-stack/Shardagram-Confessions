import React, { useState } from 'react';
import {
  Download,
  EyeOff,
  Instagram,
  Pin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, Category, Confession } from '../../types';
import {
  adminDeleteAllSamples,
  adminDeleteConfession,
  adminPinConfession,
  adminSeedSamples,
  adminUpdateConfessionStatus,
  exportConfessionsToCsv,
} from '../../lib/store';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

interface AdminPublishedProps {
  published: Confession[];
  onExportToInstagram: (confession: Confession) => void;
}

export const AdminPublished: React.FC<AdminPublishedProps> = ({
  published,
  onExportToInstagram,
}) => {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const sampleCount = published.filter((c) => c.isSample).length;

  const handleSeed = async () => {
    setBusy(true);
    try {
      const n = await adminSeedSamples();
      showToast(`Seeded ${n} clean sample confessions!`, 'success');
    } catch {
      showToast('Could not seed sample confessions.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSamples = async () => {
    setBusy(true);
    try {
      const n = await adminDeleteAllSamples();
      showToast(`Deleted ${n} sample confessions.`, 'info');
    } catch {
      showToast('Could not remove sample confessions.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--ink-soft)] tabular-nums">
          {published.length} published confessions
          {sampleCount > 0 ? ` (${sampleCount} marked as sample)` : ''}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {sampleCount === 0 && (
            <Button size="sm" variant="outline" disabled={busy} onClick={handleSeed}>
              <Sparkles className="w-3.5 h-3.5" />
              Seed 10 samples
            </Button>
          )}
          {sampleCount > 0 && (
            <Button size="sm" variant="danger" disabled={busy} onClick={handleDeleteSamples}>
              <Trash2 className="w-3.5 h-3.5" />
              Delete all samples ({sampleCount})
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={published.length === 0}
            onClick={() => exportConfessionsToCsv(published)}
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {published.length === 0 ? (
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">
            No published confessions yet. Seed 10 clean samples to preview the wall immediately.
          </p>
          <Button onClick={handleSeed} disabled={busy}>
            <Sparkles className="w-4 h-4" />
            Seed 10 samples
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {published.map((c) => (
            <div
              key={c.id}
              className="rounded-[18px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--ink)] tabular-nums">#{c.number}</span>
                  {c.isSample && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--lavender)] text-[var(--ink)] font-semibold">
                      Sample
                    </span>
                  )}
                  {c.isPinned && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--butter)] text-[var(--ink)] font-semibold inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  <span className="tabular-nums">
                    🙋 {c.relateCount} · 💬 {c.commentCount}
                  </span>
                </div>

                <select
                  value={c.category}
                  aria-label={`Change category for #${c.number}`}
                  onChange={async (e) => {
                    await adminUpdateConfessionStatus(c, 'approved', {
                      category: e.target.value as Category,
                    });
                    showToast(`Updated category for #${c.number}`, 'success');
                  }}
                  className="min-h-[32px] px-2.5 rounded-full bg-[var(--paper)] border border-[var(--hairline)] text-xs font-medium text-[var(--ink)]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-sm sm:text-[15px] text-[var(--ink)] leading-relaxed">
                {c.text}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--hairline)]">
                <Button size="sm" onClick={() => onExportToInstagram(c)}>
                  <Instagram className="w-3.5 h-3.5" />
                  Export IG
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await adminPinConfession(c.id, published);
                    showToast(
                      c.isPinned ? 'Unpinned confession' : `Pinned #${c.number} as Confession of the week`,
                      'success'
                    );
                  }}
                >
                  <Pin className="w-3.5 h-3.5" />
                  {c.isPinned ? 'Unpin' : 'Pin weekly'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await adminUpdateConfessionStatus(c, 'hidden');
                    showToast(`Unpublished #${c.number}`, 'info');
                  }}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Unpublish
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={async () => {
                    await adminDeleteConfession(c);
                    showToast(`Deleted #${c.number}`, 'info');
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
