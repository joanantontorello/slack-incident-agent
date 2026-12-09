'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

const STORAGE_KEY = 'pipeline_incidencias_v1';

// Emojis Slack más usados → unicode. Para los que no estén, se deja `:name:`.
const EMOJI_MAP = {
  '+1': '👍', '-1': '👎', thumbsup: '👍', thumbsdown: '👎', ok_hand: '👌',
  wave: '👋', clap: '👏', pray: '🙏', muscle: '💪', point_up: '☝️', point_down: '👇',
  point_right: '👉', point_left: '👈', raised_hands: '🙌',
  white_check_mark: '✅', heavy_check_mark: '✔️', check: '✅', ballot_box_with_check: '☑️',
  x: '❌', negative_squared_cross_mark: '❎', warning: '⚠️', no_entry: '⛔', no_entry_sign: '🚫',
  fire: '🔥', sparkles: '✨', star: '⭐', star2: '🌟', boom: '💥', zap: '⚡',
  eyes: '👀', thinking_face: '🤔', face_with_monocle: '🧐', scream: '😱', sunglasses: '😎',
  smile: '😄', smiley: '😃', grin: '😁', laughing: '😆', joy: '😂', rofl: '🤣',
  slightly_smiling_face: '🙂', wink: '😉', heart_eyes: '😍', kissing_heart: '😘',
  blush: '😊', innocent: '😇', cry: '😢', sob: '😭', sweat: '😓', sweat_smile: '😅',
  disappointed: '😞', confused: '😕', neutral_face: '😐', expressionless: '😑',
  tada: '🎉', confetti_ball: '🎊', rocket: '🚀', bulb: '💡', mag: '🔍', mag_right: '🔎',
  bell: '🔔', no_bell: '🔕', calendar: '📅', date: '📆', clock1: '🕐', alarm_clock: '⏰',
  phone: '📞', telephone_receiver: '📞', email: '📧', envelope: '✉️', love_letter: '💌',
  moneybag: '💰', money_with_wings: '💸', dollar: '💵', euro: '💶', credit_card: '💳',
  chart_with_upwards_trend: '📈', chart_with_downwards_trend: '📉', bar_chart: '📊',
  heart: '❤️', broken_heart: '💔', orange_heart: '🧡', yellow_heart: '💛',
  green_heart: '💚', blue_heart: '💙', purple_heart: '💜', black_heart: '🖤',
  question: '❓', exclamation: '❗', grey_question: '❔', grey_exclamation: '❕',
  pushpin: '📌', round_pushpin: '📍', paperclip: '📎', link: '🔗', lock: '🔒', unlock: '🔓', key: '🔑',
  white_circle: '⚪', black_circle: '⚫', red_circle: '🔴', large_blue_circle: '🔵',
  large_orange_circle: '🟠', large_yellow_circle: '🟡', large_green_circle: '🟢', large_purple_circle: '🟣',
  arrow_right: '➡️', arrow_left: '⬅️', arrow_up: '⬆️', arrow_down: '⬇️',
  arrow_up_small: '🔼', arrow_down_small: '🔽', back: '🔙', soon: '🔜',
  hourglass: '⌛', hourglass_flowing_sand: '⏳', stopwatch: '⏱️',
  raising_hand: '🙋', man_raising_hand: '🙋‍♂️', woman_raising_hand: '🙋‍♀️',
  bow: '🙇', man_bowing: '🙇‍♂️', woman_bowing: '🙇‍♀️',
  handshake: '🤝', writing_hand: '✍️', speech_balloon: '💬', thought_balloon: '💭',
  hammer: '🔨', wrench: '🔧', gear: '⚙️', construction: '🚧',
  computer: '💻', desktop_computer: '🖥️', iphone: '📱', headphones: '🎧',
  page_facing_up: '📄', page_with_curl: '📃', clipboard: '📋', notebook: '📓', books: '📚',
  memo: '📝', pencil: '✏️', pencil2: '✏️', closed_book: '📕', green_book: '📗', blue_book: '📘',
  package: '📦', gift: '🎁', shopping_cart: '🛒', truck: '🚚',
  trophy: '🏆', medal: '🏅', '100': '💯', first_place_medal: '🥇',
  hand: '✋', wave_tone: '👋', skin: '👌',
  recycle: '♻️', repeat: '🔁', repeat_one: '🔂', refresh: '🔄',
  new: '🆕', ok: '🆗', top: '🔝', up: '🆙', cool: '🆒', free: '🆓',
  bangbang: '‼️', interrobang: '⁉️', v: '✌️', crossed_fingers: '🤞',
  writing_hand_tone: '✍️', memo_pad: '📝', ledger: '📒', notebook_with_decorative_cover: '📔',
  card_index: '📇', card_file_box: '🗃️', file_folder: '📁', open_file_folder: '📂',
  bookmark_tabs: '📑', spiral_notepad: '🗒️', dart: '🎯', chart: '💹', money_mouth_face: '🤑',
  green_apple: '🍏', apple: '🍎', hearts: '♥️', spades: '♠️', diamonds: '♦️', clubs: '♣️',
  // Flechas y controles de reproducción
  arrow_forward: '▶️', arrow_backward: '◀️', fast_forward: '⏩', rewind: '⏪',
  arrow_double_up: '⏫', arrow_double_down: '⏬', play_pause: '⏯️', pause_button: '⏸️',
  stop_button: '⏹️', record_button: '⏺️', eject_button: '⏏️', next_track_button: '⏭️',
  previous_track_button: '⏮️', arrow_up_down: '↕️', left_right_arrow: '↔️',
  arrow_upper_left: '↖️', arrow_upper_right: '↗️', arrow_lower_right: '↘️', arrow_lower_left: '↙️',
  leftwards_arrow_with_hook: '↩️', arrow_right_hook: '↪️', twisted_rightwards_arrows: '🔀',
  // Multimedia y producción
  clapper: '🎬', film_strip: '🎞️', movie_camera: '🎥', camera: '📷', camera_flash: '📸',
  video_camera: '📹', vhs: '📼', microphone: '🎤', studio_microphone: '🎙️',
  musical_note: '🎵', notes: '🎶', musical_keyboard: '🎹', guitar: '🎸', drum: '🥁',
  tv: '📺', radio: '📻', speaker: '🔈', mute: '🔇', sound: '🔉', loud_sound: '🔊',
  mega: '📣', loudspeaker: '📢', art: '🎨', paintbrush: '🖌️', crayon: '🖍️',
  // Comunicación y archivos
  envelope_with_arrow: '📩', outbox_tray: '📤', inbox_tray: '📥',
  incoming_envelope: '📨', mailbox: '📫', mailbox_closed: '📪', mailbox_with_mail: '📬',
  mailbox_with_no_mail: '📭', newspaper: '📰', scroll: '📜', bookmark: '🔖',
  label: '🏷️', closed_lock_with_key: '🔐', lock_with_ink_pen: '🔏', key_old: '🗝️',
  // Negocio y datos
  briefcase: '💼', office: '🏢', bank: '🏦', building_construction: '🏗️',
  factory: '🏭', department_store: '🏬', convenience_store: '🏪',
  receipt: '🧾', chart_decreasing: '📉', chart_increasing: '📈',
  abacus: '🧮', bellhop_bell: '🛎️', calendar_spiral: '🗓️',
  // Reloj
  alarm_clock_old: '⏰', mantelpiece_clock: '🕰️', timer_clock: '⏲️',
  clock2: '🕑', clock3: '🕒', clock4: '🕓', clock5: '🕔', clock6: '🕕',
  clock7: '🕖', clock8: '🕗', clock9: '🕘', clock10: '🕙', clock11: '🕚', clock12: '🕛',
  // Personas y gestos
  man: '👨', woman: '👩', boy: '👦', girl: '👧', baby: '👶',
  older_man: '👴', older_woman: '👵', police_officer: '👮', construction_worker: '👷',
  // Transporte
  car: '🚗', taxi: '🚕', bus: '🚌', truck: '🚚', airplane: '✈️', train: '🚆',
  bicycle: '🚲', motorcycle: '🏍️', ship: '🚢', rocket_launch: '🚀',
  // Objetos variados muy comunes
  gem: '💎', balloon: '🎈', birthday: '🎂', wrapped_gift: '🎁',
  party_popper: '🎉', snowflake: '❄️', sun_with_face: '🌞', sunny: '☀️',
  umbrella: '☂️', coffee: '☕', beer: '🍺', beers: '🍻', wine_glass: '🍷',
  cocktail: '🍸', pizza: '🍕', hamburger: '🍔', fries: '🍟', hot_dog: '🌭',
  // Signos
  copyright: '©️', registered: '®️', tm: '™️',
  arrows_counterclockwise: '🔃', arrows_clockwise: '🔃',
  no_mobile_phones: '📵', calling: '📲', signal_strength: '📶',
  battery: '🔋', electric_plug: '🔌', wrench_tool: '🔧',
  // Nuevos / aspectos del Mac/producto
  gear_fine: '⚙️', hammer_and_wrench: '🛠️', toolbox: '🧰', nut_and_bolt: '🔩',
  magnet: '🧲', test_tube: '🧪', petri_dish: '🧫', dna: '🧬',
  // Métricas y actividad
  trending_up: '📈', trending_down: '📉', clipboard_list: '📋',
};

// ============ HELPERS ============
// ============ STATE PERSISTENCE ============
// Si KV está habilitado en el servidor → state compartido vía /api/state
// (polling cada 15s). Si no → fallback a localStorage local.
async function fetchServerState() {
  try {
    const r = await fetch('/api/state', { cache: 'no-store' });
    const data = await r.json();
    return data; // { enabled, cases }
  } catch (e) {
    return { enabled: false, cases: {}, error: String(e.message || e) };
  }
}

async function postPatches(patches) {
  try {
    const r = await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patches }),
      cache: 'no-store',
    });
    return r.json(); // { enabled, cases }
  } catch (e) {
    return { enabled: false, cases: null, error: String(e.message || e) };
  }
}

