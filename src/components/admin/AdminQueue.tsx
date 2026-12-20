import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  Edit3,
  HeartHandshake,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, Category, Confession } from '../../types';
import { formatRelativeTime } from '../../lib/device';
import {
  adminApproveConfession,
  adminDeleteConfession,
  adminUpdateConfessionStatus,
} from '../../lib/store';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

interface AdminQueueProps {
  items: Confession[];
}

function renderHighlightedText(text: string, phrases: string[]): React.ReactNode {
  if (!phrases || phrases.length === 0) return text;
  const escaped = phrases
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark
        key={idx}
        className="bg-amber-200 dark:bg-amber-700/60 text-[var(--ink)] px-1 rounded"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const RISK_STYLES: Record<Confession['aiRisk'], string> = {
  ok: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
  review: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
  reject: 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
};

export const AdminQueue: React.FC<AdminQueueProps> = ({ items }) => {
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'pending' | 'care' | 'hidden' | 'scheduled'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [editing, setEditing] = useState<Confession | null>(null);
  const [editText, setEditText] = useState('');
  const [editCategory, setEditCategory] = useState<Category>('Other');

  const [rejecting, setRejecting] = useState<Confession | null>(null);
  const [rejectReason, setRejectReason] = useState('Contains personal details or violates rules');

  const [scheduling, setScheduling] = useState<Confession | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');

  const filtered = items.filter((c) => {
    if (filter === 'all') return c.status !== 'approved' && c.status !== 'rejected';
    return c.status === filter;
  });

  const activeItem = filtered.find((c) => c.id === activeId) || filtered[0] || null;

  const openEdit = (c: Confession) => {
    setEditing(c);
    setEditText(c.text);
    setEditCategory(c.category);
  };

  // Keyboard shortcuts: A approve, R reject, E edit
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (editing || rejecting || scheduling || !activeItem) return;

      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        void adminApproveConfession(activeItem).then(() =>
          showToast(`Approved #${activeItem.number}`, 'success')
        );
      } else if (key === 'r') {
        e.preventDefault();
        setRejecting(activeItem);
      } else if (key === 'e') {
        e.preventDefault();
        openEdit(activeItem);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItem, editing, rejecting, scheduling, showToast]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = async () => {
    const targets = filtered.filter((c) => selectedIds.includes(c.id));
    for (const c of targets) {
      await adminApproveConfession(c);
    }
    setSelectedIds([]);
    showToast(`Approved ${targets.length} confessions`, 'success');
  };

  const handleBulkReject = async () => {
    const targets = filtered.filter((c) => selectedIds.includes(c.id));
    for (const c of targets) {
      await adminUpdateConfessionStatus(c, 'rejected', {
        rejectionReason: 'Rejected in bulk moderation review',
      });
    }
    setSelectedIds([]);
    showToast(`Rejected ${targets.length} confessions`, 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'All queue' },
              { id: 'pending', label: 'Pending' },
              { id: 'care', label: 'Needs care' },
              { id: 'hidden', label: 'Auto-hidden' },
              { id: 'scheduled', label: 'Scheduled' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={[
                'px-3.5 min-h-[38px] sm:min-h-[36px] rounded-full text-xs sm:text-sm font-medium border-[1.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                filter === t.id
                  ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                  : 'bg-[var(--card)] text-[var(--ink-soft)] border-[var(--hairline)] hover:border-[var(--ink)]',
              ].join(' ')}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="hidden sm:block text-xs text-[var(--ink-mute)]">
          Shortcuts: <strong>A</strong> approve · <strong>R</strong> reject · <strong>E</strong> edit
        </p>
      </div>

      {selectedIds.length > 0 && (
        <div className="rounded-[16px] bg-[var(--butter)] border-[1.5px] border-[var(--ink)]/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-[var(--ink)] tabular-nums">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleBulkApprove}>
              <Check className="w-3.5 h-3.5" />
              Approve selected
            </Button>
            <Button size="sm" variant="danger" onClick={handleBulkReject}>
              <X className="w-3.5 h-3.5" />
              Reject selected
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-10 text-center text-sm text-[var(--ink-soft)]">
          Queue is all caught up. Nothing waiting in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c) => {
            const isSelected = selectedIds.includes(c.id);
            const isActive = activeItem?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={[
                  'rounded-[20px] border-[1.5px] p-5 bg-[var(--card)] space-y-3 transition-colors',
                  isActive ? 'border-[var(--ink)]' : 'border-[var(--hairline)]',
                ].join(' ')}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--ink-soft)]">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(c.id)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select confession #${c.number}`}
                      className="w-4 h-4 accent-[var(--accent)]"
                    />
                    <span className="font-bold text-[var(--ink)] tabular-nums">
                      #{c.number}
                    </span>
                    <span>·</span>
                    <span>{c.category}</span>
                    <span>·</span>
                    <span>{formatRelativeTime(c.createdAt)}</span>
                    <span>·</span>
                    <span className="uppercase tracking-wide font-semibold">{c.status}</span>
                    {c.reportCount > 0 && (
                      <span className="text-rose-600 font-bold tabular-nums">
                        · {c.reportCount} reports
                      </span>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${RISK_STYLES[c.aiRisk]}`}
                  >
                    AI: {c.aiRisk}
                  </span>
                </div>

                {c.status === 'care' && (
                  <div className="rounded-[12px] bg-[var(--mint)] px-3.5 py-2 text-xs text-[var(--ink)] flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 shrink-0" />
                    <span>
                      Flagged as <strong>needs care</strong>. Keep private — Tele-MANAS 14416 was shown to the author.
                    </span>
                  </div>
                )}

                <p className="text-[15.5px] leading-relaxed text-[var(--ink)] whitespace-pre-wrap">
                  {renderHighlightedText(c.text, c.flaggedPhrases)}
                </p>

                {c.aiReasons.length > 0 && (
                  <p className="text-xs text-[var(--ink-soft)]">
                    <strong>Notes:</strong> {c.aiReasons.join(' · ')}
                  </p>
                )}

                {c.scheduledFor && (
                  <p className="text-xs font-medium text-[var(--ink)]">
                    Scheduled for: {new Date(c.scheduledFor).toLocaleString('en-IN')}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--hairline)]">
                  <Button
                    size="sm"
                    onClick={async () => {
                      await adminApproveConfession(c);
                      showToast(`Approved #${c.number}`, 'success');
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openEdit(c)}>
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setScheduling(c)}>
                    <CalendarClock className="w-3.5 h-3.5" />
                    Schedule
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await adminUpdateConfessionStatus(c, 'care');
                      showToast(`Marked #${c.number} as needs care`, 'info');
                    }}
                  >
                    <HeartHandshake className="w-3.5 h-3.5" />
                    Care
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setRejecting(c)}>
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await adminDeleteConfession(c);
                      showToast(`Deleted #${c.number}`, 'info');
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit confession #${editing.number}` : 'Edit'}
      >
        {editing && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-[var(--ink)]">Text (redact any personal detail)</label>
              <textarea
                rows={5}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                maxLength={600}
                className="w-full rounded-[14px] p-3.5 bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-[var(--ink)]">Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as Category)}
                className="w-full min-h-[42px] px-3 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  await adminUpdateConfessionStatus(editing, editing.status, {
                    text: editText,
                    category: editCategory,
                  });
                  setEditing(null);
                  showToast('Changes saved', 'success');
                }}
              >
                Save only
              </Button>
              <Button
                onClick={async () => {
                  await adminApproveConfession(editing, {
                    text: editText,
                    category: editCategory,
                  });
                  setEditing(null);
                  showToast(`Edited & approved #${editing.number}`, 'success');
                }}
              >
                Save &amp; approve
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        open={Boolean(rejecting)}
        onClose={() => setRejecting(null)}
        title={rejecting ? `Reject confession #${rejecting.number}` : 'Reject'}
        maxWidthClass="max-w-md"
      >
        {rejecting && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-[var(--ink)]">
              Internal rejection reason
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                maxLength={240}
                className="mt-2 w-full min-h-[42px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejecting(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await adminUpdateConfessionStatus(rejecting, 'rejected', {
                    rejectionReason: rejectReason,
                  });
                  setRejecting(null);
                  showToast(`Rejected #${rejecting.number}`, 'info');
                }}
              >
                Confirm reject
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule Modal */}
      <Modal
        open={Boolean(scheduling)}
        onClose={() => setScheduling(null)}
        title={scheduling ? `Schedule confession #${scheduling.number}` : 'Schedule'}
        maxWidthClass="max-w-md"
      >
        {scheduling && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-[var(--ink)]">
              Target publish date &amp; time
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="mt-2 w-full min-h-[42px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setScheduling(null)}>
                Cancel
              </Button>
              <Button
                disabled={!scheduleDate}
                onClick={async () => {
                  await adminUpdateConfessionStatus(scheduling, 'scheduled', {
                    scheduledFor: new Date(scheduleDate).toISOString(),
                  });
                  setScheduling(null);
                  showToast(`Scheduled #${scheduling.number}`, 'success');
                }}
              >
                Save schedule
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
