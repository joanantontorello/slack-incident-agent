import { NextResponse } from 'next/server';
import { slackFetch, getActiveChannels } from '../../lib/slack';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const url = new URL(request.url);
  const days = parseInt(url.searchParams.get('days') || '14', 10);
  const oldest = Math.floor(Date.now() / 1000 - days * 86400);

  const channels = await getActiveChannels();
  if (channels.length === 0) {
    return NextResponse.json({ error: 'No hay canales configurados (ni KV ni SLACK_CHANNELS)' }, { status: 500 });
  }

  const results = await Promise.all(channels.map(async (ch) => {
    try {
      // Canales de avisos: 31 días, para que entren los avisos mensuales.
      const chOldest = ch.filter === 'avisos' ? Math.min(oldest, Math.floor(Date.now() / 1000 - 31 * 86400)) : oldest;
      const data = await slackFetch('conversations.history', {
        channel: ch.id,
        oldest: String(chOldest),
        limit: 100,
      });
      return {
        channel: ch.id,
        filter: ch.filter,
        messages: (data.messages || []).map(m => ({
          ts: m.ts,
          user: m.user || m.bot_id || 'unknown',
          bot: Boolean(m.bot_id),
          username: m.username || null,
          text: m.text || '',
          reply_count: m.reply_count || 0,
          reactions: (m.reactions || []).map(r => ({ name: r.name, count: r.count, users: r.users || [] })),
          subtype: m.subtype || null,
        })),
      };
    } catch (e) {
      // Canal sin permiso / no in channel — devolvemos vacío para no romper la app
      return {
        channel: ch.id,
        filter: ch.filter,
        messages: [],
        slackError: String(e.message || e),
      };
    }
  }));
  return NextResponse.json({ channels: results }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
