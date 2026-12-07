// Mensajes privados de Joan (DMs 1 a 1 y grupos privados).
// Lo usan /api/dms (las tarjetas «✉️ Privado» del panel) y la revisión
// automática (los privados que esperan respuesta van a los agentes).
//
// - Usa el token de USUARIO (SLACK_USER_TOKEN): el bot no ve los privados.
// - Una conversación «espera respuesta» si el último mensaje escrito por una
//   persona (en el chat o en un hilo; se ignoran bots y avisos del sistema)
//   es de alguien que no es Joan y Joan no le ha puesto ✅. Lo que Joan envía
//   desde una app (por ejemplo, Claude) cuenta como suyo.
import { slackFetch, getMyUserId } from './slack';

export const NEEDED_SCOPES = ['im:read', 'im:history', 'mpim:read', 'mpim:history'];
const FALLBACK_TEAM_ID = 'T06R12QDUJD';
const HISTORY_LIMIT = 20;            // mensajes recientes por conversación
const THREADS_MAX = 3;               // hilos con respuestas recientes que se leen por conversación
export const CONCURRENCY = 6;        // llamadas a Slack a la vez (como /api/thread)
const TEXT_MAX = 300;                // recorte del texto devuelto
const RETRY_WAIT_MS = 2500;          // espera antes de reintentar si Slack pide frenar

// Errores de Slack que significan «el token falta, no vale o le faltan permisos».
export const SCOPE_ERRORS = new Set([
  'missing_scope', 'not_allowed_token_type', 'no_permission',
  'not_authed', 'invalid_auth', 'token_revoked', 'token_expired', 'account_inactive',
]);

// Mensajes escritos por personas: sin subtipo, archivo compartido, respuesta
// de hilo enviada también al chat o /me. Fuera: bots, Slackbot y avisos.
const HUMAN_SUBTYPES = new Set(['thread_broadcast', 'file_share', 'me_message']);
const DONE_EMOJIS = ['white_check_mark', 'white_tick', 'ballot_box_with_check', 'heavy_check_mark', 'check', 'check_mark', 'green_check_mark', 'greentick', 'green_tick', 'tick'];

// Cachés en memoria (por instancia de Vercel)
let cachedTeamId = null;
const userNameCache = new Map();     // userId → nombre
const mpimMembersCache = new Map();  // canal → [userIds] (en un grupo privado no cambian)

export function slackErrorCode(e) {
  const msg = String((e && e.message) || e || '');
  const m = msg.match(/ failed: ([a-z_]+)/);
  if (m) return m[1];
  if (/env var not configured/.test(msg)) return 'not_authed';
  return 'unexpected';
}

export function errorDetail(e) {
  return String((e && e.message) || e || '').slice(0, 200);
}

// Ejecuta fn sobre items con como mucho `limit` a la vez. Con `deadline` o
// `stop()` deja de empezar elementos nuevos (los empezados terminan).
// Devuelve cuántos se llegaron a empezar (siempre los primeros de la lista).
export async function mapLimit(items, limit, fn, { deadline = Infinity, stop = () => false } = {}) {
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      if (stop() || Date.now() > deadline) return;
      const i = cursor++;
      await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return cursor;
}

// Si Slack contesta «ratelimited», espera un poco y reintenta una vez.
export async function withRetry(fn, deadline) {
  try {
    return await fn();
  } catch (e) {
    if (slackErrorCode(e) !== 'ratelimited' || Date.now() + RETRY_WAIT_MS > deadline) throw e;
    await new Promise(r => setTimeout(r, RETRY_WAIT_MS));
    return fn();
  }
}

function isHumanMessage(m, myId) {
  if (!m || !m.ts || !m.user) return false;
  if (m.user === 'USLACKBOT') return false;
  // Lo que Joan manda desde una app lleva bot_id, pero lo ha enviado él.
  if (m.bot_id && !(myId && m.user === myId)) return false;
  return !m.subtype || HUMAN_SUBTYPES.has(m.subtype);
}

// ¿Joan le ha puesto ✅ (o parecido) a este mensaje? Entonces ya está visto.
function ackByMe(m, myId) {
  if (!myId || !Array.isArray(m.reactions)) return false;
  return m.reactions.some(r => r && DONE_EMOJIS.includes(r.name) && Array.isArray(r.users) && r.users.includes(myId));
}

