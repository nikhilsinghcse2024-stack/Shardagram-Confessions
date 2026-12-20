import React from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { CommentItem, ReportItem } from '../../types';
import { formatRelativeTime } from '../../lib/device';
import {
  adminDeleteComment,
  adminModerateComment,
  adminResolveReport,
} from '../../lib/store';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

interface AdminReportsCommentsProps {
  reports: ReportItem[];
  comments: CommentItem[];
}

export const AdminReportsComments: React.FC<AdminReportsCommentsProps> = ({
  reports,
  comments,
}) => {
  const { showToast } = useToast();
  const openReports = reports.filter((r) => !r.resolved);
  const pendingComments = comments.filter(
    (c) => c.status === 'pending' || c.status === 'hidden'
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Reports */}
      <section className="space-y-4">
        <h3 className="font-display font-bold text-xl text-[var(--ink)]">
          Reports ({openReports.length})
        </h3>
        {openReports.length === 0 ? (
          <div className="rounded-[18px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-6 text-sm text-[var(--ink-soft)]">
            No open reports right now.
          </div>
        ) : (
          <div className="space-y-3">
            {openReports.map((r) => (
              <div
                key={r.id}
                className="rounded-[16px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-[var(--ink-soft)]">
                  <span className="font-bold text-[var(--ink)] capitalize">
                    {r.targetType} report
                  </span>
                  <span>{formatRelativeTime(r.createdAt)}</span>
                </div>
                <p className="text-sm text-[var(--ink)]">{r.reason}</p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[var(--ink-mute)] truncate">
                    Target ID: {r.targetId}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await adminResolveReport(r.id);
                      showToast('Report marked resolved', 'success');
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Comments moderation */}
      <section className="space-y-4">
        <h3 className="font-display font-bold text-xl text-[var(--ink)]">
          Comment queue ({pendingComments.length})
        </h3>
        {pendingComments.length === 0 ? (
          <div className="rounded-[18px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-6 text-sm text-[var(--ink-soft)]">
            No comments waiting for review.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingComments.map((c) => (
              <div
                key={c.id}
                className="rounded-[16px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-[var(--ink-soft)]">
                  <span className="font-semibold uppercase tracking-wide">{c.status}</span>
                  <span>{formatRelativeTime(c.createdAt)}</span>
                </div>
                <p className="text-sm text-[var(--ink)] leading-relaxed">{c.text}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={async () => {
                      await adminModerateComment(c, 'approved');
                      showToast('Comment approved', 'success');
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={async () => {
                      await adminModerateComment(c, 'rejected');
                      showToast('Comment rejected', 'info');
                    }}
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await adminDeleteComment(c);
                      showToast('Comment deleted', 'info');
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
