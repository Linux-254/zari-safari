import { Plus, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { saveSiteSettings } from '../../lib/cmsService';
import {
  DEFAULT_TOUR_CATEGORIES,
  SiteSettings,
  SUGGESTED_SERVICE_CATEGORIES,
} from '../../lib/types';

interface SettingsManagerProps {
  settings: SiteSettings;
  adminUid: string;
  showcaseMode?: boolean;
  onShowcaseChange?: (next: SiteSettings) => void;
  onChanged: () => Promise<void>;
  onStatus: (msg: string) => void;
}

export function SettingsManager({
  settings,
  adminUid,
  showcaseMode = false,
  onShowcaseChange,
  onChanged,
  onStatus,
}: SettingsManagerProps) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const customCategories = form.customCategories ?? [];

  const addCategory = (raw: string) => {
    const cleaned = raw.trim().slice(0, 60);
    if (cleaned.length < 2) return;
    const exists = [...DEFAULT_TOUR_CATEGORIES, ...customCategories].some(
      (c) => c.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setNewCategory('');
      return;
    }
    setForm({
      ...form,
      customCategories: [...customCategories, cleaned].slice(0, 20),
    });
    setNewCategory('');
  };

  const removeCategory = (cat: string) => {
    setForm({
      ...form,
      customCategories: customCategories.filter((c) => c !== cat),
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const socialEntries: [string, string | undefined][] = [
      ['TikTok URL', form.tiktokUrl],
      ['Instagram URL', form.instagramUrl],
      ['Facebook URL', form.facebookUrl],
      ['YouTube URL', form.youtubeUrl],
      ['X (Twitter) URL', form.xUrl],
      ['LinkedIn URL', form.linkedinUrl],
    ];
    for (const [label, rawUrl] of socialEntries) {
      const cleaned = rawUrl?.trim();
      if (cleaned && !/^https:\/\/[^\s]+$/i.test(cleaned)) {
        setError(`${label} must start with https:// and contain no spaces.`);
        return;
      }
    }

    if (showcaseMode && onShowcaseChange) {
      onShowcaseChange(form);
      onStatus('Preview: Site settings and service categories updated locally.');
      return;
    }

    setSaving(true);
    try {
      await saveSiteSettings(form, adminUid);
      await onChanged();
      onStatus('Site settings and service categories saved.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update site settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FFFCF5] border border-[#1B2E1F]/15 rounded-xl p-3.5 sm:p-8 space-y-3.5 sm:space-y-6 max-w-4xl"
    >
      <div>
        <h2 className="font-display text-xl sm:text-3xl text-[#122117] leading-tight">
          Site Settings &amp; Service Lines
        </h2>
        <p className="text-xs sm:text-sm text-[#1B2E1F]/75 mt-0.5 sm:mt-1 leading-snug">
          Update homepage copy, contact details, social links, and service
          categories.
        </p>
      </div>

      {error ? (
        <p className="text-xs sm:text-sm text-[#8a3a1d] bg-[#B8613B]/10 border border-[#B8613B]/30 rounded-lg px-3 py-2 sm:px-4 sm:py-3">
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <label className="space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Brand name</span>
          <input
            type="text"
            required
            maxLength={80}
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>
        <label className="space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">WhatsApp number</span>
          <input
            type="text"
            required
            maxLength={24}
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm({ ...form, whatsappNumber: e.target.value })
            }
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 font-mono text-xs sm:text-sm"
          />
        </label>
        <label className="space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Email</span>
          <input
            type="email"
            maxLength={120}
            value={form.email ?? ''}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>
        <label className="space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Office address</span>
          <input
            type="text"
            maxLength={160}
            value={form.locationText ?? ''}
            onChange={(e) => setForm({ ...form, locationText: e.target.value })}
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>
        <label className="col-span-2 space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Business hours</span>
          <input
            type="text"
            maxLength={120}
            value={form.businessHours ?? ''}
            onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            placeholder="Monday – Saturday | 8:00 AM – 6:00 PM (EAT)"
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>
      </div>

      {/* Social Media Links */}
      <div className="pt-3 sm:pt-5 border-t border-[#1B2E1F]/12 space-y-2.5 sm:space-y-4">
        <div>
          <h3 className="font-display text-lg sm:text-xl text-[#122117]">
            Social Links
          </h3>
          <p className="text-[11px] sm:text-xs text-[#1B2E1F]/70 mt-0.5 leading-snug">
            Saved profile URLs appear in the footer. Leave unused networks blank.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">TikTok URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.tiktokUrl ?? ''}
              onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              placeholder="https://tiktok.com/@..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">Instagram URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.instagramUrl ?? ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">Facebook URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.facebookUrl ?? ''}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">YouTube URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.youtubeUrl ?? ''}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/@..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">X (Twitter) URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.xUrl ?? ''}
              onChange={(e) => setForm({ ...form, xUrl: e.target.value })}
              placeholder="https://x.com/..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
          <label className="space-y-1 text-[11px] sm:text-sm">
            <span className="font-medium block">LinkedIn URL</span>
            <input
              type="url"
              maxLength={240}
              value={form.linkedinUrl ?? ''}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/..."
              className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
            />
          </label>
        </div>
      </div>

      {/* Extensible Service Categories Manager */}
      <div className="pt-3 sm:pt-5 border-t border-[#1B2E1F]/12 space-y-2.5 sm:space-y-4">
        <div>
          <h3 className="font-display text-lg sm:text-xl text-[#122117]">
            Custom Service Categories
          </h3>
          <p className="text-[11px] sm:text-xs text-[#1B2E1F]/70 mt-0.5 leading-snug">
            Core: {DEFAULT_TOUR_CATEGORIES.join(', ')}. Add extra categories
            below for listings and filters.
          </p>
        </div>

        <div className="flex flex-row gap-2">
          <input
            type="text"
            maxLength={60}
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCategory(newCategory);
              }
            }}
            placeholder="e.g. Yacht Parties & Charters"
            className="flex-1 min-w-0 min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
          <button
            type="button"
            onClick={() => addCategory(newCategory)}
            className="inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[44px] px-3 sm:px-5 rounded-lg border border-[#1B2E1F] bg-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#1B2E1F] hover:text-[#FFFCF5] transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Add</span>
          </button>
        </div>

        {customCategories.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {customCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-[11px] sm:text-xs font-medium"
              >
                {cat}
                <button
                  type="button"
                  onClick={() => removeCategory(cat)}
                  aria-label={`Remove ${cat}`}
                  className="hover:text-[#C9A35A] cursor-pointer"
                >
                  <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[11px] sm:text-xs text-[#1B2E1F]/60">
            No custom categories added yet.
          </p>
        )}

        <div className="space-y-1">
          <p className="font-mono text-[10px] sm:text-[11px] text-[#1B2E1F]/60">
            Quick-add suggestions:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_SERVICE_CATEGORIES.filter(
              (s) => !customCategories.includes(s)
            ).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addCategory(suggestion)}
                className="px-2.5 py-1 rounded-lg border border-[#1B2E1F]/20 bg-[#F4EFE5]/60 text-[11px] sm:text-xs text-[#122117] hover:border-[#B8613B] cursor-pointer"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-3 sm:pt-5 border-t border-[#1B2E1F]/12 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
        <label className="block space-y-1 text-[11px] sm:text-sm sm:col-span-2">
          <span className="font-medium block">Hero headline</span>
          <input
            type="text"
            required
            maxLength={120}
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>

        <label className="block space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Hero location context</span>
          <input
            type="text"
            maxLength={120}
            value={form.heroContext ?? ''}
            onChange={(e) => setForm({ ...form, heroContext: e.target.value })}
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>

        <label className="block space-y-1 text-[11px] sm:text-sm">
          <span className="font-medium block">Response-time promise</span>
          <input
            type="text"
            maxLength={180}
            value={form.responsePromise ?? ''}
            onChange={(e) =>
              setForm({ ...form, responsePromise: e.target.value })
            }
            className="w-full min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>

        <label className="block space-y-1 text-[11px] sm:text-sm sm:col-span-2">
          <span className="font-medium block">Hero subline</span>
          <textarea
            rows={2}
            maxLength={320}
            value={form.heroSubline ?? ''}
            onChange={(e) => setForm({ ...form, heroSubline: e.target.value })}
            className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[#F4EFE5]/50 border border-[#1B2E1F]/25 text-xs sm:text-sm"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto min-h-[40px] sm:min-h-[46px] px-6 py-2 rounded-lg bg-[#1B2E1F] text-[#FFFCF5] text-xs sm:text-sm font-semibold hover:bg-[#122117] disabled:opacity-60 cursor-pointer"
      >
        {saving ? 'Saving...' : 'Save site settings'}
      </button>
    </form>
  );
}
