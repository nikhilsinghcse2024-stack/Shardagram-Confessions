import React from 'react';
import { HeartHandshake, Instagram, Lock, ShieldCheck } from 'lucide-react';
import { AppRoute, PublicSettings } from '../../types';
import { Button } from '../ui/Button';
import { WavyUnderline } from '../ui/Doodles';

interface RulesPageProps {
  settings: PublicSettings;
  navigate: (route: AppRoute) => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({ settings, navigate }) => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 space-y-6 sm:space-y-10">
    <div>
      <h1 className="font-display font-extrabold text-[30px] sm:text-5xl tracking-[-0.03em] text-[var(--ink)] inline-block leading-tight">
        Rules &amp; privacy
        <WavyUnderline className="mt-1 max-w-[160px] sm:max-w-[180px]" />
      </h1>
      <p className="mt-3 sm:mt-4 text-[15px] sm:text-lg text-[var(--ink-soft)] leading-relaxed">
        {settings.rulesIntro}
      </p>
    </div>

    <section className="rounded-[22px] sm:rounded-[24px] bg-[var(--peach)] border-[1.5px] border-[var(--hairline)] p-5 sm:p-8 space-y-4">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="w-6 h-6 text-[var(--ink)]" />
        <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
          What we never post
        </h2>
      </div>
      <ul className="space-y-3">
        {settings.rulesNeverPost.map((rule, idx) => (
          <li key={idx} className="flex items-start gap-3 text-[15px] text-[var(--ink)]">
            <span className="w-6 h-6 rounded-full bg-[var(--card)] border border-[var(--ink)]/25 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {idx + 1}
            </span>
            <span className="leading-relaxed">{rule}</span>
          </li>
        ))}
      </ul>
    </section>

    <section className="rounded-[22px] sm:rounded-[24px] bg-[var(--lavender)] border-[1.5px] border-[var(--hairline)] p-5 sm:p-8 space-y-3">
      <div className="flex items-center gap-2.5">
        <Lock className="w-6 h-6 text-[var(--ink)]" />
        <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
          How your privacy works
        </h2>
      </div>
      <p className="text-[15px] text-[var(--ink)] leading-relaxed">
        Public visitors never create an account, log in, or share an email. When you submit a confession, we store only the text, category, optional mood, and timestamp. We never store your IP address, browser user agent, or any user ID alongside a submission.
      </p>
      <p className="text-[15px] text-[var(--ink-soft)] leading-relaxed">
        To stop spam, our server uses a short-lived, salted hash in memory that automatically expires within 1 hour. It is never linked to your confession.
      </p>
    </section>

    <section className="rounded-[22px] sm:rounded-[24px] bg-[var(--mint)] border-[1.5px] border-[var(--hairline)] p-5 sm:p-8 space-y-3">
      <div className="flex items-center gap-2.5">
        <HeartHandshake className="w-6 h-6 text-[var(--ink)]" />
        <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
          Need someone to talk to?
        </h2>
      </div>
      <p className="text-[15px] text-[var(--ink)] leading-relaxed">
        If you or a friend is going through a rough time, please reach out to{' '}
        <strong>Tele-MANAS</strong> (India&apos;s free 24x7 mental health helpline) at{' '}
        <strong>14416</strong>. In an emergency, call <strong>112</strong>.
      </p>
    </section>

    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
      <Button onClick={() => navigate('confess')} className="w-full sm:w-auto">
        Write a confession
      </Button>
      <a
        href="https://instagram.com/shardagram.agra"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-full px-5 min-h-[44px] text-sm font-medium border-[1.5px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--paper)] transition-colors w-full sm:w-auto"
      >
        <Instagram className="w-4 h-4" />
        DM @shardagram.agra
      </a>
    </div>
  </div>
);