function loadState() {
  if (typeof window === 'undefined') return { cases: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { cases: {} };
}
function saveState(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
}

function categorize(text) {
  const t = (text || '').toLowerCase();
  if (/(quitar?\s+acces|pausar?\s+acces|revocar|dar de baja|baja del programa|cuota atrasada)/i.test(t)) {
    return { key: 'acceso', label: '🔴 Acceso', cls: 'badge-acceso' };
  }
  if (/(reembols|devoluci|devolver|cobro\s+incorrecto)/i.test(t)) {
    return { key: 'reembolso', label: '💰 Reembolso', cls: 'badge-reembolso' };
  }
  return { key: 'otro', label: '📌 Otro', cls: 'badge-otro' };
}

function ageFromTs(ts) {
  const now = Date.now() / 1000;
  const diff = now - parseFloat(ts);
  if (diff < 3600) return { text: `hace ${Math.round(diff/60)}min`, cls: 'age-fresh' };
  if (diff < 86400) return { text: `hace ${Math.round(diff/3600)}h`, cls: 'age-fresh' };
  const days = Math.round(diff/86400);
  if (days < 3) return { text: `hace ${days}d`, cls: 'age-medium' };
  return { text: `hace ${days}d`, cls: 'age-old' };
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function shortenText(s, n, users) {
  if (!s) return '';
  s = decodeEntities(s)
       .replace(/<mailto:[^|>]+\|([^>]+)>/g, '$1')
       .replace(/<tel:[^|>]+\|([^>]+)>/g, '$1')
       .replace(/<@[^|>]+\|([^>]+)>/g, '@$1')
       .replace(/<@([A-Z0-9]+)>/g, (m, id) => users && users[id] ? '@' + users[id] : '')
       .replace(/<#[A-Z0-9]+\|([^>]+)>/g, '#$1')
       .replace(/<!channel>/g, '@channel')
       .replace(/<!here>/g, '@here')
       .replace(/<((https?:[^|>]+))\|([^>]+)>/g, '$3')
       .replace(/<(https?:[^>]+)>/g, '$1')
       // Emoji conocido → unicode. Desconocido (custom workspace) → se
       // quita para que no aparezcan títulos como "arrow_forward" o
       // ":clapper: Página semana de transformación".
       .replace(/:([a-z0-9_+-]+):/g, (m, name) => EMOJI_MAP[name] || '')
       .replace(/\s+/g, ' ')
       .trim();
  return s.length > n ? s.slice(0, n).trim() + '…' : s;
}

function extractTitle(text, users) {
  const cleaned = shortenText(text, 400, users);
  // Prefer email si aparece — es lo que Joan usa para identificar el caso.
  const emailMatch = cleaned.match(/[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) return emailMatch[0];
  // Si no, frase corta de la primera línea significativa.
  const lines = cleaned.split(/\n|—|\*|\.\s|:/).map(l => l.trim()).filter(l => l.length > 3);
  const first = lines[0] || cleaned;
  return shortenText(first, 60, users);
}

// Detecta si el input es un link de Slack (https://… o slack://) y
// devuelve {channelId, ts} si lo es, o null si no.
function parseSlackUrl(input) {
  if (!input) return null;
  const s = String(input).trim();
  // HTTPS form: …/archives/CHANNEL/pTS o con ?thread_ts=… (gana thread_ts)
  const httpsMatch = s.match(/\/archives\/([A-Z0-9]+)\/p(\d+)/);
  if (httpsMatch) {
    const channelId = httpsMatch[1];
    const tsNoDot = httpsMatch[2];
    const tt = s.match(/thread_ts=([0-9.]+)/);
    if (tt) return { channelId, ts: tt[1] };
    const ts = tsNoDot.length > 6 ? `${tsNoDot.slice(0, -6)}.${tsNoDot.slice(-6)}` : tsNoDot;
    return { channelId, ts };
  }
  // slack:// form
  const deep = s.match(/slack:\/\/[^?]*\?[^#]*id=([A-Z0-9]+)[^#]*message=([\d.]+)/);
  if (deep) return { channelId: deep[1], ts: deep[2] };
  return null;
}

function buildSlackLink(channelId, ts, teamUrl) {
  // Prefer direct workspace URL (opens thread correctly):
  // https://{workspace}.slack.com/archives/{channel}/p{ts_no_dot}
  if (teamUrl) {
    const base = teamUrl.replace(/\/$/, '');
    const tsNoDot = String(ts).replace('.', '');
    return `${base}/archives/${channelId}/p${tsNoDot}`;
  }
  // Fallback (less reliable for threads):
  return `https://slack.com/app_redirect?channel=${channelId}&message_ts=${ts}`;
}

// slack:// deep link → abre directamente la app de Slack sin la página
// intermedia "Launching..." y sin acumular pestañas en el navegador.
function buildSlackDeepLink(channelId, ts, teamId) {
  if (!teamId) return null;
  return `slack://channel?team=${teamId}&id=${channelId}&message=${ts}`;
}

// Convierte texto Slack en array de React nodes con menciones, links,
// emojis y entidades HTML resueltas. Para el modal (preserva saltos).
function formatSlackText(s, users) {
  if (!s) return '';
  const text = decodeEntities(s);
  const TOKEN_RE = /<@([A-Z0-9]+)(?:\|([^>]+))?>|<#([A-Z0-9]+)(?:\|([^>]+))?>|<!(channel|here|everyone)>|<mailto:([^|>]+)(?:\|([^>]+))?>|<(https?:[^|>]+)(?:\|([^>]+))?>|:([a-z0-9_+-]+):/g;
  const out = [];
  let last = 0;
  let m;
  let key = 0;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, userId, userLabel, chId, chLabel, broadcast, mail, mailLabel, url, urlLabel, emojiName] = m;
    if (userId) {
      const name = userLabel || (users && users[userId]) || userId;
      out.push(<span key={key++} className="mention">@{name}</span>);
    } else if (chId) {
      out.push(<span key={key++} className="mention">#{chLabel || chId}</span>);
    } else if (broadcast) {
      out.push(<span key={key++} className="mention">@{broadcast}</span>);
    } else if (mail) {
      out.push(<a key={key++} href={`mailto:${mail}`} className="link">{mailLabel || mail}</a>);
    } else if (url) {
      out.push(<a key={key++} href={url} target="_blank" rel="noopener noreferrer" className="link">{urlLabel || url}</a>);
    } else if (emojiName) {
      out.push(EMOJI_MAP[emojiName] || `:${emojiName}:`);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// Hash determinista user_id → color de la paleta (para diferenciar autores).
const AUTHOR_PALETTE = ['#7c3aed', '#0891b2', '#ea580c', '#db2777', '#0d9488', '#ca8a04', '#4338ca', '#9333ea', '#e11d48', '#16a34a', '#2563eb', '#b45309'];
function colorForUser(id) {
  if (!id) return '#6b7280';
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AUTHOR_PALETTE[h % AUTHOR_PALETTE.length];
}

function formatTs(ts) {
  const d = new Date(parseFloat(ts) * 1000);
  return d.toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

// ============ MENSAJES PRIVADOS ============
// Cada conversación privada (DM 1 a 1 o grupo privado) es UNA tarjeta con
// id estable «dm:<canal>»: no cambia aunque lleguen mensajes nuevos, así
// conserva su columna y el estado compartido no crece con cada mensaje.
const DM_FILTER = 'dms';
const DM_CATEGORY = { key: 'dm', label: '✉️ Privado', cls: 'badge-dm' };

function isDmCaseId(id) {
  return typeof id === 'string' && id.startsWith('dm:');
}

function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || '';
}

function dmTitle(d) {
  if (d.type === 'mpim') {
    const names = (Array.isArray(d.members) ? d.members : [])
      .map(m => firstName(m && (m.name || m.id)))
      .filter(Boolean);
    if (names.length === 0) return 'Grupo privado';
    return names.length > 3 ? `${names.slice(0, 3).join(', ')} y ${names.length - 3} más` : names.join(', ');
  }
  return d.userName || d.userId || 'Mensaje privado';
}

function buildDmCase(d, users) {
  const preview = shortenText(d.lastText, 150, users);
  const lastName = d.lastFromMe ? 'Tú' : (d.lastUserName || users[d.lastUserId] || d.lastUserId || '');
  let lastLine = preview;
  if (d.lastFromMe) lastLine = `Tú: ${preview}`;
  else if (d.type === 'mpim' && lastName) lastLine = `${firstName(lastName)}: ${preview}`;
  // Para el modal: el último mensaje que te llegó y, si ya contestaste, tu respuesta.
  const dmMessages = [{ ts: d.lastIncomingTs, user: d.lastIncomingUserId, text: d.lastIncomingText }];
  if (d.lastTs && d.lastTs !== d.lastIncomingTs) {
    dmMessages.push({ ts: d.lastTs, user: d.lastUserId, text: d.lastText });
  }
  return {
    id: `dm:${d.channel}`,
    isDm: true,
    dmType: d.type === 'mpim' ? 'mpim' : 'im',
    channelId: d.channel,
    // Antigüedad y orden: desde cuándo espera respuesta (o el último mensaje recibido).
    ts: String(d.waiting && d.waitingSinceTs ? d.waitingSinceTs : d.lastIncomingTs),
    // «Mensajes nuevos» (puntito azul): solo cuenta lo que te escriben, no tus respuestas.
    lastMessageTs: parseFloat(d.lastIncomingTs),
    title: dmTitle(d),
    summary: shortenText(d.lastIncomingText, 180, users),
    lastUser: lastName,
    lastText: lastLine,
    category: DM_CATEGORY,
    waitingForMe: !!d.waiting,
    checkedByMe: false,
    link: d.link,
    deepLink: null,
    // Para los agentes: último mensaje que te llegó y, si fue en un hilo, su raíz.
    dmLastIncomingTs: String(d.lastIncomingTs || ''),
    dmThreadTs: d.lastIncomingThreadTs || null,
    replyCount: dmMessages.length - 1,
    dmMessages,
    dmUsers: users,
  };
}

// ============ MAIN COMPONENT ============
export default function Page() {
  const [cases, setCases] = useState([]);
  const [state, setState] = useState({ cases: {} });
  const [sharedMode, setSharedMode] = useState(false); // true si KV está habilitado
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyWaiting, setOnlyWaiting] = useState(false);
  const [config, setConfig] = useState({ myUserId: '', channels: [], team: null });
  const [progress, setProgress] = useState('');
  const [modalCase, setModalCase] = useState(null);
  const [modalMessages, setModalMessages] = useState([]);
  const [modalUsers, setModalUsers] = useState({});
  const [modalLoading, setModalLoading] = useState(false);
  // modalStale: Slack no dejó leer el hilo y se enseña la copia de la última carga.
  // modalError: código de Slack cuando no hay nada que enseñar (p. ej. 'ratelimited').
  const [modalStale, setModalStale] = useState(false);
  const [modalError, setModalError] = useState('');
  const [toast, setToast] = useState(null);
  const [undoAction, setUndoAction] = useState(null);
  const [lastSeenTs, setLastSeenTs] = useState(0);
  const [aiProgress, setAiProgress] = useState(null); // {done, total, errors}
  // «SOPs por enseñar»: casos repetidos del último mes sin ficha o que
  // dependen de Joan. Se abre solo los viernes; el resto, con el botón.
  const [sops, setSops] = useState(null); // null | { groups, loading, error }
  const [lastSweep, setLastSweep] = useState(null);
  const [sopsOpen, setSopsOpen] = useState(false);
  const loadSops = useCallback(async () => {
    setSops(p => ({ groups: p?.groups || [], loading: true }));
    try {
      const d = await fetch('/api/agents/sops').then(r => r.json());
      setSops({ groups: d.groups || [], loading: false, error: d.error || null });
    } catch (e) {
      setSops({ groups: [], loading: false, error: String(e.message || e) });
    }
  }, []);
  const openSops = () => { setSopsOpen(true); loadSops(); };
  const hideSop = async (tema) => {
    setSops(p => p ? { ...p, groups: (p.groups || []).filter(g => g.tema !== tema) } : p);
    try {
      await fetch('/api/agents/sops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tema }) });
    } catch (e) { loadSops(); }
  };
  const closeSops = () => setSopsOpen(false);
  useEffect(() => {
    fetch('/api/agents').then(r => r.json()).then(d => setLastSweep(d.lastSweep || null)).catch(() => {});
    // Se cargan al entrar para enseñar cuántos hay en el botón.
    loadSops(false);
  }, [loadSops]);
  const [dmsInfo, setDmsInfo] = useState({ error: null, since: null, hidden: true }); // estado de /api/dms (hidden: esta cuenta no ve los privados)
  const dmsSeqRef = useRef(0);

  // Inicialización del estado: intenta KV; si no, localStorage.
  // Migración: si KV está vacío y localStorage tiene datos, los sube
  // (one-shot — solo la primera vez que el KV esté vacío).
  useEffect(() => {
    (async () => {
      const s = await fetchServerState();
      if (s.enabled) {
        setSharedMode(true);
        const serverCases = s.cases || {};
        const localCases = (loadState().cases) || {};
        const serverEmpty = Object.keys(serverCases).length === 0;
        const localHasData = Object.keys(localCases).length > 0;
        if (serverEmpty && localHasData) {
          const patches = Object.entries(localCases).map(([caseId, patch]) => ({ caseId, patch }));
          const res = await postPatches(patches);
          if (res.enabled && res.cases) {
            setState({ cases: res.cases });
          } else {
            setState({ cases: serverCases });
          }
        } else {
          setState({ cases: serverCases });
        }
      } else {
        setSharedMode(false);
        setState(loadState());
      }
    })();
  }, []);

  // Polling de state compartido cada 15s (solo si KV activo y pestaña visible).
  useEffect(() => {
    if (!sharedMode) return;
    let cancelled = false;
    const tick = async () => {
      if (document.hidden) return;
      const s = await fetchServerState();
      if (cancelled) return;
      if (s.enabled) setState({ cases: s.cases || {} });
    };
    const id = setInterval(tick, 15000);
    const onVis = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { cancelled = true; clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [sharedMode]);

  const channelLabel = useCallback((id) => {
    if (!id) return 'canal';
    const c = (config.channels || []).find(x => x.id === id);
    if (c && c.name) {
      // Alias para los antiguos "división-ventas-*" (mantener la UI corta)
      return c.name.replace(/^división-ventas-/, '');
    }
    return String(id).slice(-4);
  }, [config.channels]);

  const showToast = useCallback((msg, kind = 'info') => {
    setToast({ msg, kind, id: Date.now() });
    setTimeout(() => setToast(t => (t && Date.now() - t.id >= 4500) ? null : t), 5000);
  }, []);

  // Persiste un lote de patches. Actualiza state local (optimista) y
  // envía a KV; si KV no está, guarda en localStorage.
  const persistPatches = useCallback(async (patches) => {
    setState(prev => {
      const cases = { ...prev.cases };
      for (const { caseId, patch } of patches) {
        if (!caseId || !patch) continue;
        cases[caseId] = { ...(cases[caseId] || {}), ...patch };
      }
      const next = { ...prev, cases };
      if (!sharedMode) saveState(next);
      return next;
    });
    if (sharedMode) {
      const res = await postPatches(patches);
      if (res.enabled && res.cases) setState({ cases: res.cases });
      else if (res.error) console.warn('sync state:', res.error);
    }
  }, [sharedMode]);

  // Refs para que loadAll (useCallback [], captura stale) siempre lea
  // los valores actuales de sharedMode / state / persistPatches al
  // ejecutarse — sin regenerar loadAll (evita re-triggerar su useEffect).
  const sharedModeRef = useRef(sharedMode);
  useEffect(() => { sharedModeRef.current = sharedMode; }, [sharedMode]);
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);
  const persistPatchesRef = useRef();
  useEffect(() => { persistPatchesRef.current = persistPatches; }, [persistPatches]);

  // Mensajes privados: se piden a la vez que los canales y se pintan en
  // cuanto llegan, sin hacer esperar al resto del tablero. Si /api/dms
  // falla por algo pasajero, se quedan las tarjetas de la carga anterior.
  const loadDms = useCallback(async () => {
    const seq = ++dmsSeqRef.current;
    let res;
    try {
      res = await fetch('/api/dms', { cache: 'no-store' }).then(r => r.json());
    } catch (e) {
      res = { dms: [], error: 'fetch_failed', detail: String(e.message || e) };
    }
    if (seq !== dmsSeqRef.current) return; // ya hay una carga más nueva en marcha
    const errorCode = (res && res.error) || null;
    setDmsInfo(prev => ({ error: errorCode, since: (res && res.since) || prev.since || null, hidden: !!(res && res.hidden) }));
    if (errorCode && errorCode !== 'missing_scope') {
      console.warn('[dashboard] mensajes privados:', errorCode, (res && res.detail) || '');
      return;
    }
    const list = Array.isArray(res && res.dms) ? res.dms : [];

    // Nombres: los que ya trae /api/dms + menciones <@U…> dentro de los textos.
    const users = {};
    const mentionIds = new Set();
    const re = /<@([A-Z0-9]+)(?:\|[^>]+)?>/g;
    for (const d of list) {
      if (!d) continue;
      for (const m of (Array.isArray(d.members) ? d.members : [])) {
        if (m && m.id && m.name) users[m.id] = m.name;
      }
      if (d.userId && d.userName) users[d.userId] = d.userName;
      if (d.lastUserId && d.lastUserName) users[d.lastUserId] = d.lastUserName;
      if (d.lastIncomingUserId && d.lastIncomingUserName) users[d.lastIncomingUserId] = d.lastIncomingUserName;
      for (const t of [d.lastText, d.lastIncomingText]) {
        if (!t) continue;
        let mm; while ((mm = re.exec(t)) !== null) mentionIds.add(mm[1]);
      }
    }
    const missingIds = Array.from(mentionIds).filter(id => !users[id]);
    if (missingIds.length > 0) {
      try {
        const ur = await fetch(`/api/users?ids=${missingIds.join(',')}`).then(r => r.json());
        Object.assign(users, ur.users || {});
      } catch (e) {}
      if (seq !== dmsSeqRef.current) return;
    }

    const dmCases = [];
    for (const d of list) {
      try {
        if (!d || !d.channel || !d.lastIncomingTs) continue;
        dmCases.push(buildDmCase(d, users));
      } catch (err) {
        console.error('Error procesando mensaje privado', d && d.channel, err);
      }
    }
    setCases(prev => [...prev.filter(c => !c.isDm), ...dmCases]);

    // Estado: misma base de «leído» que los hilos + reapertura automática.
    const baseCases = (sharedModeRef.current ? stateRef.current.cases : (loadState().cases || {}));
    const patches = [];
    for (const c of dmCases) {
      const prev = baseCases[c.id] || {};
      if (prev.status === 'done' || prev.archived) {
        // Estaba en Hecho (o archivada) y ha llegado un mensaje nuevo que
        // espera tu respuesta → vuelve sola a «Por revisar».
        const closedAt = prev.doneAt ? prev.doneAt / 1000 : (prev.lastViewedTs || 0);
        if (c.waitingForMe && c.lastMessageTs > closedAt) {
          patches.push({ caseId: c.id, patch: { status: 'todo', archived: false, reopenedAt: Date.now() } });
        }
        continue;
      }
      if (!prev.lastViewedTs && c.lastMessageTs) {
        patches.push({ caseId: c.id, patch: { lastViewedTs: c.lastMessageTs } });
      }
    }
    if (patches.length > 0 && persistPatchesRef.current) {
      persistPatchesRef.current(patches);
    }
  }, []);

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setProgress('Leyendo canales…');
    }
    setError(null);
    // Privados en paralelo (loadDms es estable: useCallback sin dependencias).
    loadDms().catch(e => console.warn('[dashboard] mensajes privados:', e));
    try {
      const cfgRes = await fetch('/api/config').then(r => r.json());
      setConfig(cfgRes);
      const myId = cfgRes.myUserId;

      const msgsRes = await fetch('/api/messages?days=14').then(r => r.json());
      const avisoChannels = new Set((cfgRes.channels || []).filter(c => c.filter === 'avisos').map(c => c.id));
      if (msgsRes.error) throw new Error(msgsRes.error);

      // Gather all user IDs to resolve names (autores + menciones <@U…>)
      const userIdsToResolve = new Set();
      const collectFromText = (text) => {
        if (!text) return;
        const re = /<@([A-Z0-9]+)(?:\|[^>]+)?>/g;
        let m; while ((m = re.exec(text)) !== null) userIdsToResolve.add(m[1]);
      };
      (msgsRes.channels || []).forEach(c => {
        const msgs = Array.isArray(c.messages) ? c.messages : [];
        msgs.forEach(m => {
          if (!m) return;
          if (m.user) userIdsToResolve.add(m.user);
          collectFromText(m.text);
        });
      });

      // Identify candidate threads (with replies, or for "mention" channel: any message mentioning me)
      // API devuelve `channel` (no `id`).
      const threadFetches = [];
      for (const c of msgsRes.channels) {
        const channelId = c.channel || c.id;
        const filter = c.filter || 'all';
        const messages = Array.isArray(c.messages) ? c.messages : [];
        for (const m of messages) {
          const mentionsMe = myId && m.text && m.text.includes(myId);
          const isFromMe = m.user === myId;
          if (filter === 'avisos') {
            // Canal de avisos automáticos: cada mensaje es una tarjeta,
            // tenga respuestas o no (menos los de «se ha unido al canal»).
            if (!['channel_join', 'channel_leave', 'channel_topic', 'channel_purpose'].includes(m.subtype)) {
              threadFetches.push({ channel: channelId, ts: m.ts, root: m, channelFilter: filter });
            }
          } else if (filter === 'mention') {
            if (m.reply_count > 0 || mentionsMe || isFromMe) {
              threadFetches.push({ channel: channelId, ts: m.ts, root: m, channelFilter: filter });
            }
          } else if (m.reply_count > 0) {
            threadFetches.push({ channel: channelId, ts: m.ts, root: m, channelFilter: filter });
          }
        }
      }

      setProgress(`Leyendo ${threadFetches.length} hilos…`);

      // Fetch threads with concurrency limit
      const CONCURRENCY = 6;
      const threadResults = new Array(threadFetches.length);
      let cursor = 0;
      async function worker() {
        while (cursor < threadFetches.length) {
          const i = cursor++;
          const f = threadFetches[i];
          try {
            const r = await fetch(`/api/thread?channel=${f.channel}&ts=${f.ts}`).then(r => r.json());
            threadResults[i] = { f, messages: r.messages || [] };
            (r.messages || []).forEach(m => {
              if (m.user) userIdsToResolve.add(m.user);
              collectFromText(m.text);
            });
          } catch (e) {
            threadResults[i] = { f, messages: [], error: e.message };
          }
        }
      }
      await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

      // Resolve user names
      setProgress('Resolviendo usuarios…');
      const ids = Array.from(userIdsToResolve).join(',');
      let users = {};
      if (ids) {
        try {
          const ur = await fetch(`/api/users?ids=${ids}`).then(r => r.json());
          users = ur.users || {};
        } catch (e) {}
      }

      // Build cases (defensive)
      const allCases = [];
      for (const tr of threadResults) {
        try {
          if (!tr) continue;
          const { f, messages } = tr;
          if (!f) continue;
          const msgs = Array.isArray(messages) ? messages : [];
          const root = msgs[0] || f.root || {};
          const rootText = String(root.text || '');
          const rootUser = root.user || '';
          const replies = msgs.slice(1);
          const repliesText = replies.map(r => String((r && r.text) || '')).join(' ');
          const allText = rootText + ' ' + repliesText;

          // For "mention" channel, only include if me is mentioned anywhere
          if (f.channelFilter === 'mention') {
            if (!myId || !allText.includes(myId)) continue;
          }

          const lastMsg = replies.length > 0 ? (replies[replies.length - 1] || {}) : root;
          const lastUserId = lastMsg.user || rootUser;
          const lastText = String(lastMsg.text || rootText);

          const waitingForMe = (() => {
            if (!myId) return false;
            // Avisos automáticos: te esperan hasta que contestes tú en el hilo.
            if (f.channelFilter === 'avisos') return lastUserId !== myId;
            if (replies.length === 0) {
              return rootText.includes(myId) && rootUser !== myId;
            }
            if (lastUserId === myId) return false;
            return allText.includes(myId);
          })();

          // ¿Alguno de los usuarios "responsables" (Joan, Lautaro, …)
          // reaccionó con ✅ al mensaje raíz? → considerar Hecho.
          // Aceptamos varios nombres de emoji porque el workspace puede
          // tener aliases o custom emojis (white_tick, check, etc.) que
          // visualmente son ✅ pero tienen distinto nombre interno.
          const DONE_EMOJIS = ['white_check_mark', 'white_tick', 'ballot_box_with_check', 'heavy_check_mark', 'check', 'check_mark', 'green_check_mark', 'greentick', 'green_tick', 'tick'];
          const autoDoneIds = Array.isArray(cfgRes.autoDoneUserIds) && cfgRes.autoDoneUserIds.length > 0
            ? cfgRes.autoDoneUserIds
            : (myId ? [myId] : []);
          const rootReactions = Array.isArray(root.reactions) ? root.reactions : [];
          const checkedByMe = autoDoneIds.length > 0 && rootReactions.some(r =>
            r && DONE_EMOJIS.includes(r.name) && Array.isArray(r.users) &&
            r.users.some(u => autoDoneIds.includes(u))
          );
          // Diag: si hay reacciones de tus usuarios pero ninguna es
          // de las que reconocemos como "done", loguea los nombres.
          if (!checkedByMe && autoDoneIds.length > 0) {
            const mineReactions = rootReactions.filter(r =>
              r && Array.isArray(r.users) && r.users.some(u => autoDoneIds.includes(u))
            );
            if (mineReactions.length > 0) {
              console.info('[dashboard] reacciones tuyas no reconocidas como Done:',
                mineReactions.map(r => `:${r.name}:`).join(' '),
                'en hilo', f.ts);
            }
          }

          allCases.push({
            id: `${f.channel}-${f.ts}`,
            channelId: f.channel,
            ts: f.ts,
            lastMessageTs: parseFloat(lastMsg.ts || f.ts),
            title: extractTitle(rootText, users) || '(sin título)',
            summary: shortenText(rootText, 180, users),
            lastUser: users[lastUserId] || lastUserId || 'desconocido',
            lastText: shortenText(lastText, 150, users),
            category: categorize(allText),
            waitingForMe,
            checkedByMe,
            isAviso: f.channelFilter === 'avisos',
            link: buildSlackLink(f.channel, f.ts, cfgRes?.team?.url),
            deepLink: buildSlackDeepLink(f.channel, f.ts, cfgRes?.team?.team_id),
            replyCount: replies.length,
            // Copia del hilo para la ventana, por si luego Slack no deja leerlo.
            threadMessages: msgs.length > 0 ? msgs : null,
          });
        } catch (err) {
          console.error('Error procesando hilo', tr && tr.f, err);
        }
      }

      // Recuperación: tarjetas con estado persistido (status != done y no
      // archivadas) que han caído fuera del window de 14 días no deben
      // desaparecer. Buscamos sus IDs en KV, los que no estén ya en
      // allCases los recuperamos pidiendo su hilo directamente.
      const baseCasesForRecover = (sharedModeRef.current ? stateRef.current.cases : (loadState().cases || {}));
      const builtIds = new Set(allCases.map(c => c.id));
      const toRecover = Object.entries(baseCasesForRecover)
        .filter(([id, s]) => {
          if (builtIds.has(id)) return false;
          if (isDmCaseId(id)) return false; // los privados vienen de /api/dms, no son hilos
          if (s.archived) return false;
          const st = s.status || 'todo';
          return st === 'todo' || st === 'doing';
        })
        .map(([id]) => {
          const sep = id.indexOf('-');
          return { id, channel: id.slice(0, sep), ts: id.slice(sep + 1) };
        });

      if (toRecover.length > 0) {
        setProgress(`Recuperando ${toRecover.length} hilos antiguos pendientes…`);
        const recResults = await Promise.all(toRecover.map(async r => {
          try {
            const resp = await fetch(`/api/thread?channel=${r.channel}&ts=${r.ts}`).then(x => x.json());
            return { ...r, messages: resp.messages || [] };
          } catch (e) {
            return { ...r, messages: [], error: String(e.message || e) };
          }
        }));
        // Resolver nombres de los usuarios nuevos que aparezcan
        const extraIds = new Set();
        for (const r of recResults) {
          for (const m of r.messages) {
            if (m && m.user) extraIds.add(m.user);
            if (m && m.text) { const re = /<@([A-Z0-9]+)>/g; let mm; while ((mm = re.exec(m.text)) !== null) extraIds.add(mm[1]); }
          }
        }
        const missingIds = Array.from(extraIds).filter(i => !users[i]).join(',');
        if (missingIds) {
          try {
            const ur2 = await fetch(`/api/users?ids=${missingIds}`).then(x => x.json());
            Object.assign(users, ur2.users || {});
          } catch (e) {}
        }
        // Construir cases recuperados
        for (const r of recResults) {
          try {
            const msgs = r.messages;
            if (msgs.length === 0) continue;
            const root = msgs[0];
            const rootText = String(root.text || '');
            const rootUser = root.user || '';
            const replies = msgs.slice(1);
            const repliesText = replies.map(x => String((x && x.text) || '')).join(' ');
            const allText = rootText + ' ' + repliesText;
            const lastMsg = replies.length > 0 ? (replies[replies.length - 1] || {}) : root;
            const lastUserId = lastMsg.user || rootUser;
            const lastText = String(lastMsg.text || rootText);
            const recIsAviso = avisoChannels.has(r.channel);
            const waitingForMe = (() => {
              if (!myId) return false;
              if (recIsAviso) return lastUserId !== myId;
              if (replies.length === 0) return rootText.includes(myId) && rootUser !== myId;
              if (lastUserId === myId) return false;
              return allText.includes(myId);
            })();
            const DONE_EMOJIS = ['white_check_mark', 'white_tick', 'ballot_box_with_check', 'heavy_check_mark', 'check', 'check_mark', 'green_check_mark', 'greentick', 'green_tick', 'tick'];
            const autoDoneIds = Array.isArray(cfgRes.autoDoneUserIds) && cfgRes.autoDoneUserIds.length > 0
              ? cfgRes.autoDoneUserIds : (myId ? [myId] : []);
            const rootReactions = Array.isArray(root.reactions) ? root.reactions : [];
            const checkedByMe = autoDoneIds.length > 0 && rootReactions.some(x =>
              x && DONE_EMOJIS.includes(x.name) && Array.isArray(x.users) && x.users.some(u => autoDoneIds.includes(u))
            );
            allCases.push({
              id: r.id,
              channelId: r.channel,
              ts: r.ts,
              lastMessageTs: parseFloat(lastMsg.ts || r.ts),
              title: extractTitle(rootText, users) || '(sin título)',
              summary: shortenText(rootText, 180, users),
              lastUser: users[lastUserId] || lastUserId || 'desconocido',
              lastText: shortenText(lastText, 150, users),
              category: categorize(allText),
              waitingForMe,
              checkedByMe,
              link: buildSlackLink(r.channel, r.ts, cfgRes?.team?.url),
              deepLink: buildSlackDeepLink(r.channel, r.ts, cfgRes?.team?.team_id),
              replyCount: replies.length,
              isAviso: recIsAviso,
              recovered: true,
              threadMessages: msgs,
            });
          } catch (err) {
            console.warn('Error recuperando hilo', r.id, err);
          }
        }
      }

      // Las tarjetas de privados las gestiona loadDms: se conservan tal cual.
      setCases(prev => [...allCases, ...prev.filter(c => c.isDm)]);

      // Auto-promoción a "done" — usa refs para leer sharedMode/state/persist
      // actuales (no los del cierre inicial de loadAll).
      const baseCases = (sharedModeRef.current ? stateRef.current.cases : (loadState().cases || {}));
      const patches = [];
      for (const c of allCases) {
        if (!c.checkedByMe) continue;
        const prev = baseCases[c.id] || {};
        if (prev.status !== 'done') {
          patches.push({ caseId: c.id, patch: { status: 'done', doneAt: prev.doneAt || Date.now(), autoFromSlack: true } });
        }
      }
      if (patches.length > 0 && persistPatchesRef.current) {
        persistPatchesRef.current(patches);
      }

      // Inicializar lastViewedTs para tarjetas engageadas sin baseline.
      // Esto hace que las tarjetas antiguas en "En progreso" o "Por
      // revisar" empiecen a tracking de mensajes nuevos desde este
      // momento (sin bombardearte con puntos azules retroactivos).
      const initPatches = [];
      for (const c of allCases) {
        const prev = baseCases[c.id] || {};
        if (prev.lastViewedTs) continue;
        if (prev.archived) continue;
        if (prev.status === 'done') continue;
        if (!c.lastMessageTs) continue;
        initPatches.push({ caseId: c.id, patch: { lastViewedTs: c.lastMessageTs } });
      }
      if (initPatches.length > 0 && persistPatchesRef.current) {
        persistPatchesRef.current(initPatches);
      }

      if (!silent) {
        // Solo actualizamos "última visita" en refresh manual — así el
        // auto-refresh puede traer nuevos y mantener el puntito azul.
        const now = Date.now() / 1000;
        try { localStorage.setItem('pipeline_lastSeen', String(now)); } catch (e) {}
        setLastSeenTs(now);
      }
      setLoading(false);
      setProgress('');
    } catch (e) {
      setError(e.message || String(e));
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Inicializar lastSeenTs (nada marcado como nuevo en el primer arranque)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('pipeline_lastSeen');
      if (stored) setLastSeenTs(parseFloat(stored));
      else {
        const now = Date.now() / 1000;
        localStorage.setItem('pipeline_lastSeen', String(now));
        setLastSeenTs(now);
      }
    } catch (e) {}
  }, []);

  // Auto-refresh silencioso cada 5 min mientras la pestaña esté visible
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden && !loading) loadAll({ silent: true });
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [loadAll, loading]);

  const openModal = useCallback(async (c) => {
    if (c && c.isDm) {
      // El bot no puede leer los privados: se enseña lo que ya trajo /api/dms.
      setModalCase(c);
      setModalMessages(Array.isArray(c.dmMessages) ? c.dmMessages : []);
      setModalUsers(c.dmUsers || {});
      setModalStale(false);
      setModalError('');
      setModalLoading(false);
      persistPatchesRef.current && persistPatchesRef.current([
        { caseId: c.id, patch: { lastViewedTs: c.lastMessageTs } },
      ]);
      return;
    }
    setModalCase(c);
    setModalLoading(true);
    setModalMessages([]);
    setModalUsers({});
    setModalStale(false);
    setModalError('');
    try {
      // retry=1: si Slack pide frenar, el servidor espera y reintenta.
      const r = await fetch(`/api/thread?channel=${c.channelId}&ts=${c.ts}&retry=1`).then(r => r.json());
      let msgs = Array.isArray(r.messages) ? r.messages : [];
      if (msgs.length === 0 && Array.isArray(c.threadMessages) && c.threadMessages.length > 0) {
        // Slack no ha dejado leerlo (suele ser que va saturado justo después
        // de cargar todos los hilos): se enseña la copia de la última carga.
        msgs = c.threadMessages;
        setModalStale(true);
      } else if (msgs.length === 0) {
        setModalError(/ratelimited/.test(String(r.slackError || '')) ? 'ratelimited' : 'error');
      }
      setModalMessages(msgs);
      // Marcar como leído con el ts REAL del último mensaje del hilo
      // (post-fetch — así captura mensajes llegados después del último
      // loadAll que acabas de ver en pantalla).
      const latest = msgs.length > 0 ? parseFloat(msgs[msgs.length - 1].ts || c.ts) : (c.lastMessageTs || parseFloat(c.ts));
      persistPatchesRef.current && persistPatchesRef.current([
        { caseId: c.id, patch: { lastViewedTs: latest } },
      ]);
      // Recolectar autores + menciones <@U…> dentro del texto
      const idSet = new Set();
      const re = /<@([A-Z0-9]+)(?:\|[^>]+)?>/g;
      msgs.forEach(m => {
        if (m && m.user) idSet.add(m.user);
        if (m && m.text) {
          let mm; while ((mm = re.exec(m.text)) !== null) idSet.add(mm[1]);
          re.lastIndex = 0;
        }
      });
      const ids = Array.from(idSet).join(',');
      if (ids) {
        const ur = await fetch(`/api/users?ids=${ids}`).then(r => r.json());
        setModalUsers(ur.users || {});
      }
    } catch (e) {
      // silent
    }
    setModalLoading(false);
  }, []);
  const closeModal = useCallback(() => setModalCase(null), []);

  useEffect(() => {
    if (!modalCase) return;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalCase, closeModal]);

  const syncReaction = useCallback(async (c, { emoji, undo = false, markRead = false }) => {
    if (!c || !c.channelId || !c.ts) return;
    // En los privados no se ponen 👀 / ✅: la otra persona las vería.
    if (c.isDm) return;
    try {
      const res = await fetch('/api/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: c.channelId, ts: c.ts, emoji, undo, markRead }),
      });
      const data = await res.json().catch(() => ({}));
      // Silent — log solo en consola para debug, no molestar al usuario
      // con warnings de missing_scope u otros detalles del backend.
      if (data.reaction && data.reaction !== 'ok' && data.reaction !== 'noop') {
        console.warn('slack reaction:', data.reaction, 'emoji=', emoji);
      }
      if (data.mark && data.mark !== 'ok' && !String(data.mark).startsWith('skipped')) {
        console.warn('slack mark:', data.mark);
      }
    } catch (e) {
      console.warn('sync failed:', e);
    }
  }, []);

  const applyReactionsForTransition = useCallback((c, from, to) => {
    if (from === to) return;
    if (to === 'doing' && from !== 'doing') syncReaction(c, { emoji: 'eyes' });
    else if (from === 'doing' && to !== 'doing') syncReaction(c, { emoji: 'eyes', undo: true });
    if (to === 'done' && from !== 'done') syncReaction(c, { emoji: 'white_check_mark', markRead: true });
    else if (from === 'done' && to !== 'done') syncReaction(c, { emoji: 'white_check_mark', undo: true });
  }, [syncReaction]);

  const setCaseStatus = (caseId, status) => {
    const prev = state.cases[caseId] || {};
    const prevStatus = prev.status || 'todo';
    if (prevStatus === status) return;
    const c = cases.find(x => x.id === caseId);
    // Al cambiar de estado también marcamos como leído (acabas de
    // engagear activamente con la tarjeta).
    const patch = {
      status,
      ...(status === 'done' ? { doneAt: Date.now() } : {}),
      ...(c?.lastMessageTs ? { lastViewedTs: c.lastMessageTs } : {}),
    };
    persistPatches([{ caseId, patch }]);
    if (!c) return;
    applyReactionsForTransition(c, prevStatus, status);
    const label = status === 'done' ? 'Movida a Hecho' : status === 'doing' ? 'Movida a En progreso' : 'Movida a Por revisar';
    setUndoAction({
      id: Date.now(),
      label,
      run: () => {
        persistPatches([{ caseId, patch: { status: prevStatus, ...(prevStatus !== 'done' && prev.doneAt ? {} : {}) } }]);
        applyReactionsForTransition(c, status, prevStatus);
        setUndoAction(null);
      },
    });
  };

  const archiveAllDone = () => {
    const doneIds = cases
      .filter(c => (state.cases[c.id]?.status || 'todo') === 'done' && !state.cases[c.id]?.archived)
      .map(c => c.id);
    if (doneIds.length === 0) return;
    persistPatches(doneIds.map(caseId => ({ caseId, patch: { archived: true } })));
    setUndoAction({
      id: Date.now(),
      label: `Archivadas ${doneIds.length} ${doneIds.length === 1 ? 'tarjeta' : 'tarjetas'}`,
      run: () => {
        persistPatches(doneIds.map(caseId => ({ caseId, patch: { archived: false } })));
        setUndoAction(null);
      },
    });
  };
  const archiveCase = (caseId) => {
    persistPatches([{ caseId, patch: { archived: true } }]);
    setUndoAction({
      id: Date.now(),
      label: 'Archivada',
      run: () => {
        persistPatches([{ caseId, patch: { archived: false } }]);
        setUndoAction(null);
      },
    });
  };
  const restoreCase = (caseId) => {
    persistPatches([{ caseId, patch: { archived: false, status: 'todo' } }]);
  };

  // Barrido con IA — analiza las tarjetas de "Por revisar", clasifica
  // cada hilo (RESUELTO/ESPERA_JOAN/ESPERA_CLIENTE) y auto-mueve a Hecho
  // las resueltas con alta confianza. El resto se queda con un badge.
  const analyzeAll = useCallback(async () => {
    const pendingCases = cases.filter(c => {
      if (c.isDm) return false; // la IA solo revisa hilos de canales
      if (c.isAviso) return false; // los avisos automáticos van directos a los agentes
      const s = state.cases[c.id] || {};
      const st = s.status || 'todo';
      return (st === 'todo' || st === 'doing') && !s.archived;
    });
    if (pendingCases.length === 0) {
      setUndoAction({ id: Date.now(), label: 'Nada que analizar', run: () => setUndoAction(null) });
      return;
    }
    setAiProgress({ done: 0, total: pendingCases.length, errors: 0 });

    const CHUNK = 10;
    let autoMoved = 0;
    for (let i = 0; i < pendingCases.length; i += CHUNK) {
      const batch = pendingCases.slice(i, i + CHUNK);
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cases: batch.map(c => ({ channelId: c.channelId, ts: c.ts })),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAiProgress(p => ({ ...p, errors: p.errors + batch.length }));
          console.warn('analyze batch error:', data.error);
          continue;
        }
        const patches = [];
        for (const r of data.results || []) {
          const caseId = `${r.channelId}-${r.ts}`;
          if (r.error) {
            setAiProgress(p => ({ ...p, errors: p.errors + 1 }));
            continue;
          }
          const patch = {
            aiVerdict: r.verdict,
            aiConfidence: r.confidence,
            aiReason: r.reason,
            aiAnalyzedAt: Date.now(),
          };
          // Auto-mover si RESUELTO con confianza high O medium (los low
          // los deja marcados para revisión manual).
          const c = cases.find(x => x.id === caseId);
          if (r.verdict === 'RESUELTO' && (r.confidence === 'high' || r.confidence === 'medium') && c) {
            const prevStatus = state.cases[caseId]?.status || 'todo';
            patch.status = 'done';
            patch.doneAt = Date.now();
            autoMoved++;
            // Usa el estado actual real como "from" (todo o doing).
            applyReactionsForTransition(c, prevStatus, 'done');
          }
          patches.push({ caseId, patch });
        }
        if (patches.length > 0) persistPatches(patches);
        setAiProgress(p => ({ ...p, done: p.done + batch.length }));
      } catch (e) {
        setAiProgress(p => ({ ...p, errors: p.errors + batch.length }));
        console.warn('analyze fetch failed:', e);
      }
    }

    setAiProgress(null);

    // Agentes: los hilos que esperan a Joan (y no tienen ya un agente
    // reciente sin mensajes nuevos) se mandan a la rutina de Claude, que
    // deja la respuesta como borrador en Slack y una nota en la tarjeta.
    let agentMsg = '';
    try {
      const fresh = await fetchServerState();
      const sc = (fresh && fresh.enabled ? fresh.cases : stateRef.current.cases) || {};
      // Los que la IA marca como tuyos y los de «Espera mi respuesta»
      // (mismo criterio que selectForAgents en app/lib/agents.js).
      const isEJ = (c) => (sc[c.id] || {}).aiVerdict === 'ESPERA_JOAN';
      const toAgents = cases.filter(c => {
        if (c.isDm) return false;
        const s = sc[c.id] || {};
        const st = s.status || 'todo';
        if (s.archived || st === 'done') return false;
        if (s.aiVerdict !== 'ESPERA_JOAN' && !c.waitingForMe) return false;
        if (s.agentAt) {
          const lastMsgMs = c.lastMessageTs ? parseFloat(c.lastMessageTs) * 1000 : 0;
          const recent = Date.now() - s.agentAt < 20 * 60 * 60 * 1000;
          if (recent && lastMsgMs <= s.agentAt) return false; // ya trabajado y sin novedades
        }
        return true;
      }).sort((a, b) => (isEJ(b) - isEJ(a)) || ((b.lastMessageTs || 0) - (a.lastMessageTs || 0)))
        .slice(0, 15);
      // Privados con un mensaje sin contestar de los últimos 4 días que los
      // agentes aún no han visto (mismo criterio que selectDmsForAgents).
      const minDmTs = Date.now() / 1000 - 4 * 86400;
      const dmsToAgents = cases.filter(c => {
        if (!c.isDm || !c.waitingForMe || !c.dmLastIncomingTs) return false;
        const lastIn = parseFloat(c.dmLastIncomingTs);
        if (!(lastIn >= minDmTs)) return false;
        const s = sc[c.id] || {};
        const closedAt = s.doneAt ? s.doneAt / 1000 : (s.lastViewedTs || 0);
        if ((s.status === 'done' || s.archived) && lastIn <= closedAt) return false;
        if (s.agentAt && s.agentAt >= lastIn * 1000) return false;
        return true;
      }).sort((a, b) => parseFloat(b.dmLastIncomingTs) - parseFloat(a.dmLastIncomingTs))
        .slice(0, 8);
      if (toAgents.length > 0 || dmsToAgents.length > 0) {
        const res = await fetch('/api/agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cases: [
              ...toAgents.map(c => ({
                channelId: c.channelId, ts: c.ts, link: c.link,
                channelName: channelLabel(c.channelId), title: c.title,
              })),
              ...dmsToAgents.map(c => ({
                isDm: true, caseId: c.id, channelId: c.channelId,
                ts: c.dmThreadTs || c.dmLastIncomingTs, enHilo: Boolean(c.dmThreadTs),
                link: c.link, channelName: `DM con ${c.title}`, title: `${c.title}: ${c.summary || ''}`,
              })),
            ],
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          agentMsg = ` · 🤖 ${data.count} ${data.count === 1 ? 'agente trabajando' : 'agentes trabajando'}`;
          const fresh2 = await fetchServerState();
          if (fresh2 && fresh2.enabled) setState({ cases: fresh2.cases || {} });
        } else if (data.error !== 'not_configured') {
          agentMsg = ' · ⚠️ no se pudieron lanzar los agentes';
          console.warn('agents:', data.error);
        }
      }
    } catch (e) {
      console.warn('agents fetch failed:', e);
    }

    setUndoAction({
      id: Date.now(),
      label: (autoMoved > 0
        ? `✓ Análisis IA · ${autoMoved} auto-movidas a Hecho`
        : `✓ Análisis IA · badges actualizados`) + agentMsg,
      run: () => setUndoAction(null),
    });
  }, [cases, state.cases, persistPatches, applyReactionsForTransition, channelLabel]);

  // Auto-dismiss undo tras 6s
  useEffect(() => {
    if (!undoAction) return;
    const id = setTimeout(() => setUndoAction(u => (u && u.id === undoAction.id ? null : u)), 6000);
    return () => clearTimeout(id);
  }, [undoAction]);

  // Filter and bucket
  const trimmedQuery = searchQuery.trim();
  const parsedUrl = trimmedQuery ? parseSlackUrl(trimmedQuery) : null;
  const textQuery = !parsedUrl && trimmedQuery ? trimmedQuery.toLowerCase() : '';
  const matchesSearch = (c) => {
    if (!trimmedQuery) return true;
    if (parsedUrl) return c.channelId === parsedUrl.channelId && String(c.ts) === String(parsedUrl.ts);
    return (
      (c.title && c.title.toLowerCase().includes(textQuery)) ||
      (c.summary && c.summary.toLowerCase().includes(textQuery)) ||
      (c.lastText && c.lastText.toLowerCase().includes(textQuery)) ||
      (c.lastUser && c.lastUser.toLowerCase().includes(textQuery))
    );
  };
  const matchesChannel = (c) => activeFilter === 'all' ||
    (activeFilter === DM_FILTER ? !!c.isDm : c.channelId === activeFilter);
  const filtered = cases.filter(c =>
    matchesChannel(c) &&
    (activeCategory === 'all' || c.category.key === activeCategory) &&
    (!onlyWaiting || c.waitingForMe) &&
    matchesSearch(c)
  );
  const categoryCounts = cases
    .filter(matchesChannel)
    .reduce((acc, c) => { acc[c.category.key] = (acc[c.category.key] || 0) + 1; return acc; }, {});
  const buckets = { todo: [], doing: [], done: [] };
  const archived = [];
  for (const c of filtered) {
    const s = state.cases[c.id] || {};
    if (s.archived) { archived.push(c); continue; }
    const status = s.status || 'todo';
    buckets[status].push(c);
  }
  for (const k of Object.keys(buckets)) {
    buckets[k].sort((a, b) => {
      if (a.waitingForMe !== b.waitingForMe) return b.waitingForMe - a.waitingForMe;
      return parseFloat(a.ts) - parseFloat(b.ts);
    });
  }
  const waitingCount = filtered.filter(c => c.waitingForMe && (state.cases[c.id]?.status || 'todo') === 'todo').length;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        :root { color-scheme: light; --brand: #0068FF; --brand-dark: #0052cc; --bg: #f5f7fb; --ink: #0f172a; --muted: #64748b; --border: #e2e8f0; }
        * { box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif; margin: 0; background: var(--bg); color: var(--ink); font-size: 13px; line-height: 1.45; -webkit-font-smoothing: antialiased; }

        /* HEADER */
        .header { display: flex; align-items: center; justify-content: space-between; padding: 14px 22px; background: #fff; position: sticky; top: 0; z-index: 10; gap: 14px; flex-wrap: wrap; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-logo { width: 40px; height: 40px; border-radius: 10px; object-fit: contain; background: #fff; }
        .brand h1 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); letter-spacing: -0.2px; }
        .brand .subtitle { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
        .header-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

        /* PILL TOGGLE GROUP — estilo recobros: contenedor blanco, activo azul */
        .pill-group { display: inline-flex; background: #fff; border-radius: 12px; padding: 4px; gap: 2px; box-shadow: 0 1px 3px rgba(15,23,42,0.06), 0 0 0 1px rgba(15,23,42,0.04); flex-wrap: wrap; max-width: 100%; }
        .channel-row { padding: 10px 22px; background: #fff; border-bottom: 1px solid var(--border); overflow-x: auto; }
        .pill-group button { background: transparent; border: none; padding: 8px 16px; border-radius: 8px; font-size: 13px; color: var(--muted); cursor: pointer; font-weight: 500; transition: all 0.15s; display: inline-flex; align-items: center; gap: 6px; }
        .pill-group button:hover { color: var(--ink); }
        .pill-group button.active { background: var(--brand); color: #fff; font-weight: 600; box-shadow: 0 1px 3px rgba(0,104,255,0.35); }

        /* HEADER BUTTONS */
        .icon-btn { background: #fff; color: var(--ink); padding: 7px 14px; border-radius: 8px; font-size: 12px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-weight: 500; transition: all 0.15s; border: none; box-shadow: 0 1px 3px rgba(15,23,42,0.06), 0 0 0 1px rgba(15,23,42,0.04); }
        .icon-btn:hover { background: #f8fafc; box-shadow: 0 1px 3px rgba(15,23,42,0.1), 0 0 0 1px rgba(15,23,42,0.08); }
        .refresh-btn { background: var(--brand); color: #fff; border: none; padding: 7px 14px; border-radius: 8px; font-size: 12px; cursor: pointer; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 3px rgba(0,104,255,0.25); }
        .refresh-btn:hover { background: var(--brand-dark); }
        .refresh-btn:disabled { opacity: 0.5; cursor: wait; }
        .logout-btn { background: transparent; border: none; color: var(--muted); padding: 6px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: color 0.15s, background 0.15s; }
        .logout-btn:hover { color: var(--ink); background: #f1f5f9; }
        .ai-btn { background: linear-gradient(135deg, #a855f7 0%, #6366f1 100%); color: #fff; box-shadow: 0 1px 3px rgba(99,102,241,0.3); }
        .ai-btn:hover { background: linear-gradient(135deg, #9333ea 0%, #4f46e5 100%); color: #fff; }
        .ai-btn:disabled { opacity: 0.6; cursor: wait; }
        .ai-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 10.5px; padding: 2px 7px; border-radius: 999px; font-weight: 600; margin-left: 6px; }
        .ai-badge.waiting-joan { background: #fef3c7; color: #92400e; }
        .ai-badge.waiting-customer { background: #e0e7ff; color: #4338ca; }
        .ai-badge.resolved { background: #d1fae5; color: #047857; }
        .agent-note { margin: 8px 0 2px; padding: 8px 10px; border-radius: 8px; font-size: 12.5px; line-height: 1.45; background: #f5f3ff; color: #4c1d95; border: 1px solid #ede9fe; cursor: default; }
        .agent-note.draft { background: #ecfdf5; color: #065f46; border-color: #d1fae5; }
        .agent-note.error { background: #fef2f2; color: #991b1b; border-color: #fee2e2; }
        .agent-note.working { color: #6d28d9; }
        .agent-note a { color: inherit; text-decoration: underline; }
        .agent-note-text { margin-top: 4px; white-space: pre-wrap; font-weight: 400; }
        .agent-note-ficha { margin-top: 4px; font-size: 11.5px; opacity: .75; }
        .agent-chip { display: inline-block; margin: 6px 0 2px; padding: 2px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600; background: #f5f3ff; color: #5b21b6; border: 1px solid #ede9fe; }
        .agent-chip.draft { background: #ecfdf5; color: #065f46; border-color: #d1fae5; }
        .agent-chip.error { background: #fef2f2; color: #991b1b; border-color: #fee2e2; }
        .agent-chip.nodraft { background: #f3f4f6; color: #4b5563; border-color: #e5e7eb; }
        .agent-chip a { color: inherit; text-decoration: underline; }
        .modal-body .agent-note { margin: 0 0 12px; }
        .sops-btn { display: inline-flex; align-items: center; gap: 6px; }
        .sops-count { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: #f59e0b; color: #fff; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
        .sops-modal { max-width: 720px; }
        .sops-title { display: flex; align-items: center; gap: 8px; }
        .sops-list { list-style: none; margin: 0; padding: 0; }
        .sops-item { padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
        .sops-item:last-child { border-bottom: 0; }
        .sops-item-head { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 14px; }
        .sops-rank { width: 22px; height: 22px; border-radius: 999px; background: #fef3c7; color: #92400e; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
        .sops-times { font-size: 12px; color: #6b7280; }
        .sops-tag { padding: 1px 7px; border-radius: 6px; font-size: 11px; background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
        .sops-tag.joan { background: #ede9fe; border-color: #ddd6fe; color: #4c1d95; }
        .sops-example { font-size: 12.5px; color: #374151; margin: 4px 0 0 30px; }
        .sops-example a { color: #2563eb; text-decoration: underline; }
        .sops-foot { justify-content: flex-start; font-size: 12.5px; color: #6b7280; }
        .sops-hide { margin-left: auto; padding: 2px 8px; font-size: 11.5px; border: 1px solid #e5e7eb; border-radius: 6px; background: #fff; color: #6b7280; cursor: pointer; }
        .sops-hide:hover { background: #f9fafb; color: #111827; }

        /* SEARCH */
        .search-box { display: flex; align-items: center; gap: 8px; background: #f1f5f9; border-radius: 10px; padding: 8px 14px; flex: 1; max-width: 460px; transition: background 0.15s, box-shadow 0.15s; }
        .search-box:focus-within { background: #fff; box-shadow: 0 0 0 2px var(--brand); }
        .search-box input { border: none; outline: none; background: transparent; flex: 1; font-size: 13px; color: var(--ink); padding: 2px 0; }
        .search-box input::placeholder { color: #94a3b8; }
        .search-box .clear { background: none; border: none; cursor: pointer; color: #94a3b8; font-size: 16px; padding: 0; }
        .search-box .clear:hover { color: var(--ink); }
        .search-status { font-size: 12px; color: var(--muted); padding: 6px 22px; background: rgba(255,255,255,0.7); }
        .search-status .miss { color: #b91c1c; font-weight: 500; }

        /* FILTER ROW */
        .filter-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: 12px 22px; background: #fff; }
        .filter-row .label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }
        .filter-row .cat-btn { background: #f1f5f9; border: none; border-radius: 999px; padding: 6px 14px; font-size: 12px; cursor: pointer; color: var(--muted); font-weight: 500; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s; }
        .filter-row .cat-btn:hover { background: #e2e8f0; color: var(--ink); }
        .filter-row .cat-btn.active { background: var(--ink); color: #fff; }
        .filter-row .cat-btn .count { opacity: 0.6; font-size: 11px; }
        .waiting-toggle { background: #fff7ed; border: none; color: #b45309; padding: 6px 14px; border-radius: 999px; font-size: 12px; cursor: pointer; font-weight: 600; transition: all 0.15s; }
        .waiting-toggle:hover { background: #ffedd5; }
        .waiting-toggle.active { background: #f59e0b; color: #fff; }
        .cat-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; }

        /* BOARD */
        .board { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; padding: 18px 22px; min-height: calc(100vh - 130px); }
        @media (max-width: 900px) { .board { grid-template-columns: 1fr; } }
        .col { border-radius: 14px; padding: 14px; display: flex; flex-direction: column; min-width: 0; }
        .col[data-col="todo"]  { background: linear-gradient(180deg, #fee2e2 0%, #fef7f7 45%, #ffffff 100%); }
        .col[data-col="doing"] { background: linear-gradient(180deg, #fef3c7 0%, #fffdf3 45%, #ffffff 100%); }
        .col[data-col="done"]  { background: linear-gradient(180deg, #d1fae5 0%, #f5fdf7 45%, #ffffff 100%); }
        .col-header { display: flex; align-items: center; justify-content: space-between; padding: 4px 4px 12px; font-weight: 600; font-size: 12px; letter-spacing: 0.3px; text-transform: uppercase; }
        .col-header .col-title { display: inline-flex; align-items: center; gap: 8px; }
        .col-header .col-dot { width: 8px; height: 8px; border-radius: 50%; }
        .col[data-col="todo"]  .col-dot { background: #ef4444; }
        .col[data-col="doing"] .col-dot { background: #f59e0b; }
        .col[data-col="done"]  .col-dot { background: #10b981; }
        .col[data-col="todo"]  .col-header { color: #b91c1c; }
        .col[data-col="doing"] .col-header { color: #b45309; }
        .col[data-col="done"]  .col-header { color: #047857; }
        .col-header .count { background: #f1f5f9; color: var(--muted); border-radius: 999px; padding: 2px 10px; font-size: 11px; font-weight: 600; text-transform: none; letter-spacing: 0; }
        .col-header .col-actions { display: flex; gap: 6px; align-items: center; }
        .archive-all { background: #f1f5f9; border: 1px solid transparent; color: var(--muted); font-size: 11px; padding: 3px 10px; border-radius: 999px; cursor: pointer; text-transform: none; letter-spacing: 0; font-weight: 500; transition: all 0.15s; }
        .archive-all:hover { background: #e2e8f0; color: var(--ink); }
        .archive-all:disabled { opacity: 0.4; cursor: not-allowed; }

        /* CARDS */
        .cards { display: flex; flex-direction: column; gap: 8px; }
        .card { background: #fff; border-radius: 12px; padding: 12px 14px; cursor: pointer; transition: all 0.15s; position: relative; box-shadow: 0 1px 2px rgba(15,23,42,0.05), 0 0 0 1px rgba(15,23,42,0.03); }
        .card:hover { box-shadow: 0 4px 14px rgba(15,23,42,0.08), 0 0 0 1px rgba(15,23,42,0.06); transform: translateY(-1px); }
        .card.waiting { box-shadow: 0 1px 2px rgba(15,23,42,0.05), inset 3px 0 0 #f59e0b, 0 0 0 1px rgba(15,23,42,0.03); }
        .card.waiting:hover { box-shadow: 0 4px 14px rgba(15,23,42,0.08), inset 3px 0 0 #f59e0b, 0 0 0 1px rgba(15,23,42,0.06); }
        .card.is-new::before { content: ''; position: absolute; top: 12px; right: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--brand); box-shadow: 0 0 0 3px #fff; }
        .card.is-new .card-meta { padding-right: 16px; }
        /* "Mensajes nuevos" tipo WhatsApp — mayor y azul más saturado */
        .card.has-unread::after { content: ''; position: absolute; top: 10px; right: 10px; width: 10px; height: 10px; border-radius: 50%; background: #0068FF; box-shadow: 0 0 0 3px #fff, 0 2px 6px rgba(0,104,255,0.4); }
        .card.has-unread .card-meta { padding-right: 20px; }
        .card.has-unread .card-title { font-weight: 700; }
        .card-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; font-size: 11px; color: var(--muted); }
        .card-meta .left { display: inline-flex; align-items: center; gap: 6px; }
        .cat-tag { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.3px; }
        .cat-tag.acceso    { color: #b91c1c; }
        .cat-tag.reembolso { color: #c2410c; }
        .cat-tag.otro      { color: #4338ca; }
        .cat-tag .dot { width: 6px; height: 6px; border-radius: 50%; }
        .cat-tag.acceso    .dot { background: #dc2626; }
        .cat-tag.reembolso .dot { background: #ea580c; }
        .cat-tag.otro      .dot { background: #6366f1; }
        .cat-tag.dm        { color: #0f766e; }
        .cat-tag.dm        .dot { background: #14b8a6; }
        .card-summary.dm-preview { margin: 4px 0 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .dm-notice { background: #fefce8; color: #854d0e; padding: 8px 22px; font-size: 12.5px; border-top: 1px solid #fef08a; border-bottom: 1px solid #fef08a; }
        .dm-notice a { color: #854d0e; font-weight: 600; }
        .modal-note { font-size: 12px; color: var(--muted); margin-top: 10px; }
        .channel-tag { color: var(--muted); font-weight: 500; }
        .card-title { font-weight: 600; font-size: 13.5px; margin: 2px 0 0; line-height: 1.35; word-break: break-word; color: var(--ink); }
        .card-summary { font-size: 12px; color: #64748b; margin-bottom: 10px; line-height: 1.45; word-break: break-word; }
        .card-actions { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; opacity: 0; max-height: 0; overflow: hidden; margin-top: 0; transition: opacity 0.15s ease, max-height 0.2s ease, margin-top 0.2s ease; pointer-events: none; }
        .card:hover .card-actions, .card:focus-within .card-actions { opacity: 1; max-height: 60px; margin-top: 10px; pointer-events: auto; }
        .btn { background: #f1f5f9; color: var(--ink); padding: 5px 11px; border-radius: 7px; font-size: 11.5px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; font-weight: 500; transition: all 0.15s; border: none; }
        .btn:hover { background: #e2e8f0; }
        .btn-primary { background: var(--brand); color: #fff; }
        .btn-primary:hover { background: var(--brand-dark); }
        .btn-done { background: #dcfce7; color: #047857; }
        .btn-done:hover { background: #bbf7d0; }
        .btn-back { color: var(--muted); background: transparent; }
        .btn-back:hover { background: #f1f5f9; color: var(--ink); }
        .empty { text-align: center; color: #94a3b8; font-size: 12px; padding: 24px 8px; }
        .loading { text-align: center; padding: 48px 20px; color: var(--muted); grid-column: 1 / -1; }
        .spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid #e2e8f0; border-top-color: var(--brand); border-radius: 50%; animation: spin 0.8s linear infinite; vertical-align: middle; margin-right: 8px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .error { background: #fef2f2; color: #991b1b; padding: 12px 16px; border-radius: 8px; margin: 12px 22px; font-size: 12.5px; }

        /* ARCHIVED */
        details.archive { margin-top: 10px; padding: 8px 12px; background: rgba(255,255,255,0.6); border-radius: 10px; }
        details.archive summary { cursor: pointer; font-size: 11.5px; color: var(--muted); font-weight: 500; }
        details.archive .archived-item { font-size: 11.5px; padding: 6px 0; border-top: 1px solid rgba(15,23,42,0.06); display: flex; justify-content: space-between; gap: 6px; }
        details.archive .archived-item a { color: var(--brand); text-decoration: none; }
        details.archive .archived-item a:hover { text-decoration: underline; }
        .restore-btn { background: none; border: none; color: var(--brand); cursor: pointer; font-size: 11px; padding: 0; font-weight: 500; }
        .age-fresh { color: #047857; }
        .age-medium { color: #c2410c; }
        .age-old { color: #b91c1c; font-weight: 600; }
        .header-stats { display: inline-flex; gap: 6px; align-items: center; font-size: 11.5px; color: var(--muted); }
        .header-stats b { color: var(--ink); font-weight: 600; }
        .header-stats .sep { color: #cbd5e1; }
        .shared-tag { font-size: 10.5px; color: var(--muted); padding: 3px 8px; border-radius: 999px; background: #eef2f7; font-weight: 500; }
        .shared-tag.local { background: #fef3c7; color: #92400e; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.55); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
        .modal { background: #fff; border-radius: 12px; max-width: 720px; width: 100%; max-height: 85vh; display: flex; flex-direction: column; box-shadow: 0 20px 60px rgba(0,0,0,0.25); overflow: hidden; }
        .modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 14px 18px; border-bottom: 1px solid #e5e7eb; }
        .modal-header h2 { margin: 0; font-size: 15px; font-weight: 600; line-height: 1.35; }
        .modal-header .meta { font-size: 11px; color: #6b7280; margin-top: 4px; }
        .modal-close { background: none; border: none; font-size: 22px; line-height: 1; cursor: pointer; color: #6b7280; padding: 0 4px; }
        .modal-close:hover { color: #111; }
        .modal-body { overflow-y: auto; padding: 14px 18px; flex: 1; }
        .modal-msg { padding: 10px 12px; margin-bottom: 8px; border-radius: 8px; border-left: 4px solid #ddd; background: #fafbfc; }
        .modal-msg:last-child { margin-bottom: 0; }
        .modal-msg .author { font-weight: 700; font-size: 13px; }
        .modal-msg .time { font-size: 11px; color: #9ca3af; margin-left: 8px; font-weight: 400; }
        .modal-msg .text { font-size: 13.5px; color: #1f2937; margin-top: 4px; white-space: pre-wrap; word-break: break-word; line-height: 1.55; }
        .modal-msg .text .mention { background: #e0e7ff; color: #4338ca; padding: 1px 5px; border-radius: 4px; font-weight: 500; }
        .modal-msg .text .link { color: #2563eb; text-decoration: underline; }
        .modal-msg .text .link:hover { color: #1d4ed8; }
        .modal-footer { padding: 10px 18px; border-top: 1px solid #e5e7eb; display: flex; justify-content: flex-end; gap: 8px; background: #f8f9fb; }
        /* Undo bar — minimalista, oscuro, centrado abajo */
        .undo-bar { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #0f172a; color: #f8fafc; padding: 10px 16px; border-radius: 999px; font-size: 13px; display: flex; align-items: center; gap: 14px; box-shadow: 0 10px 30px rgba(15,23,42,0.25); z-index: 200; animation: undoIn 0.18s ease-out; }
        .undo-bar .undo-label { font-weight: 500; }
        .undo-bar button { background: none; border: none; color: #93c5fd; cursor: pointer; font-size: 13px; font-weight: 600; padding: 0; }
        .undo-bar button:hover { color: #dbeafe; }
        .undo-bar .close { color: #64748b; font-size: 16px; margin-left: 2px; line-height: 1; }
        .undo-bar .close:hover { color: #cbd5e1; }
        @keyframes undoIn { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
      ` }} />

      <div className="header">
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="https://comisiones-app-inky.vercel.app/static/logo-ico.png" alt="ICO" />
          <div>
            <h1>Pipeline de Incidencias</h1>
            <div className="header-stats">
              <span><b>{filtered.length}</b> hilos</span>
              <span className="sep">·</span>
              <span><b>{waitingCount}</b> esperan respuesta</span>
              <span className="sep">·</span>
              <span><b>{buckets.doing.length}</b> en progreso</span>
              <span className="sep">·</span>
              <span><b>{buckets.done.length}</b> hechos</span>
              <span className={`shared-tag${sharedMode ? '' : ' local'}`} title={sharedMode ? 'Estado compartido entre todos los usuarios' : 'Estado solo en este navegador'}>
                {sharedMode ? 'Compartido' : 'Local'}
              </span>
            </div>
          </div>
        </div>
        <div className="header-right">
          <a className="icon-btn" href="/admin" title="Gestión de usuarios">Usuarios</a>
          <a className="icon-btn" href="/manual" target="_blank" rel="noopener noreferrer" title="Manual de uso">Manual</a>
          <button className="icon-btn sops-btn" onClick={openSops} title="Casos que se repiten y te esperan a ti (último mes)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> SOPs
            {sops && sops.groups && sops.groups.length > 0 && <span className="sops-count">{sops.groups.length}</span>}
          </button>
          <button
            className="icon-btn ai-btn"
            onClick={analyzeAll}
            disabled={!!aiProgress || loading}
            title={'Clasificar hilos de Por revisar con IA (resueltos → Hecho, resto → badge). Se hace solo de lunes a viernes a las 16:00.'
              + (lastSweep && lastSweep.at ? ` Última revisión automática: ${new Date(lastSweep.at).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` + (lastSweep.error ? ' (falló)' : ` · ${lastSweep.classified || 0} revisados · ${lastSweep.agents || 0} a los agentes`) : '')}
          >
            {aiProgress ? `IA ${aiProgress.done}/${aiProgress.total}` : '✨ Revisar con IA'}
          </button>
          <button className="refresh-btn" onClick={loadAll} disabled={loading}>
            {loading ? 'Cargando…' : 'Refrescar'}
          </button>
          <button
            className="logout-btn"
            onClick={async () => {
              try { await fetch('/api/login', { method: 'DELETE' }); } catch (e) {}
              window.location.href = '/login';
            }}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
          </button>
        </div>
      </div>

      {!dmsInfo.hidden && dmsInfo.error === 'missing_scope' && (
        <div className="dm-notice">
          Para ver tus mensajes privados falta darle permiso al panel en Slack.{' '}
          <a href="/manual#mensajes-privados" target="_blank" rel="noopener noreferrer">Cómo hacerlo</a>
        </div>
      )}

      {sopsOpen && (
        <div className="modal-overlay" onClick={closeSops}>
          <div className="modal sops-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="sops-title"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> SOPs por documentar</h2>
                <div className="meta">Casos del último mes para los que el manual no tiene ficha. Ordenados por las veces que han salido. Si ya está explicado o es algo puntual, pulsa «Quitar de la lista» y no vuelve a salir.</div>
              </div>
              <button className="modal-close" onClick={closeSops} aria-label="Cerrar">×</button>
            </div>
            <div className="modal-body">
              {(!sops || sops.loading) && <div className="loading"><span className="spinner"></span> Cargando…</div>}
              {sops && !sops.loading && sops.error && <div className="empty">No se ha podido cargar: {sops.error}</div>}
              {sops && !sops.loading && !sops.error && sops.groups.length === 0 && (
                <div className="empty">Todavía no hay casos apuntados. La lista se llena a medida que los agentes trabajan los hilos.</div>
              )}
              {sops && !sops.loading && sops.groups.length > 0 && (
                <ol className="sops-list">
                  {sops.groups.map((g, idx) => (
                    <li key={g.tema} className="sops-item">
                      <div className="sops-item-head">
                        <span className="sops-rank">{idx + 1}</span>
                        <b>{g.tema}</b>
                        <span className="sops-times">{g.count} {g.count === 1 ? 'vez' : 'veces'}</span>
                        {g.sinFicha > 0 && <span className="sops-tag">sin ficha</span>}
                        {g.dependeJoan > 0 && <span className="sops-tag joan">depende de ti</span>}
                        <button className="sops-hide" onClick={() => hideSop(g.tema)} title="Ya está explicado o no es un SOP (es algo puntual): no vuelve a salir">Quitar de la lista</button>
                      </div>
                      {g.ejemplos.map((e, i) => (
                        <div key={i} className="sops-example">
                          {e.link ? <a href={e.link} target="slack-thread" rel="noopener noreferrer">{e.title || 'Ver hilo'}</a> : (e.title || '—')}
                          {e.porQue && <span> — {e.porQue}</span>}
                        </div>
                      ))}
                    </li>
                  ))}
                </ol>
              )}
            </div>
            {sops && !sops.loading && sops.groups.length > 0 && (
              <div className="modal-footer sops-foot">Elige el primero y mándale a Claude un audio contando cómo lo haces. Lo convierte en una ficha del manual.</div>
            )}
          </div>
        </div>
      )}

      <div className="channel-row">
        <div className="pill-group">
          <button className={activeFilter === 'all' ? 'active' : ''} onClick={() => setActiveFilter('all')}>Todos</button>
          {config.channels.map(c => (
            <button key={c.id} className={activeFilter === c.id ? 'active' : ''} onClick={() => setActiveFilter(c.id)}>
              {channelLabel(c.id)}
            </button>
          ))}
          {!dmsInfo.hidden && (
            <button
              className={activeFilter === DM_FILTER ? 'active' : ''}
              onClick={() => setActiveFilter(DM_FILTER)}
              title={dmsInfo.since ? `Mensajes privados nuevos desde el ${formatTs(dmsInfo.since)}` : 'Mensajes privados y grupos privados'}
            >
              Mensajes privados
            </button>
          )}
        </div>
      </div>

      <div className="filter-row">
        <div className="search-box">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>
          <input
            type="text"
            placeholder="Pega un link de Slack o busca por texto…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear" onClick={() => setSearchQuery('')} aria-label="Limpiar">×</button>
          )}
        </div>
        <button
          className={`waiting-toggle${onlyWaiting ? ' active' : ''}`}
          onClick={() => setOnlyWaiting(v => !v)}
          title="Mostrar solo hilos donde se espera respuesta tuya"
        >
          Espera mi respuesta ({cases.filter(c => c.waitingForMe).length})
        </button>
        <span style={{ width: 4 }} />
        <span className="label">Categoría</span>
        {[
          { key: 'all', label: 'Todas', dot: null },
          { key: 'acceso', label: 'Acceso', dot: '#dc2626' },
          { key: 'reembolso', label: 'Reembolso', dot: '#ea580c' },
          { key: 'otro', label: 'Otro', dot: '#6366f1' },
        ].map(cat => {
          const count = cat.key === 'all'
            ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
            : (categoryCounts[cat.key] || 0);
          return (
            <button key={cat.key} className={`cat-btn${activeCategory === cat.key ? ' active' : ''}`} onClick={() => setActiveCategory(cat.key)}>
              {cat.dot && <span className="cat-dot" style={{ background: cat.dot }} />}
              {cat.label} <span className="count">{count}</span>
            </button>
          );
        })}
      </div>
      {trimmedQuery && (
        <div className="search-status">
          {parsedUrl ? (
            filtered.length > 0
              ? <>Link Slack → encontrado en <b>{channelLabel(parsedUrl.channelId)}</b></>
              : <span className="miss">Link Slack → <b>no encontrado</b> en el pipeline (puede estar fuera de los últimos 14 días o en un canal no monitorizado)</span>
          ) : (
            <>Filtrando por <b>"{trimmedQuery}"</b> → {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}</>
          )}
        </div>
      )}

      {error && <div className="error">Error: {error}</div>}

      <div className="board">
        {loading ? (
          <div className="loading"><span className="spinner"></span> {progress || 'Cargando…'}</div>
        ) : (
          ['todo', 'doing', 'done'].map(colKey => {
            const labels = { todo: 'Por revisar', doing: 'En progreso', done: 'Hecho' };
            const empties = { todo: 'Sin pendientes', doing: 'Nada en progreso', done: 'Aún nada cerrado' };
            const items = buckets[colKey];
            return (
              <div key={colKey} className="col" data-col={colKey}>
                <div className="col-header">
                  <span className="col-title">
                    <span className="col-dot" />
                    {labels[colKey]}
                  </span>
                  <span className="col-actions">
                    {colKey === 'done' && (
                      <button className="archive-all" onClick={archiveAllDone} disabled={items.length === 0} title="Archivar todas las tarjetas de Hecho">
                        Archivar todos
                      </button>
                    )}
                    <span className="count">{items.length}</span>
                  </span>
                </div>
                <div className="cards">
                  {items.length === 0 ? (
                    <div className="empty">{empties[colKey]}</div>
                  ) : items.map(c => {
                    const age = ageFromTs(c.ts);
                    return (
                      <div key={c.id} className={(() => {
                        const sc = state.cases[c.id] || {};
                        const hasUnread = sc.lastViewedTs && c.lastMessageTs && c.lastMessageTs > sc.lastViewedTs;
                        const isNew = lastSeenTs && parseFloat(c.ts) > lastSeenTs;
                        return `card${c.waitingForMe ? ' waiting' : ''}${hasUnread ? ' has-unread' : isNew ? ' is-new' : ''}`;
                      })()} onClick={() => openModal(c)}>
                        <div className="card-meta">
                          <span className="left">
                            {c.isDm ? (
                              <span className="cat-tag dm">
                                <span className="dot" />
                                {c.dmType === 'mpim' ? 'Grupo privado' : 'Privado'}
                              </span>
                            ) : (
                              <>
                                <span className={`cat-tag ${c.category.key}`}>
                                  <span className="dot" />
                                  {c.category.key === 'acceso' ? 'Acceso' : c.category.key === 'reembolso' ? 'Reembolso' : 'Otro'}
                                </span>
                                <span className="channel-tag">#{channelLabel(c.channelId)}</span>
                              </>
                            )}
                            {(() => {
                              const v = state.cases[c.id]?.aiVerdict;
                              const conf = state.cases[c.id]?.aiConfidence;
                              const r = state.cases[c.id]?.aiReason;
                              if (v === 'ESPERA_JOAN') return <span className="ai-badge waiting-joan" title={r || ''}>⚡ Tú</span>;
                              if (v === 'EN_CURSO' || v === 'ESPERA_CLIENTE') return <span className="ai-badge waiting-customer" title={r || ''}>⏳ En curso</span>;
                              if (v === 'RESUELTO') return <span className="ai-badge resolved" title={r || ''}>✓ IA{conf === 'low' ? ' ?' : ''}</span>;
                              return null;
                            })()}
                          </span>
                          <span className={age.cls}>{age.text}</span>
                        </div>
                        <div className="card-title">{c.title}</div>
                        {(() => {
                          // Etiqueta corta del agente. La nota completa se ve al abrir la tarjeta.
                          const s = state.cases[c.id] || {};
                          if (!s.agentStatus) return null;
                          if (s.agentStatus === 'working') {
                            const stale = s.agentAt && Date.now() - s.agentAt > 45 * 60 * 1000;
                            return <div className="agent-chip working" onClick={(e) => e.stopPropagation()}>
                              {stale ? 'El agente no ha terminado' : 'Agente trabajando…'}
                              {stale && s.agentSessionUrl && <> · <a href={s.agentSessionUrl} target="_blank" rel="noopener noreferrer">ver qué pasó</a></>}
                            </div>;
                          }
                          const label = s.agentStatus === 'draft' ? 'Borrador listo'
                            : s.agentStatus === 'error' ? 'El agente no pudo terminarlo'
                            : 'Revisado, sin borrador';
                          return <div className={`agent-chip ${s.agentStatus}`}>{label}</div>;
                        })()}
                        {c.isDm && c.lastText && <div className="card-summary dm-preview">{c.lastText}</div>}
                        <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                          <a className="btn btn-primary" href={c.deepLink || c.link} target="slack-thread" rel="noopener noreferrer">{c.isDm ? 'Abrir chat' : 'Ver hilo'}</a>
                          {colKey === 'todo' && (
                            <>
                              <button className="btn" onClick={() => setCaseStatus(c.id, 'doing')}>En progreso</button>
                              <button className="btn btn-done" onClick={() => setCaseStatus(c.id, 'done')}>Hecho</button>
                            </>
                          )}
                          {colKey === 'doing' && (
                            <>
                              <button className="btn btn-back" onClick={() => setCaseStatus(c.id, 'todo')}>Por revisar</button>
                              <button className="btn btn-done" onClick={() => setCaseStatus(c.id, 'done')}>Hecho</button>
                            </>
                          )}
                          {colKey === 'done' && (
                            <>
                              <button className="btn btn-back" onClick={() => setCaseStatus(c.id, 'doing')}>Reabrir</button>
                              <button className="btn btn-back" onClick={() => archiveCase(c.id)}>Archivar</button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* archived section */}
                {colKey === 'done' && archived.length > 0 && (
                  <details className="archive">
                    <summary>Archivados ({archived.length})</summary>
                    {archived.map(c => (
                      <div key={c.id} className="archived-item">
                        <a href={c.link} target="_blank" rel="noopener noreferrer">{c.title}</a>
                        <button className="restore-btn" onClick={() => restoreCase(c.id)}>↩ restaurar</button>
                      </div>
                    ))}
                  </details>
                )}
              </div>
            );
          })
        )}
      </div>

      {undoAction && (
        <div className="undo-bar">
          <span className="undo-label">{undoAction.label}</span>
          <button onClick={undoAction.run}>Deshacer</button>
          <button className="close" onClick={() => setUndoAction(null)} aria-label="Cerrar">×</button>
        </div>
      )}

      {modalCase && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ minWidth: 0 }}>
                <h2>{modalCase.title}</h2>
                <div className="meta">
                  {modalCase.isDm ? (
                    <>
                      <span className="cat-tag dm"><span className="dot" />{modalCase.dmType === 'mpim' ? 'Grupo privado' : 'Mensaje privado'}</span>
                      {' · '}{modalCase.waitingForMe ? 'Espera tu respuesta' : 'Ya has contestado'}
                    </>
                  ) : (
                    <>
                      <span className={`badge ${modalCase.category.cls}`}>{modalCase.category.label}</span>{' '}
                      <span className="channel-tag">#{channelLabel(modalCase.channelId)}</span>
                      {' · '}{modalMessages.length || modalCase.replyCount + 1} mensajes
                    </>
                  )}
                </div>
              </div>
              <button className="modal-close" onClick={closeModal} aria-label="Cerrar">×</button>
            </div>
            <div className="modal-body">
              {(() => {
                const s = state.cases[modalCase.id] || {};
                if (!s.agentStatus || s.agentStatus === 'working' || !s.agentNote) return null;
                const head = s.agentStatus === 'draft' ? 'Borrador listo en el hilo'
                  : s.agentStatus === 'error' ? 'El agente no pudo terminarlo' : 'Revisado, sin borrador';
                return (
                  <div className={`agent-note ${s.agentStatus}`}>
                    <strong>Agente · {head}{s.agentCase ? ` · ${s.agentCase}` : ''}</strong>
                    <div className="agent-note-text">{s.agentNote}</div>
                    {s.agentFicha && <div className="agent-note-ficha">Ficha: {s.agentFicha}</div>}
                  </div>
                );
              })()}
              {modalLoading ? (
                <div className="loading"><span className="spinner"></span> Cargando hilo…</div>
              ) : modalMessages.length === 0 ? (
                <div className="empty">
                  {modalError === 'ratelimited'
                    ? 'Slack va saturado ahora mismo y no deja leer el hilo.'
                    : 'No se pudo cargar el hilo.'}
                  {!modalCase.isDm && (
                    <div style={{ marginTop: 10 }}>
                      <button className="btn" onClick={() => openModal(modalCase)}>Reintentar</button>
                    </div>
                  )}
                </div>
              ) : modalMessages.map((m, i) => {
                const uid = (m && m.user) || '';
                const color = colorForUser(uid);
                const author = (m && modalUsers[uid]) || uid || 'desconocido';
                return (
                  <div key={(m && m.ts) || i} className="modal-msg" style={{ borderLeftColor: color, background: color + '0d' }}>
                    <div>
                      <span className="author" style={{ color }}>{author}</span>
                      <span className="time">{m && m.ts ? formatTs(m.ts) : ''}</span>
                    </div>
                    <div className="text">{formatSlackText(m && m.text, modalUsers)}</div>
                  </div>
                );
              })}
              {modalStale && !modalLoading && (
                <div className="modal-note">Slack va saturado ahora mismo: esto es el hilo tal como estaba al cargar el panel. Lo más nuevo está en «Abrir en Slack».</div>
              )}
              {modalCase.isDm && (
                <div className="modal-note">Aquí solo se ve lo último que te escribieron (y tu respuesta, si ya contestaste). La conversación completa está en Slack.</div>
              )}
            </div>
            <div className="modal-footer">
              <a className="btn btn-primary" href={modalCase.deepLink || modalCase.link} target="slack-thread" rel="noopener noreferrer">💬 Abrir en Slack</a>
              <span style={{ flex: 1 }} />
              {(() => {
                const cur = state.cases[modalCase.id]?.status || 'todo';
                const doAction = (newStatus) => { setCaseStatus(modalCase.id, newStatus); closeModal(); };
                const doArchive = () => { archiveCase(modalCase.id); closeModal(); };
                return (
                  <>
                    {cur === 'todo' && (
                      <>
                        <button className="btn" onClick={() => doAction('doing')}>▶ En progreso</button>
                        <button className="btn btn-done" onClick={() => doAction('done')}>✓ Hecho</button>
                      </>
                    )}
                    {cur === 'doing' && (
                      <>
                        <button className="btn btn-back" onClick={() => doAction('todo')}>← Por revisar</button>
                        <button className="btn btn-done" onClick={() => doAction('done')}>✓ Hecho</button>
                      </>
                    )}
                    {cur === 'done' && (
                      <>
                        <button className="btn btn-back" onClick={() => doAction('doing')}>↩ Reabrir</button>
                        <button className="btn btn-back" onClick={doArchive}>🗑 Archivar</button>
                      </>
                    )}
                  </>
                );
              })()}
              <button className="btn" onClick={closeModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
