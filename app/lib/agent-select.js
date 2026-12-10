// Qué hilos van a los agentes. Son funciones puras (sin Slack ni KV) para que
// el botón del panel (app/page.js) y la revisión automática (app/lib/sweep.js)
// usen exactamente el mismo criterio.

export const MAX_AGENT_CASES = 15;
// Avisos respondidos: solo si la respuesta es de los últimos 7 días.
export const AVISO_RESPONDIDO_DAYS = 7;
// «En progreso» ya revisadas: vuelven a los agentes pasados 3 días aunque no
// haya mensajes nuevos (el manual pedía a Joan mirarlas cada 2-3 días): pueden
// haberse resuelto por otro lado (pago registrado, accesos ya dados…).
export const EN_PROGRESO_REPASO_DAYS = 3;
// «Por revisar» de hace más de 14 días (fuera de la ventana normal del panel)
// que los agentes no han visto nunca: van una vez, a ver si se pueden cerrar.
export const POR_REVISAR_ANTIGUA_DAYS = 14;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
// Un hilo ya mandado no se repite en 20 h salvo que haya mensajes nuevos. Si
// aquel envío no devolvió nota (se quedó en «trabajando», p. ej. por el límite
// de uso), pasadas las 20 h se da por perdido y se puede volver a mandar.
const LOCK_MS = 20 * HOUR_MS;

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

// Por qué va un hilo a los agentes (va en el bloque como «motivo=…»), de más a
// menos prioridad:
// - espera_joan: la IA lo marca como «te espera a ti» (⚡ Tú).
// - espera_respuesta: «Espera mi respuesta» (mencionan a Joan y no ha contestado).
// - aviso_respondido: aviso de un bot que ya ha contestado alguien del equipo,
//   con la respuesta de los últimos 7 días, diga lo que diga la IA (10-dic).
// - en_progreso: tarjeta en «En progreso» que los agentes no han visto nunca o
//   que tiene mensajes nuevos desde su última revisión (Joan, 10-dic: «se
//   quedan ahí acumuladas… déjame lo que opina el agente»).
// - por_revisar_antigua: tarjeta en «Por revisar» de hace más de 14 días que
//   los agentes no han visto nunca.
// - en_progreso_repaso: tarjeta en «En progreso» ya revisada, sin mensajes
//   nuevos, cuya última revisión es de hace más de 3 días.
// Nunca privados, hechos, archivados ni los que Joan ya marcó con ✅ en Slack.
const RANK = {
  espera_joan: 0,
  espera_respuesta: 1,
  aviso_respondido: 1,
  en_progreso: 2,
  por_revisar_antigua: 3,
  en_progreso_repaso: 4,
};
export const AGENT_REASONS = Object.keys(RANK);

// c: { id, isDm, checkedByMe, waitingForMe, avisoRespondido, ts, lastMessageTs (segundos) }
// s: estado KV de la tarjeta. Devuelve el motivo o null si no va.
export function agentReason(c, s = {}, now = Date.now()) {
  if (!c || c.isDm || c.checkedByMe) return null;
  const st = s.status || 'todo';
  if (s.archived || st === 'done') return null;
  const lastMsgMs = c.lastMessageTs ? parseFloat(c.lastMessageTs) * 1000 : 0;
  const rootMs = c.ts ? parseFloat(c.ts) * 1000 : lastMsgMs;
  // agentAt se pone al lanzar: ¿los agentes ya lo vieron después del último mensaje?
  const seen = Boolean(s.agentAt) && lastMsgMs <= s.agentAt;
  const seenRecently = seen && now - s.agentAt < LOCK_MS;
  const working = s.agentStatus === 'working' && Boolean(s.agentAt);
  const inFlight = working && now - s.agentAt < LOCK_MS;
  const lost = working && !inFlight;

  if (s.aiVerdict === 'ESPERA_JOAN' && !seenRecently) return 'espera_joan';
  if (c.waitingForMe && !seenRecently) return 'espera_respuesta';
  if (c.avisoRespondido && now - lastMsgMs < AVISO_RESPONDIDO_DAYS * DAY_MS && (!seen || lost)) return 'aviso_respondido';

  // Lo acumulado: nunca mientras un envío está en marcha.
  if (inFlight) return null;
  if (st === 'doing') {
    if (!seen || lost) return 'en_progreso';
    return now - s.agentAt >= EN_PROGRESO_REPASO_DAYS * DAY_MS ? 'en_progreso_repaso' : null;
  }
  if (rootMs && now - rootMs >= POR_REVISAR_ANTIGUA_DAYS * DAY_MS && (!seen || lost)) return 'por_revisar_antigua';
  return null;
}

