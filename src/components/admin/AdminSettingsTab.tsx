import React, { useEffect, useState } from 'react';
import { Loader2, Lock, Save, Send } from 'lucide-react';
import { adminFetch } from './AdminApi.ts';
import type { TelegramConfigPublic } from '../../types.ts';

interface AdminSettingsTabProps {
  token: string;
  authMode: 'env' | 'db';
  username: string;
  onTokenRefreshed: (newToken: string, newUsername: string) => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  token,
  authMode,
  username,
  onTokenRefreshed,
}) => {
  const [tg, setTg] = useState<TelegramConfigPublic>({
    enabled: false,
    chatId: '',
    hasToken: false,
    maskedToken: '',
  });
  const [botTokenInput, setBotTokenInput] = useState('');
  const [savingTg, setSavingTg] = useState(false);
  const [testingTg, setTestingTg] = useState(false);
  const [tgMsg, setTgMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(username);
  const [newPassword, setNewPassword] = useState('');
  const [savingCreds, setSavingCreds] = useState(false);
  const [credMsg, setCredMsg] = useState('');

  useEffect(() => {
    adminFetch<TelegramConfigPublic>('/api/admin/telegram', token)
      .then(setTg)
      .catch(() => {});
  }, [token]);

  const handleSaveTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTg(true);
    setTgMsg('');
    try {
      const updated = await adminFetch<TelegramConfigPublic>('/api/admin/telegram', token, {
        method: 'PUT',
        body: JSON.stringify({
          botToken: botTokenInput.trim() || undefined,
          chatId: tg.chatId,
          enabled: tg.enabled,
        }),
      });
      setTg(updated);
      setBotTokenInput('');
      setTgMsg('Telegram configuration saved.');
    } catch (err) {
      setTgMsg(err instanceof Error ? err.message : 'Failed to save Telegram settings');
    } finally {
      setSavingTg(false);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTg(true);
    setTgMsg('');
    try {
      await adminFetch('/api/admin/telegram/test', token, { method: 'POST' });
      setTgMsg('Test notification delivered to Telegram.');
    } catch (err) {
      setTgMsg(err instanceof Error ? err.message : 'Test delivery failed');
    } finally {
      setTestingTg(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCreds(true);
    setCredMsg('');
    try {
      const res = await adminFetch<{ token: string; username: string }>(
        '/api/admin/auth/credentials',
        token,
        {
          method: 'PUT',
          body: JSON.stringify({
            currentPassword,
            newUsername: newUsername.trim(),
            newPassword,
          }),
        }
      );
      onTokenRefreshed(res.token, res.username);
      setCurrentPassword('');
      setNewPassword('');
      setCredMsg('Admin credentials updated.');
    } catch (err) {
      setCredMsg(err instanceof Error ? err.message : 'Could not update credentials');
    } finally {
      setSavingCreds(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Telegram Alerts */}
      <form
        onSubmit={handleSaveTelegram}
        className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4"
      >
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Telegram Order & Quote Alerts
        </h3>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={tg.enabled}
            onChange={(e) => setTg({ ...tg, enabled: e.target.checked })}
            className="h-4 w-4 accent-[#2563EB]"
          />
          <span>Enable automatic Telegram notifications</span>
        </label>

        <div>
          <label className="block text-xs font-medium mb-1">
            Bot Token {tg.hasToken ? `(saved: ${tg.maskedToken})` : '(not configured)'}
          </label>
          <input
            type="password"
            value={botTokenInput}
            onChange={(e) => setBotTokenInput(e.target.value)}
            placeholder={tg.hasToken ? 'Leave blank to keep existing token' : '123456:ABC-DEF...'}
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Chat ID</label>
          <input
            type="text"
            value={tg.chatId}
            onChange={(e) => setTg({ ...tg, chatId: e.target.value })}
            placeholder="-1001234567890"
            className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>

        {tgMsg ? (
          <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">{tgMsg}</p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={savingTg}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
          >
            {savingTg ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save Telegram Settings</span>
          </button>

          <button
            type="button"
            disabled={testingTg}
            onClick={handleTestTelegram}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 dark:border-white/15 px-3.5 text-xs font-semibold hover:bg-slate-900/5 dark:hover:bg-white/10 disabled:opacity-60 cursor-pointer"
          >
            {testingTg ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>Send Test Message</span>
          </button>
        </div>
      </form>

      {/* Admin Security Credentials */}
      <div className="rounded-xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-slate-900/75 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#2563EB] dark:text-[#22D3EE]" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Admin Security Credentials
          </h3>
        </div>

        {authMode === 'env' ? (
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Admin credentials are currently managed via Railway environment variables (
            <code className="font-mono text-xs">ADMIN_USERNAME</code> and{' '}
            <code className="font-mono text-xs">ADMIN_PASSWORD</code>). Update them in your
            deployment Secrets panel to rotate access.
          </p>
        ) : (
          <form onSubmit={handleUpdateCredentials} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">Current Password *</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">New Username *</label>
              <input
                type="text"
                required
                minLength={3}
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">New Password (min 8 chars) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-900/15 dark:border-white/15 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            {credMsg ? (
              <p className="text-xs font-medium text-[#2563EB] dark:text-[#22D3EE]">{credMsg}</p>
            ) : null}
            <button
              type="submit"
              disabled={savingCreds}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-[#22D3EE] px-4 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {savingCreds ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Update Credentials</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
