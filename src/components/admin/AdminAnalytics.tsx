import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Confession } from '../../types';

interface AdminAnalyticsProps {
  allConfessions: Confession[];
}

const BAR_COLORS = ['#FF7A59', '#E3D9FF', '#D3F0E4', '#FFF1B8', '#FFD9C7'];

export const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ allConfessions }) => {
  const stats = useMemo(() => {
    const approved = allConfessions.filter((c) => c.status === 'approved');
    const rejected = allConfessions.filter((c) => c.status === 'rejected');
    const reviewed = approved.length + rejected.length;
    const approvalRate = reviewed > 0 ? Math.round((approved.length / reviewed) * 100) : 0;

    const totalReactions = approved.reduce(
      (sum, c) =>
        sum +
        c.relateCount +
        c.reactions.heart +
        c.reactions.laugh +
        c.reactions.wow +
        c.reactions.sad +
        c.reactions.fire,
      0
    );

    const byDay = new Map<string, { day: string; submissions: number; reactions: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400 * 1000);
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      byDay.set(label, { day: label, submissions: 0, reactions: 0 });
    }
    for (const c of allConfessions) {
      if (!c.createdAt) continue;
      const label = c.createdAt.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
      const entry = byDay.get(label);
      if (entry) {
        entry.submissions += 1;
        entry.reactions +=
          c.relateCount +
          c.reactions.heart +
          c.reactions.laugh +
          c.reactions.wow +
          c.reactions.sad +
          c.reactions.fire;
      }
    }

    const catMap = new Map<string, number>();
    for (const c of approved) {
      catMap.set(c.category, (catMap.get(c.category) || 0) + 1);
    }
    const topCategories = Array.from(catMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const topConfessions = [...approved]
      .sort((a, b) => b.relateCount - a.relateCount)
      .slice(0, 5);

    return {
      total: allConfessions.length,
      approvedCount: approved.length,
      approvalRate,
      totalReactions,
      daily: Array.from(byDay.values()),
      topCategories,
      topConfessions,
    };
  }, [allConfessions]);

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total received', value: stats.total, bg: 'bg-[var(--peach)]' },
          { label: 'Published', value: stats.approvedCount, bg: 'bg-[var(--mint)]' },
          { label: 'Approval rate', value: `${stats.approvalRate}%`, bg: 'bg-[var(--lavender)]' },
          { label: 'Total interactions', value: stats.totalReactions, bg: 'bg-[var(--butter)]' },
        ].map((k) => (
          <div
            key={k.label}
            className={`rounded-[18px] sm:rounded-[20px] border-[1.5px] border-[var(--hairline)] p-4 sm:p-5 min-w-0 ${k.bg}`}
          >
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)] tabular-nums">
              {k.value}
            </div>
            <div className="text-xs sm:text-sm text-[var(--ink-soft)] mt-1 truncate">
              {k.label}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 sm:p-5 min-w-0">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)] mb-4">
            Submissions (last 7 days)
          </h3>
          <div className="h-56 sm:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,21,31,0.1)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} width={30} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="submissions" fill="#FF7A59" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 sm:p-5 min-w-0">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)] mb-4">
            Reactions &amp; relates (last 7 days)
          </h3>
          <div className="h-56 sm:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,21,31,0.1)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} width={30} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="reactions" fill="#D3F0E4" stroke="#17151F" strokeWidth={1} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 sm:p-5 min-w-0">
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)] mb-4">
            Top categories
          </h3>
          <div className="h-56 sm:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topCategories} layout="vertical">
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={82} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {stats.topCategories.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={BAR_COLORS[idx % BAR_COLORS.length]}
                      stroke="#17151F"
                      strokeWidth={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="font-display font-bold text-lg text-[var(--ink)]">
            Top confessions by relates
          </h3>
          {stats.topConfessions.length === 0 ? (
            <p className="text-sm text-[var(--ink-soft)]">No approved confessions yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.topConfessions.map((c) => (
                <li
                  key={c.id}
                  className="p-3 rounded-[14px] bg-[var(--paper)] border border-[var(--hairline)] flex items-start justify-between gap-3"
                >
                  <p className="text-sm text-[var(--ink)] line-clamp-2">
                    <strong className="tabular-nums">#{c.number}</strong> {c.text}
                  </p>
                  <span className="text-xs font-bold text-[var(--ink)] whitespace-nowrap tabular-nums">
                    🙋 {c.relateCount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
