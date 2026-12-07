import { NextResponse } from 'next/server';
import { hasUserToken, slackFetch } from '../../lib/slack';
import { isKvEnabled, getDmSince, initDmSince } from '../../lib/kv';
import {
  NEEDED_SCOPES, SCOPE_ERRORS, CONCURRENCY, slackErrorCode, errorDetail, mapLimit, withRetry,
  getTeamId, getMyId, resolveNames, listConversations, dmCandidates, getMpimMembers, checkConversation,
} from '../../lib/dms';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const maxDuration = 60;

// GET /api/dms → mensajes privados nuevos de Joan (DMs 1 a 1 y grupos
// privados) desde que se activó la función. La lectura está en lib/dms.js.
//
// - Fecha de activación: se guarda en KV («pipeline-dm-since») la primera
//   vez que el panel consigue leer los privados. Sin KV → últimos 7 días.
// - Una conversación «espera respuesta» si el último mensaje escrito por una
//   persona (en el chat o en un hilo) es de alguien que no es MY_USER_ID y
//   Joan no le ha puesto ✅. Si después contesta Joan, deja de esperar.
// - Nunca devuelve 500. Sin token o sin permisos →
//   { dms: [], error: 'missing_scope', needed: [...] } con status 200.
//
// Respuesta normal:
// { dms: [{ channel, type: 'im'|'mpim', userId, userName, members: [{id, name}],
//           lastText, lastTs, lastUserId, lastUserName, lastFromMe,
//           lastIncomingText, lastIncomingTs, lastIncomingThreadTs, lastIncomingUserId,
//           lastIncomingUserName, waiting, waitingSinceTs, link }],
//   since, sinceSource: 'kv'|'fallback-7d', teamId, checked, skipped, partial }

const FALLBACK_DAYS = 7;
const SCAN_BUDGET_MS = 40000;        // pasado este tiempo no se empiezan conversaciones nuevas
const STALE_OK_MS = 30 * 60 * 1000;  // si una conversación no se puede leer, vale el dato de <30 min

const lastKnown = new Map();         // canal → { at, since, result } último resultado bueno
let inflight = null;                 // peticiones simultáneas comparten el mismo barrido

function missingScope(detail) {
  return { dms: [], error: 'missing_scope', needed: NEEDED_SCOPES, detail };
}

async function scan() {
  if (!hasUserToken()) return missingScope('no_user_token');

  // 1) Fecha de activación
  const now = Math.floor(Date.now() / 1000);
  let since = now - FALLBACK_DAYS * 86400;
  let sinceSource = 'fallback-7d';
  let saveSince = false;
  if (isKvEnabled()) {
    try {
      const stored = await getDmSince();
      sinceSource = 'kv';
      if (stored) {
        since = stored;
      } else {
        since = now; // primera vez: solo lo que llegue a partir de ahora
        saveSince = true;
      }
    } catch (e) {
      // KV no responde → seguimos con los últimos 7 días.
      since = now - FALLBACK_DAYS * 86400;
      sinceSource = 'fallback-7d';
    }
  }

  // 2) Lista de conversaciones privadas
  let convs;
  try {
    convs = await listConversations();
  } catch (e) {
    const code = slackErrorCode(e);
    if (SCOPE_ERRORS.has(code)) return missingScope(code);
    return { dms: [], error: code, detail: errorDetail(e) };
  }

  const myId = await getMyId();
  const candidates = dmCandidates(convs, myId);

  // 3) Historial reciente de cada una, con concurrencia limitada
  const deadline = Date.now() + SCAN_BUDGET_MS;
  let scopeError = null;
  let checked = 0;
  let skipped = 0;
  const found = [];
  const useLastKnown = (conv) => {
    const prev = lastKnown.get(conv.id);
    if (prev && prev.since === since && Date.now() - prev.at < STALE_OK_MS) {
      if (prev.result) found.push(prev.result);
      return true;
    }
    return false;
  };

  const started = await mapLimit(candidates, CONCURRENCY, async (conv) => {
    try {
      const result = await withRetry(() => checkConversation(conv, since, myId), deadline);
      checked++;
      lastKnown.set(conv.id, { at: Date.now(), since, result });
      if (result) found.push(result);
    } catch (e) {
      const code = slackErrorCode(e);
      if (SCOPE_ERRORS.has(code)) {
        scopeError = scopeError || code;
        return;
      }
      if (!useLastKnown(conv)) skipped++;
    }
  }, { deadline, stop: () => Boolean(scopeError) });

  if (scopeError) return missingScope(scopeError);

  // Las que no dio tiempo a mirar: último dato conocido, si lo hay.
  for (const conv of candidates.slice(started)) {
    if (!useLastKnown(conv)) skipped++;
  }

  // 4) Primera lectura buena → se fija la fecha de activación en KV
  if (saveSince && (checked > 0 || candidates.length === 0)) {
    try { await initDmSince(since); } catch (e) {}
  }

  // 5) Miembros de los grupos y nombres
  const mpimMembers = new Map();
  await mapLimit(found.filter(d => d.type === 'mpim'), CONCURRENCY, async (d) => {
    const ids = await getMpimMembers(d.channel, myId);
    mpimMembers.set(d.channel, ids && ids.length > 0 ? ids : d.authorIds);
  });
  const memberIdsOf = (d) => (d.type === 'mpim' ? (mpimMembers.get(d.channel) || d.authorIds) : [d.otherUserId]);
  const ids = [];
  for (const d of found) {
    ids.push(...memberIdsOf(d), d.lastUserId, d.lastIncomingUserId);
  }
  const names = await resolveNames(ids.filter(Boolean));
  const nameOf = (id) => names[id] || id;

  // 6) Respuesta
  const teamId = await getTeamId();
  const dms = found.map(d => {
    const userId = d.type === 'im' ? d.otherUserId : d.lastIncomingUserId;
    return {
      channel: d.channel,
      type: d.type,
      userId,
      userName: nameOf(userId),
      members: memberIdsOf(d).filter(Boolean).map(id => ({ id, name: nameOf(id) })),
      lastText: d.lastText,
      lastTs: d.lastTs,
      lastUserId: d.lastUserId,
      lastUserName: nameOf(d.lastUserId),
      lastFromMe: d.lastFromMe,
      lastIncomingText: d.lastIncomingText,
      lastIncomingTs: d.lastIncomingTs,
      lastIncomingThreadTs: d.lastIncomingThreadTs,
      lastIncomingUserId: d.lastIncomingUserId,
      lastIncomingUserName: nameOf(d.lastIncomingUserId),
      waiting: d.waiting,
      waitingSinceTs: d.waitingSinceTs,
      link: `https://app.slack.com/client/${teamId}/${d.channel}`,
    };
  }).sort((a, b) => parseFloat(b.lastTs) - parseFloat(a.lastTs));

  return { dms, since, sinceSource, teamId, checked, skipped, partial: skipped > 0 };
}