// Todos los hilos que irían a los agentes, en orden, con su motivo
// (agentReason). Lo urgente (ESPERA_JOAN, espera respuesta, avisos
// respondidos), lo más reciente primero; lo acumulado, lo más antiguo primero.
export function rankForAgents(cases, stateCases, now = Date.now()) {
  return (Array.isArray(cases) ? cases : [])
    .map(c => {
      const reason = agentReason(c, (stateCases || {})[c && c.id] || {}, now);
      return reason ? { ...c, agentReason: reason } : null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      const ra = RANK[a.agentReason], rb = RANK[b.agentReason];
      if (ra !== rb) return ra - rb;
      if (ra <= 1) return (parseFloat(b.lastMessageTs) || 0) - (parseFloat(a.lastMessageTs) || 0);
      return (parseFloat(a.ts) || 0) - (parseFloat(b.ts) || 0);
    });
}

// Los que van en este envío: como mucho 15. Pulsando el botón otra vez (o en
// la revisión de las 16:00) salen los siguientes.
export function selectForAgents(cases, stateCases, now = Date.now()) {
  return rankForAgents(cases, stateCases, now).slice(0, MAX_AGENT_CASES);
}

// Resumen para la prueba sin lanzar nada (/api/cron/revision?dry=1): cuántos
// hilos esperan a los agentes, cuántos envíos de 15 hacen falta y cuántas
// tarjetas hay en «En progreso», por antigüedad (días desde el primer mensaje
// del hilo, como en la tarjeta). Las de «En progreso» se cuentan desde el
// estado guardado, aunque Slack no haya dejado cargar alguna (sinCargar).
export function agentQueueStats(cases, stateCases, now = Date.now()) {
  const sc = stateCases || {};
  const list = Array.isArray(cases) ? cases : [];
  const queue = rankForAgents(list, sc, now);
  const porMotivo = {};
  for (const c of queue) porMotivo[c.agentReason] = (porMotivo[c.agentReason] || 0) + 1;
  const ageDays = ts => (ts ? (now - parseFloat(ts) * 1000) / DAY_MS : 0);
  const loaded = new Set(list.map(c => c.id));
  const doing = Object.entries(sc).filter(([id, s]) => !id.startsWith('dm:') && s && s.status === 'doing' && !s.archived);
  const doingAges = doing.map(([id]) => ageDays(id.slice(id.indexOf('-') + 1)));
  const todo = list.filter(c => {
    const s = sc[c.id] || {};
    return !c.isDm && !c.checkedByMe && !s.archived && (s.status || 'todo') === 'todo';
  });
  const todoAges = todo.map(c => ageDays(c.ts));
  const over = (ages, d) => ages.filter(a => a > d).length;
  return {
    cola: queue.length,
    enviosDe15: Math.ceil(queue.length / MAX_AGENT_CASES),
    porMotivo,
    enProgreso: {
      total: doing.length,
      mas30: over(doingAges, 30),
      mas90: over(doingAges, 90),
      mas120: over(doingAges, 120),
      nuncaRevisadas: doing.filter(([, s]) => !s.agentAt).length,
      sinCargar: doing.filter(([id]) => !loaded.has(id)).length,
    },
    porRevisar: {
      total: todo.length,
      mas14: over(todoAges, 14),
      mas30: over(todoAges, 30),
      mas90: over(todoAges, 90),
    },
  };
}
