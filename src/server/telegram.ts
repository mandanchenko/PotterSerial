import { db } from './db.ts';
import type { TelegramConfigPublic } from '../types.ts';

interface TelegramRow {
  bot_token: string;
  chat_id: string;
  enabled: number;
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function maskToken(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 10) return '••••••••';
  return `${trimmed.slice(0, 6)}••••••${trimmed.slice(-4)}`;
}

export function getTelegramConfigRow(): TelegramRow {
  const row = db
    .prepare('SELECT bot_token, chat_id, enabled FROM telegram_config WHERE id = 1')
    .get() as TelegramRow | undefined;
  return row || { bot_token: '', chat_id: '', enabled: 0 };
}

export function getTelegramConfigPublic(): TelegramConfigPublic {
  const row = getTelegramConfigRow();
  return {
    enabled: Boolean(row.enabled),
    chatId: row.chat_id,
    hasToken: row.bot_token.trim().length > 0,
    maskedToken: maskToken(row.bot_token),
  };
}

export function updateTelegramConfig(params: {
  botToken?: string;
  chatId: string;
  enabled: boolean;
}): TelegramConfigPublic {
  const existing = getTelegramConfigRow();
  const nextToken =
    typeof params.botToken === 'string' && params.botToken.trim().length > 0
      ? params.botToken.trim()
      : existing.bot_token;
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE telegram_config SET bot_token = ?, chat_id = ?, enabled = ?, updated_at = ? WHERE id = 1'
  ).run(nextToken, params.chatId.trim(), params.enabled ? 1 : 0, now);

  return getTelegramConfigPublic();
}

export async function sendTelegramHtml(
  htmlMessage: string,
  options?: { force?: boolean }
): Promise<{ sent: boolean; error?: string }> {
  const cfg = getTelegramConfigRow();
  if (!options?.force && !cfg.enabled) {
    return { sent: false };
  }
  const token = cfg.bot_token.trim();
  const chatId = cfg.chat_id.trim();
  if (!token || !chatId) {
    return { sent: false, error: 'Telegram bot token or chat ID is not configured.' };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlMessage,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return { sent: false, error: `Telegram API responded with ${response.status}: ${text.slice(0, 180)}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Failed to reach Telegram API',
    };
  }
}