// Solo pueden ver los privados de Joan las cuentas del panel definidas en
// las variables de entorno (las «de sistema»), o las que se pongan en
// DM_VIEWERS (separadas por comas). Los usuarios añadidos desde /admin no.
function envUsers() {
  const multi = process.env.BASIC_AUTH_USERS;
  if (multi) {
    return multi.split(',').map(s => s.trim()).filter(Boolean)
      .map(pair => pair.slice(0, pair.indexOf(':'))).filter(Boolean);
  }
  const u = process.env.BASIC_AUTH_USER;
  return u ? [u] : [];
}

function allowedViewers() {
  const raw = process.env.DM_VIEWERS;
  if (raw) return raw.split(',').map(s => s.trim()).filter(Boolean);
  return envUsers();
}

function currentUser(request) {
  try {
    const cookie = request.cookies.get('pipeline_auth')?.value;
    if (cookie) {
      const d = Buffer.from(cookie, 'base64').toString('utf-8');
      return d.slice(0, d.indexOf(':'));
    }
    const [scheme, enc] = (request.headers.get('authorization') || '').split(' ');
    if (scheme === 'Basic' && enc) {
      const d = Buffer.from(enc, 'base64').toString('utf-8');
      return d.slice(0, d.indexOf(':'));
    }
  } catch (e) {}
  return '';
}

export async function GET(request) {
  const viewers = allowedViewers();
  if (viewers.length > 0) {
    const user = currentUser(request);
    if (!user || !viewers.includes(user)) {
      return NextResponse.json({ dms: [], hidden: true }, {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
  }
  // TEMPORAL (7-dic-2026): diagnóstico de un privado concreto. Se quita al acabar.
  const debugChannel = new URL(request.url).searchParams.get('debugChannel');
  if (debugChannel) {
    const out = { debugChannel };
    try {
      const myId = await getMyId();
      const convs = await listConversations();
      const conv = convs.find(c => c.id === debugChannel);
      out.total = convs.length;
      out.inList = Boolean(conv);
      out.conv = conv ? { is_im: conv.is_im, is_mpim: conv.is_mpim, user: conv.user, is_user_deleted: conv.is_user_deleted, is_archived: conv.is_archived } : null;
      out.candidate = Boolean(conv && dmCandidates([conv], myId).length);
      const h = await slackFetch('conversations.history', { channel: debugChannel, limit: 6 }, { useUserToken: true });
      out.msgs = (h.messages || []).map(m => ({ ts: m.ts, user: m.user, subtype: m.subtype, bot_id: m.bot_id, reply_count: m.reply_count, latest_reply: m.latest_reply, reactions: (m.reactions || []).map(r => r.name), text: String(m.text || '').slice(0, 30) }));
      const since = (await getDmSince().catch(() => 0)) || Math.floor(Date.now() / 1000 - FALLBACK_DAYS * 86400);
      out.since = since;
      out.result = conv ? await checkConversation(conv, since, myId) : null;
    } catch (e) { out.error = errorDetail(e); }
    return NextResponse.json(out, { headers: { 'Cache-Control': 'no-store' } });
  }
  if (!inflight) {
    inflight = scan()
      .catch(e => ({ dms: [], error: 'unexpected', detail: errorDetail(e) }))
      .finally(() => { inflight = null; });
  }
  const body = await inflight;
  return NextResponse.json(body, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
