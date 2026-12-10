import { NextResponse } from 'next/server';
import { slackFetch } from '../../lib/slack';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const maxDuration = 30;

// La ventana de un hilo pide ?retry=1: si Slack dice que vamos demasiado
// rápido (ratelimited, típico justo después de que el panel lea todos los
// hilos de golpe), se espera y se reintenta hasta 2 veces. Las lecturas en
// bloque del panel no lo piden, para no atascarse.
const RETRY_WAITS_MS = [2500, 4000];

async function fetchReplies(channel, ts, retry) {
  for (let i = 0; ; i++) {
    try {
      return await slackFetch('conversations.replies', { channel, ts, limit: 200 });
    } catch (e) {
      const rateLimited = /failed: ratelimited/.test(String((e && e.message) || e));
      if (!retry || !rateLimited || i >= RETRY_WAITS_MS.length) throw e;
      await new Promise(r => setTimeout(r, RETRY_WAITS_MS[i]));
    }
  }
}

export async function GET(request) {
  const url = new URL(request.url);
  const channel = url.searchParams.get('channel');
  const ts = url.searchParams.get('ts');
  const retry = url.searchParams.get('retry') === '1';
  if (!channel || !ts) {
    return NextResponse.json({ error: 'channel and ts required' }, { status: 400 });
  }

  try {
    const data = await fetchReplies(channel, ts, retry);
    return NextResponse.json({
      messages: (data.messages || []).map(m => ({
        ts: m.ts,
        user: m.user || m.bot_id || 'unknown',
        // Los avisos de un bot (Asistente de ICO) traen también `user`: sin esto no se distinguen de una persona.
        bot: Boolean(m.bot_id),
        username: m.username || null,
        text: m.text || '',
        reactions: (m.reactions || []).map(r => ({ name: r.name, count: r.count, users: r.users || [] })),
      })),
    }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (e) {
    // Algunos hilos pueden no estar accesibles (thread_not_found, not_in_channel, etc.)
    // Devolvemos lista vacía con info de error para no romper el frontend.
    return NextResponse.json({
      messages: [],
      slackError: String(e.message || e),
    }, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
