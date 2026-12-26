import React, { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save, Upload } from 'lucide-react';
import { adminFetch, adminUploadFile } from './AdminApi.ts';
import type { HeroMediaMode, SiteContent } from '../../types.ts';

interface AdminCmsTabProps {
  token: string;
  content: SiteContent;
  onUpdated: (next: SiteContent) => void;
}

export const AdminCmsTab: React.FC<AdminCmsTabProps> = ({ token, content, onUpdated }) => {
  const [draft, setDraft] = useState<SiteContent>(content);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await adminFetch<SiteContent>('/api/admin/content', token, {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      onUpdated(updated);
      setMessage('Site CMS content saved and published live.');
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
      setMessage('CMS content restored to defaults.');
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

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Site CMS & Hero Media
        </h3>
        <div className="flex items-center gap-2">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="h-9 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset to Defaults</span>
            </button>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save CMS Changes</span>
          </button>
        </div>
      </div>

      {message ? (
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">{message}</p>
      ) : null}

      {/* Brand & Contacts */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">Brand, Contacts & Shipping</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Business Name</label>
            <input
              type="text"
              value={draft.businessName}
              onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Wordmark Part 1</label>
            <input
              type="text"
              value={draft.wordmarkPart1}
              onChange={(e) => setDraft({ ...draft, wordmarkPart1: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Wordmark Highlight (Part 2)</label>
            <input
              type="text"
              value={draft.wordmarkPart2}
              onChange={(e) => setDraft({ ...draft, wordmarkPart2: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Operating Hours</label>
            <input
              type="text"
              value={draft.operatingHours}
              onChange={(e) => setDraft({ ...draft, operatingHours: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Social URL</label>
            <input
              type="url"
              value={draft.socialUrl}
              onChange={(e) => setDraft({ ...draft, socialUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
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
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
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
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Payment & Courier Note</label>
          <input
            type="text"
            value={draft.paymentNote}
            onChange={(e) => setDraft({ ...draft, paymentNote: e.target.value })}
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Hero Copy & Media Mode */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">Hero Copy & Visual Centerpiece Mode</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Hero Headline</label>
            <input
              type="text"
              value={draft.heroHeadline}
              onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Hero Media Mode</label>
            <select
              value={draft.heroMediaMode}
              onChange={(e) =>
                setDraft({ ...draft, heroMediaMode: e.target.value as HeroMediaMode })
              }
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="showcase">Interactive Astrolabe Canvas Showcase</option>
              <option value="image">Custom Uploaded Image</option>
              <option value="video">Custom Uploaded Video Loop</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Hero Subtitle</label>
          <textarea
            rows={2}
            value={draft.heroSubtitle}
            onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Hero Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.heroImageUrl}
                onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                className="flex-1 rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer">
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
            <label className="block text-xs font-medium mb-1">Hero Video URL (MP4 / WebM, max 25 MB)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.heroVideoUrl}
                onChange={(e) => setDraft({ ...draft, heroVideoUrl: e.target.value })}
                className="flex-1 rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
              />
              <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3 text-xs font-semibold cursor-pointer">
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

      {/* Advantages 01-04 */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-3">
        <h4 className="font-display text-sm font-bold">Key Advantages (01–04)</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {draft.advantages.map((adv, idx) => (
            <div key={adv.index} className="space-y-1.5 rounded-lg border border-slate-900/10 dark:border-white/10 p-3">
              <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#22D3EE]">
                {adv.index}
              </span>
              <input
                type="text"
                value={adv.title}
                onChange={(e) => {
                  const next = draft.advantages.map((a, i) =>
                    i === idx ? { ...a, title: e.target.value } : a
                  );
                  setDraft({ ...draft, advantages: next });
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={adv.description}
                onChange={(e) => {
                  const next = draft.advantages.map((a, i) =>
                    i === idx ? { ...a, description: e.target.value } : a
                  );
                  setDraft({ ...draft, advantages: next });
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Process Steps & Tracker Copy */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4">
        <h4 className="font-display text-sm font-bold">Process Steps & Order Tracker Copy</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {draft.processSteps.map((step, idx) => (
            <div key={step.step} className="space-y-1.5 rounded-lg border border-slate-900/10 dark:border-white/10 p-3">
              <span className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#22D3EE]">
                Step {step.step}
              </span>
              <input
                type="text"
                value={step.title}
                onChange={(e) => {
                  const next = draft.processSteps.map((s, i) =>
                    i === idx ? { ...s, title: e.target.value } : s
                  );
                  setDraft({ ...draft, processSteps: next });
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={step.description}
                onChange={(e) => {
                  const next = draft.processSteps.map((s, i) =>
                    i === idx ? { ...s, description: e.target.value } : s
                  );
                  setDraft({ ...draft, processSteps: next });
                }}
                className="w-full rounded border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Order Tracker Heading</label>
            <input
              type="text"
              value={draft.trackerHeading}
              onChange={(e) => setDraft({ ...draft, trackerHeading: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Order Tracker Subheading</label>
            <input
              type="text"
              value={draft.trackerSubheading}
              onChange={(e) => setDraft({ ...draft, trackerSubheading: e.target.value })}
              className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