// Recorta sin dejar a medias una mención <@U…>, un enlace <…>, una entidad
// &amp; o un :emoji: (el panel los limpia después).
function trimSlackText(s, n) {
  const chars = Array.from(s);
  if (chars.length <= n) return s;
  const cut = chars.slice(0, n).join('')
    .replace(/<[^>]*$/, '')
    .replace(/&[a-z0-9#]*$/i, '')
    .replace(/:[a-z0-9_+-]*$/i, '');
  return cut.trimEnd() + '…';
}

export function messageText(m) {
  const text = String(m.text || '').trim();
  if (text) return trimSlackText(text, TEXT_MAX);
  const files = Array.isArray(m.files) ? m.files.length : 0;
  if (files > 0) return files === 1 ? '📎 Archivo adjunto' : `📎 ${files} archivos adjuntos`;
  return '(mensaje sin texto)';
}

// Igual que /api/config: auth.test con el token del bot.
export async function getTeamId() {
  if (cachedTeamId) return cachedTeamId;
  try {
    const data = await slackFetch('auth.test', {});
    if (data && data.team_id) {
      cachedTeamId = data.team_id;
      return cachedTeamId;
    }
  } catch (e) {}
  return FALLBACK_TEAM_ID;
}

// MY_USER_ID; si no está, el dueño del token de usuario.
export async function getMyId() {
  const fromEnv = getMyUserId();
  if (fromEnv) return fromEnv;
  try {
    const data = await slackFetch('auth.test', {}, { useUserToken: true });
    return data.user_id || '';
  } catch (e) {
    return '';
  }
}

// Mismo criterio que /api/users (users.info con el bot y caché en memoria).
export async function resolveNames(ids) {
  const out = {};
  const missing = [];
  for (const id of new Set(ids)) {
    if (!id) continue;
    if (userNameCache.has(id)) out[id] = userNameCache.get(id);
    else missing.push(id);
  }
  await mapLimit(missing, CONCURRENCY, async (id) => {
    try {
      const data = await slackFetch('users.info', { user: id });
      const name = data.user?.real_name || data.user?.profile?.display_name || data.user?.name || id;
      userNameCache.set(id, name);
      out[id] = name;
    } catch (e) {
      out[id] = id;
    }
  });
  return out;
}

export async function listConversations() {
  const out = [];
  let cursor;
  for (let page = 0; page < 10; page++) {
    const data = await slackFetch('conversations.list', {
      types: 'im,mpim',
      exclude_archived: true,
      limit: 200,
      ...(cursor ? { cursor } : {}),
    }, { useUserToken: true });
    for (const c of (data.channels || [])) out.push(c);
    cursor = data?.response_metadata?.next_cursor;
    if (!cursor) break;
  }
  return out;
}

// Conversaciones que se miran: DMs con personas (no Slackbot, ni Joan consigo
// mismo, ni cuentas borradas) y grupos privados.
export function dmCandidates(convs, myId) {
  return convs.filter(c => {
    if (!c || !c.id || c.is_archived) return false;
    if (c.is_im) return Boolean(c.user) && c.user !== myId && c.user !== 'USLACKBOT' && !c.is_user_deleted;
    return Boolean(c.is_mpim);
  });
}

export async function getMpimMembers(channel, myId) {
  if (mpimMembersCache.has(channel)) return mpimMembersCache.get(channel);
  try {
    const data = await slackFetch('conversations.members', { channel, limit: 100 }, { useUserToken: true });
    const ids = (Array.isArray(data.members) ? data.members : []).filter(id => id && id !== myId);
    mpimMembersCache.set(channel, ids);
    return ids;
  } catch (e) {
    return null;
  }
}

// Lee los últimos mensajes de una conversación posteriores a `since`
// (segundos), con las respuestas en hilo recientes.
// Ojo: con `oldest`, Slack devuelve los mensajes MÁS VIEJOS a partir de esa
// fecha; por eso se piden los últimos y se filtra aquí.
// Devuelve null si desde entonces no te ha escrito ninguna persona.
export async function checkConversation(conv, since, myId) {
  const data = await slackFetch('conversations.history', {
    channel: conv.id,
    limit: HISTORY_LIMIT,
  }, { useUserToken: true });
  const top = Array.isArray(data.messages) ? data.messages : [];
  const humans = top.filter(m => parseFloat(m.ts) >= since && isHumanMessage(m, myId));

  const threads = top
    .filter(m => m.reply_count > 0 && m.latest_reply && parseFloat(m.latest_reply) >= since)
    .sort((a, b) => parseFloat(b.latest_reply) - parseFloat(a.latest_reply))
    .slice(0, THREADS_MAX);
  for (const t of threads) {
    try {
      // Si Slack pide frenar, se espera y se reintenta una vez: si no, una
      // respuesta en hilo se perdería sin avisar.
      const r = await withRetry(
        () => slackFetch('conversations.replies', { channel: conv.id, ts: t.ts, limit: 100 }, { useUserToken: true }),
        Date.now() + 10000,
      );
      for (const m of (Array.isArray(r.messages) ? r.messages : [])) {
        if (m.ts === t.ts || m.subtype === 'thread_broadcast') continue; // la raíz y lo enviado también al chat ya están
        if (parseFloat(m.ts) >= since && isHumanMessage(m, myId)) humans.push({ ...m, inThread: t.ts });
      }
    } catch (e) {
      // Sin las respuestas de ese hilo se sigue con el resto.
    }
  }

  humans.sort((a, b) => parseFloat(b.ts) - parseFloat(a.ts)); // más nuevo primero
  const incoming = humans.filter(m => m.user !== myId);
  if (incoming.length === 0) return null;

  const last = humans[0];
  const lastIncoming = incoming[0];
  const waiting = last.user !== myId && !ackByMe(last, myId);
  // Desde cuándo espera: primer mensaje de la racha sin contestar.
  let waitingSinceTs = null;
  if (waiting) {
    for (const m of humans) {
      if (m.user === myId) break;
      waitingSinceTs = m.ts;
    }
  }
  return {
    channel: conv.id,
    type: conv.is_mpim ? 'mpim' : 'im',
    otherUserId: conv.is_im ? conv.user : null,
    authorIds: Array.from(new Set(incoming.map(m => m.user))),
    lastTs: last.ts,
    lastUserId: last.user,
    lastFromMe: Boolean(myId) && last.user === myId,
    lastText: messageText(last),
    lastIncomingTs: lastIncoming.ts,
    lastIncomingThreadTs: lastIncoming.inThread || null,
    lastIncomingUserId: lastIncoming.user,
    lastIncomingText: messageText(lastIncoming),
    waiting,
    waitingSinceTs,
  };
}

// Para los agentes: privados que esperan respuesta de Joan con mensajes
// desde `since` (segundos). Devuelve
// { dms: [{ channel, type, name, lastIncomingTs, lastIncomingThreadTs, lastIncomingText, ... }], checked, skipped }.
export async function scanWaitingDms(since, { budgetMs = 60000 } = {}) {
  const myId = await getMyId();
  const convs = dmCandidates(await listConversations(), myId);
  const deadline = Date.now() + budgetMs;
  const found = [];
  let checked = 0;
  let skipped = 0;
  let scopeError = null;
  const started = await mapLimit(convs, 4, async (conv) => {
    try {
      const r = await withRetry(() => checkConversation(conv, since, myId), deadline);
      checked++;
      if (r && r.waiting) found.push(r);
    } catch (e) {
      const code = slackErrorCode(e);
      if (SCOPE_ERRORS.has(code)) scopeError = scopeError || code;
      skipped++;
    }
  }, { deadline, stop: () => Boolean(scopeError) });
  skipped += convs.length - started;
  if (scopeError) throw new Error(`privados: ${scopeError}`);

  const names = await resolveNames(found.flatMap(d => [d.otherUserId, d.lastIncomingUserId]).filter(Boolean));
  const dms = found.map(d => ({
    ...d,
    name: names[d.type === 'im' ? d.otherUserId : d.lastIncomingUserId] || d.otherUserId || d.lastIncomingUserId || '',
    lastIncomingUserName: names[d.lastIncomingUserId] || d.lastIncomingUserId || '',
  }));
  return { dms, checked, skipped };
}
