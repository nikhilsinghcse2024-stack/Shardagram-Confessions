import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { PublicSettings } from '../../types';
import {
  adminGetModerationSettings,
  adminSaveModerationSettings,
  adminSavePublicSettings,
} from '../../lib/store';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

interface AdminSettingsProps {
  settings: PublicSettings;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [rulesText, setRulesText] = useState(settings.rulesNeverPost.join('\n'));
  const [bannedText, setBannedText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
    setRulesText(settings.rulesNeverPost.join('\n'));
  }, [settings]);

  useEffect(() => {
    void adminGetModerationSettings()
      .then((mod) => setBannedText(mod.bannedWords.join('\n')))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSavePublicSettings({
        sponsorEnabled: form.sponsorEnabled,
        sponsorLabel: form.sponsorLabel,
        sponsorBrand: form.sponsorBrand,
        sponsorText: form.sponsorText,
        sponsorUrl: form.sponsorUrl,
        sponsorLogoUrl: form.sponsorLogoUrl,
        submissionsOpen: form.submissionsOpen,
        rateLimitPerHour: form.rateLimitPerHour,
        rulesIntro: form.rulesIntro,
        rulesNeverPost: rulesText.split('\n').map((l) => l.trim()).filter(Boolean),
      });
      await adminSaveModerationSettings(
        bannedText.split('\n').map((l) => l.trim()).filter(Boolean)
      );
      showToast('Settings saved!', 'success');
    } catch {
      showToast('Could not save settings right now.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {/* Submissions toggle + rate limit */}
      <section className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <h3 className="font-display font-bold text-xl text-[var(--ink)]">
          Site controls
        </h3>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <span className="block text-sm font-bold text-[var(--ink)]">
              Accepting new confessions
            </span>
            <span className="block text-xs text-[var(--ink-soft)]">
              Turn off to show &ldquo;Submissions paused&rdquo; mode while keeping the wall readable.
            </span>
          </div>
          <input
            type="checkbox"
            checked={form.submissionsOpen}
            onChange={(e) => setForm({ ...form, submissionsOpen: e.target.checked })}
            className="w-5 h-5 accent-[var(--accent)]"
          />
        </label>

        <label className="block max-w-xs space-y-1.5">
          <span className="text-sm font-bold text-[var(--ink)]">
            Max submissions per device per hour
          </span>
          <input
            type="number"
            min={1}
            max={20}
            value={form.rateLimitPerHour}
            onChange={(e) =>
              setForm({ ...form, rateLimitPerHour: Number(e.target.value) || 3 })
            }
            className="w-full min-h-[42px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)] tabular-nums"
          />
        </label>
      </section>

      {/* Sponsor Banner */}
      <section className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-xl text-[var(--ink)]">
            Sponsor banner
          </h3>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={form.sponsorEnabled}
              onChange={(e) => setForm({ ...form, sponsorEnabled: e.target.checked })}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            Visible
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Lead-in label</span>
            <input
              type="text"
              value={form.sponsorLabel || ''}
              onChange={(e) => setForm({ ...form, sponsorLabel: e.target.value })}
              placeholder="Confession Friday, presented by"
              className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Brand name</span>
            <input
              type="text"
              value={form.sponsorBrand || ''}
              onChange={(e) => setForm({ ...form, sponsorBrand: e.target.value })}
              placeholder="Campus Chai Co."
              className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
            />
          </label>
        </div>
        <label className="block space-y-1">
          <span className="text-xs font-bold text-[var(--ink-soft)]">Banner description</span>
          <input
            type="text"
            value={form.sponsorText || ''}
            onChange={(e) => setForm({ ...form, sponsorText: e.target.value })}
            className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Target link (https://)</span>
            <input
              type="url"
              value={form.sponsorUrl || ''}
              onChange={(e) => setForm({ ...form, sponsorUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Logo image URL (optional)</span>
            <input
              type="url"
              value={form.sponsorLogoUrl || ''}
              onChange={(e) => setForm({ ...form, sponsorLogoUrl: e.target.value })}
              placeholder="https://..."
              className="w-full min-h-[40px] px-3.5 rounded-[12px] bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
            />
          </label>
        </div>
      </section>

      {/* Rules text */}
      <section className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <h3 className="font-display font-bold text-xl text-[var(--ink)]">
          Community rules text
        </h3>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[var(--ink-soft)]">Intro paragraph</span>
          <textarea
            rows={3}
            value={form.rulesIntro}
            onChange={(e) => setForm({ ...form, rulesIntro: e.target.value })}
            className="w-full rounded-[12px] p-3 bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-[var(--ink-soft)]">
            &ldquo;What we never post&rdquo; list (one rule per line)
          </span>
          <textarea
            rows={6}
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            className="w-full rounded-[12px] p-3 bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)]"
          />
        </label>
      </section>

      {/* Banned words (private admin-only doc) */}
      <section className="rounded-[20px] border-[1.5px] border-[var(--hairline)] bg-[var(--card)] p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-xl text-[var(--ink)]">
          Banned words list (private)
        </h3>
        <p className="text-xs text-[var(--ink-soft)]">
          Stored privately in Firestore (admin-only). One word or phrase per line.
        </p>
        <textarea
          rows={5}
          value={bannedText}
          onChange={(e) => setBannedText(e.target.value)}
          className="w-full rounded-[12px] p-3 bg-[var(--paper)] border-[1.5px] border-[var(--hairline)] text-sm text-[var(--ink)] font-mono"
        />
      </section>

      <Button type="submit" size="lg" disabled={saving}>
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save all settings'}
      </Button>
    </form>
  );
};
