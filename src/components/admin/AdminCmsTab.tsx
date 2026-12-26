import React, { useEffect, useMemo, useState } from 'react';
import { Globe, Loader2, RotateCcw, Save, Upload } from 'lucide-react';
import { LANGUAGE_OPTIONS, localizeSiteContent } from '../../data/translations.ts';
import { adminFetch, adminUploadFile } from './AdminApi.ts';
import type {
  HeroMediaMode,
  Language,
  LocalizedSiteFields,
  SecondaryLanguage,
  SiteContent,
} from '../../types.ts';

interface AdminCmsTabProps {
  token: string;
  content: SiteContent;
  onUpdated: (next: SiteContent) => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100';
const TEXTAREA_CLASS =
  'w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100';

export const AdminCmsTab: React.FC<AdminCmsTabProps> = ({ token, content, onUpdated }) => {
  const [draft, setDraft] = useState<SiteContent>(content);
  const [editLang, setEditLang] = useState<Language>('en');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const activeLocalized = useMemo(
    () => localizeSiteContent(draft, editLang, { preserveEmptyOverrides: true }),
    [draft, editLang]
  );

  const updateLocalizedField = <K extends keyof LocalizedSiteFields>(
    key: K,
    value: LocalizedSiteFields[K]
  ) => {
    setDraft((prev) => {
      if (editLang === 'en') {
        return { ...prev, [key]: value };
      }
      const secLang: SecondaryLanguage = editLang;
      const existingMap = prev.translations || {};
      const existingLang = existingMap[secLang] || {};
      return {
        ...prev,
        translations: {
          ...existingMap,
          [secLang]: {
            ...existingLang,
            [key]: value,
          },
        },
      };
    });
  };

  const clearLanguageOverrides = (lang: SecondaryLanguage) => {
    setDraft((prev) => {
      const nextTranslations = { ...(prev.translations || {}) };
      delete nextTranslations[lang];
      return { ...prev, translations: nextTranslations };
    });
    const label = LANGUAGE_OPTIONS.find((l) => l.code === lang)?.native || lang.toUpperCase();
    setMessage(`Cleared unsaved/custom ${label} overrides. Click Save CMS Changes to publish.`);
  };

  const countOverrides = (lang: SecondaryLanguage): number => {
    const entry = draft.translations?.[lang];
    if (!entry) return 0;
    return Object.keys(entry).length;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await adminFetch<SiteContent>('/api/admin/content', token, {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      setDraft(updated);
      onUpdated(updated);
      setMessage('Site CMS content saved and published live for all languages (EN, UK, BE).');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to save CMS content');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setMessage('');
    try {
      const reset = await adminFetch<SiteContent>('/api/admin/content/reset', token, {
        method: 'POST',
      });
      setDraft(reset);
      onUpdated(reset);
      setConfirmReset(false);
      setMessage('CMS content restored to defaults for all languages.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setSaving(false);
    }
  };

  const handleMediaUpload = async (kind: 'image' | 'video', file: File) => {
    setUploading(kind);
    setMessage('');
    try {
      const endpoint = kind === 'image' ? '/api/admin/upload' : '/api/admin/upload-video';
      const { url } = await adminUploadFile(endpoint, token, file);
      if (kind === 'image') {
        setDraft((prev) => ({ ...prev, heroImageUrl: url, heroMediaMode: 'image' }));
      } else {
        setDraft((prev) => ({ ...prev, heroVideoUrl: url, heroMediaMode: 'video' }));
      }
      setMessage(`Uploaded hero ${kind}. Click Save CMS Changes to publish.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : `Failed to upload ${kind}`);
    } finally {
      setUploading(null);
    }
  };

  const activeLangMeta = LANGUAGE_OPTIONS.find((l) => l.code === editLang) || LANGUAGE_OPTIONS[0];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Site CMS & Hero Media
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit shared studio settings once, and customize website copy independently per language.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[40px] rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Defaults</span>
            </button>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save CMS Changes</span>
          </button>
        </div>
      </div>

      {message ? (
        <p className="rounded-lg border border-[#2563EB]/25 bg-[#2563EB]/5 px-3 py-2 text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">
          {message}
        </p>
      ) : null}

      {/* Shared Settings (All Languages) */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Shared Brand, Contacts, Shipping & Hero Media
          </h4>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Applies to all languages
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Business Name</label>
            <input
              type="text"
              value={draft.businessName}
              onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Wordmark Part 1</label>
            <input
              type="text"
              value={draft.wordmarkPart1}
              onChange={(e) => setDraft({ ...draft, wordmarkPart1: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Wordmark Highlight (Part 2)</label>
            <input
              type="text"
              value={draft.wordmarkPart2}
              onChange={(e) => setDraft({ ...draft, wordmarkPart2: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Social URL</label>
            <input
              type="url"
              value={draft.socialUrl}
              onChange={(e) => setDraft({ ...draft, socialUrl: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Currency Symbol</label>
            <input
              type="text"
              value={draft.currencySymbol}
              onChange={(e) => setDraft({ ...draft, currencySymbol: e.target.value })}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Free Shipping Threshold</label>
            <input
              type="number"
              value={draft.freeShippingThreshold}
              onChange={(e) =>
                setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) || 0 })
              }
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Standard Shipping Fee</label>
            <input
              type="number"
              value={draft.standardShippingFee}
              onChange={(e) =>
                setDraft({ ...draft, standardShippingFee: Number(e.target.value) || 0 })
              }
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-900/10 dark:border-white/10">
          <div>
            <label className="block text-xs font-medium mb-1">Hero Media Mode</label>
            <select
              value={draft.heroMediaMode}
              onChange={(e) =>
                setDraft({ ...draft, heroMediaMode: e.target.value as HeroMediaMode })
              }
              className={INPUT_CLASS}
            >
              <option value="showcase">Interactive Astrolabe Canvas Showcase</option>
              <option value="image">Custom Uploaded Image</option>
              <option value="video">Custom Uploaded Video Loop</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.heroImageUrl}
                onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                className="min-w-0 flex-1 min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              <label className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer">
                {uploading === 'image' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMediaUpload('image', f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Hero Video URL (MP4 / WebM)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.heroVideoUrl}
                onChange={(e) => setDraft({ ...draft, heroVideoUrl: e.target.value })}
                className="min-w-0 flex-1 min-h-[44px] rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              <label className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer">
                {uploading === 'video' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMediaUpload('video', f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Language Switcher Bar for Localized CMS Copy */}
      <div className="sticky top-16 z-20 rounded-xl border border-[#2563EB]/30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 sm:p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
            <div>
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Localized Website Content · {activeLangMeta.native} ({activeLangMeta.short})
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Switch language tabs freely — edits across EN, UK, and BE are saved together.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = editLang === opt.code;
              const customCount = opt.code === 'en' ? 0 : countOverrides(opt.code);
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setEditLang(opt.code)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'border border-slate-900/15 dark:border-white/15 bg-white/80 dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="font-mono">{opt.short}</span>
                  <span>{opt.native}</span>
                  {customCount > 0 ? (
                    <span
                      className={`ml-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#2563EB]/12 text-[#2563EB] dark:bg-[#22D3EE]/15 dark:text-[#22D3EE]'
                      }`}
                    >
                      {customCount}
                    </span>
                  ) : null}
                </button>
              );
            })}

            {editLang !== 'en' && countOverrides(editLang) > 0 ? (
              <button
                type="button"
                onClick={() => clearLanguageOverrides(editLang)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-amber-500/40 px-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset {editLang.toUpperCase()}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Location, Hours & Delivery Note */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">
          Location, Hours & Courier Note ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Location Line</label>
            <input
              type="text"
              value={activeLocalized.locationLine}
              onChange={(e) => updateLocalizedField('locationLine', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Operating Hours</label>
            <input
              type="text"
              value={activeLocalized.operatingHours}
              onChange={(e) => updateLocalizedField('operatingHours', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Service Area</label>
            <input
              type="text"
              value={activeLocalized.serviceArea}
              onChange={(e) => updateLocalizedField('serviceArea', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Payment & Courier Note</label>
            <input
              type="text"
              value={activeLocalized.paymentNote}
              onChange={(e) => updateLocalizedField('paymentNote', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      {/* Hero Copy */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">
          Hero Section Copy ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Hero Headline</label>
            <input
              type="text"
              value={activeLocalized.heroHeadline}
              onChange={(e) => updateLocalizedField('heroHeadline', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Hero Tagline / Eyebrow</label>
            <input
              type="text"
              value={activeLocalized.heroTagline}
              onChange={(e) => updateLocalizedField('heroTagline', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Hero Subtitle</label>
          <textarea
            rows={2}
            value={activeLocalized.heroSubtitle}
            onChange={(e) => updateLocalizedField('heroSubtitle', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Primary CTA Button</label>
            <input
              type="text"
              value={activeLocalized.heroPrimaryCta}
              onChange={(e) => updateLocalizedField('heroPrimaryCta', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Secondary CTA Button</label>
            <input
              type="text"
              value={activeLocalized.heroSecondaryCta}
              onChange={(e) => updateLocalizedField('heroSecondaryCta', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      {/* Advantages 01-04 */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-3">
        <h4 className="font-display text-sm font-bold">
          Key Advantages 01–04 ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeLocalized.advantages.map((adv, idx) => (
            <div
              key={adv.index}
              className="space-y-1.5 rounded-lg border border-slate-900/10 dark:border-white/10 p-3"
            >
              <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#22D3EE]">
                {adv.index}
              </span>
              <input
                type="text"
                value={adv.title}
                onChange={(e) => {
                  const next = activeLocalized.advantages.map((a, i) =>
                    i === idx ? { ...a, title: e.target.value } : a
                  );
                  updateLocalizedField('advantages', next);
                }}
                className="w-full min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={adv.description}
                onChange={(e) => {
                  const next = activeLocalized.advantages.map((a, i) =>
                    i === idx ? { ...a, description: e.target.value } : a
                  );
                  updateLocalizedField('advantages', next);
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Catalog & Calculator Headings */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">
          Catalog & Commission Calculator Copy ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Catalog Heading</label>
            <input
              type="text"
              value={activeLocalized.catalogHeading}
              onChange={(e) => updateLocalizedField('catalogHeading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Catalog Subheading</label>
            <input
              type="text"
              value={activeLocalized.catalogSubheading}
              onChange={(e) => updateLocalizedField('catalogSubheading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Calculator Heading</label>
            <input
              type="text"
              value={activeLocalized.calculatorHeading}
              onChange={(e) => updateLocalizedField('calculatorHeading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Calculator Subheading</label>
            <input
              type="text"
              value={activeLocalized.calculatorSubheading}
              onChange={(e) => updateLocalizedField('calculatorSubheading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      {/* Process Steps & Atelier Standards */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">
          Process Steps & Atelier Standards ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Process Heading</label>
            <input
              type="text"
              value={activeLocalized.processHeading}
              onChange={(e) => updateLocalizedField('processHeading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Process Subheading</label>
            <input
              type="text"
              value={activeLocalized.processSubheading}
              onChange={(e) => updateLocalizedField('processSubheading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeLocalized.processSteps.map((step, idx) => (
            <div
              key={step.step}
              className="space-y-1.5 rounded-lg border border-slate-900/10 dark:border-white/10 p-3"
            >
              <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#22D3EE]">
                Step {step.step}
              </span>
              <input
                type="text"
                value={step.title}
                onChange={(e) => {
                  const next = activeLocalized.processSteps.map((s, i) =>
                    i === idx ? { ...s, title: e.target.value } : s
                  );
                  updateLocalizedField('processSteps', next);
                }}
                className="w-full min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={step.description}
                onChange={(e) => {
                  const next = activeLocalized.processSteps.map((s, i) =>
                    i === idx ? { ...s, description: e.target.value } : s
                  );
                  updateLocalizedField('processSteps', next);
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">Standards Section Heading</label>
            <input
              type="text"
              value={activeLocalized.standardsHeading}
              onChange={(e) => updateLocalizedField('standardsHeading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeLocalized.standards.map((std, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-lg border border-slate-900/10 dark:border-white/10 p-3"
              >
                <span className="font-mono text-[11px] font-bold text-slate-500">
                  Standard 0{idx + 1}
                </span>
                <input
                  type="text"
                  value={std.title}
                  onChange={(e) => {
                    const next = activeLocalized.standards.map((s, i) =>
                      i === idx ? { ...s, title: e.target.value } : s
                    );
                    updateLocalizedField('standards', next);
                  }}
                  className="w-full min-h-[40px] rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={std.detail}
                  onChange={(e) => {
                    const next = activeLocalized.standards.map((s, i) =>
                      i === idx ? { ...s, detail: e.target.value } : s
                    );
                    updateLocalizedField('standards', next);
                  }}
                  className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-base sm:text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Order Tracker & Footer Copy */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-4 sm:p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">
          Order Tracker & Footer ({activeLangMeta.short})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Order Tracker Heading</label>
            <input
              type="text"
              value={activeLocalized.trackerHeading}
              onChange={(e) => updateLocalizedField('trackerHeading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Order Tracker Subheading</label>
            <input
              type="text"
              value={activeLocalized.trackerSubheading}
              onChange={(e) => updateLocalizedField('trackerSubheading', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Footer Tagline</label>
          <textarea
            rows={2}
            value={activeLocalized.footerTagline}
            onChange={(e) => updateLocalizedField('footerTagline', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>
      </div>
    </form>
  );
};
