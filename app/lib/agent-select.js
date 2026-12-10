// Qué hilos van a los agentes. Son funciones puras (sin Slack ni KV) para que
// el botón del panel (app/page.js) y la revisión automática (app/lib/sweep.js)
// usen exactamente el mismo criterio.

export const MAX_AGENT_CASES = 15;
// Avisos respondidos: solo si la respuesta es de los últimos 7 días.
export const AVISO_RESPONDIDO_DAYS = 7;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

// Mensajes de Slack tal cual (bot_id, subtype) o ya resumidos por las rutas
// /api/messages y /api/thread (bot).
const isBot = m => Boolean(m && (m.bot || m.bot_id || m.subtype === 'bot_message'));

// ¿Es un aviso de un bot (p. ej. «⚠️ Cuota atrasada» del Asistente de ICO) al
// que ya ha contestado una persona del equipo que no es Joan? Según el manual,
// casi siempre queda algo por hacer: «No es Impago» o «Closer trabajando», el
// follow-up al closer, Hecho… La IA lo suele clasificar «en curso» (el closer
// lo lleva) y antes no llegaba a los agentes.
// Caso real (10-dic-2026): Oscar, «Me pongo en contacto» de Alex.
export function isAvisoRespondido(root, replies, myId) {
  if (!isBot(root) || !Array.isArray(replies) || replies.length === 0) return false;
  const last = replies[replies.length - 1] || {};
  return !isBot(last) && Boolean(last.user) && last.user !== myId;
}

// Qué hilos se mandan a los agentes:
// - Los que la IA marca como «te espera a ti» (ESPERA_JOAN) y los de «Espera mi
//   respuesta» (mencionan a Joan y aún no ha contestado). No se repiten en 20 h
//   si no hay mensajes nuevos.
// - Los avisos de un bot que ya ha contestado alguien del equipo
//   (avisoRespondido), con la respuesta de los últimos 7 días, diga lo que diga
//   la IA (desde el 10-dic). Van una vez por cada respuesta nueva; si aquel
//   envío no devolvió nota (se quedó en «trabajando»), se repite pasadas 20 h.
// Nunca privados, hechos ni archivados. Primero los ESPERA_JOAN, luego los más
// recientes. Como mucho 15.
// cases: [{ id, isDm, waitingForMe, avisoRespondido, lastMessageTs (segundos) }], stateCases: estado KV.
export function selectForAgents(cases, stateCases, now = Date.now()) {
  return cases.filter(c => {
    if (c.isDm) return false;
    const s = stateCases[c.id] || {};
    const st = s.status || 'todo';
    if (s.archived || st === 'done') return false;
    const lastMsgMs = c.lastMessageTs ? parseFloat(c.lastMessageTs) * 1000 : 0;
    // agentAt se pone al lanzar: ¿los agentes ya lo vieron después del último mensaje?
    const seen = Boolean(s.agentAt) && lastMsgMs <= s.agentAt;
    const seenRecently = seen && now - s.agentAt < 20 * HOUR_MS;
    if (c.avisoRespondido && now - lastMsgMs < AVISO_RESPONDIDO_DAYS * DAY_MS) {
      if (!seen) return true;
      if (s.agentStatus === 'working' && !seenRecently) return true;
    }
    if (s.aiVerdict !== 'ESPERA_JOAN' && !c.waitingForMe) return false;
    return !seenRecently;
  }).sort((a, b) => {
    const ea = (stateCases[a.id] || {}).aiVerdict === 'ESPERA_JOAN' ? 1 : 0;
    const eb = (stateCases[b.id] || {}).aiVerdict === 'ESPERA_JOAN' ? 1 : 0;
    if (ea !== eb) return eb - ea;
    return (b.lastMessageTs || 0) - (a.lastMessageTs || 0);
  }).slice(0, MAX_AGENT_CASES);
}
