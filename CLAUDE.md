# Pipeline Incidencias Ventas — Contexto para Claude Code

Lee este archivo entero antes de empezar a hacer cambios.

## Qué es esto

Dashboard Kanban (Por revisar / En progreso / Hecho) que lee 3 canales de Slack del workspace de Adrià Solà Pastor (ICO/Fidelio) y muestra cada hilo abierto como una tarjeta con link directo al hilo. Pensado para que Joan Anton Torelló (COO) gestione las incidencias de ventas/pagos sin perderse hilos.

Producción: https://slack-incident-agent.vercel.app
Repo: https://github.com/joanantontorello/slack-incident-agent

## Stack

- **Next.js 14** (App Router, JavaScript — no TypeScript)
- **React 18** (componente cliente con `'use client'`)
- **Vercel** (deploy automático desde rama `main`)
- **Slack Web API** (token bot, scopes: `channels:history`, `channels:read`, `groups:history`, `groups:read`, `users:read`)
- **localStorage** para persistir el estado del Kanban (qué casos están en cada columna)
- **Basic auth** vía middleware (`BASIC_AUTH_USER` / `BASIC_AUTH_PASS`)

## Estructura

```
.
├── app/
│   ├── layout.js              # Layout root
│   ├── page.js                # Dashboard completo (UI + lógica de fetch)
│   ├── error.js               # Error boundary global
│   ├── lib/slack.js           # Helper slackFetch() y getters de env vars
│   └── api/
│       ├── config/route.js    # GET → { myUserId, channels, team } (cachea auth.test)
│       ├── messages/route.js  # GET ?days=N → { channels: [{channel, filter, messages: []}] }
│       ├── thread/route.js    # GET ?channel=X&ts=Y → { messages: [] }
│       └── users/route.js     # GET ?ids=U1,U2 → { users: { U1: "Nombre", ... } }
├── middleware.js              # Basic auth en todas las rutas
├── package.json, next.config.mjs, .gitignore, .env.example
└── README.md                  # Instrucciones de deploy desde cero
```

## Variables de entorno (ya configuradas en Vercel)

| Var | Para qué |
|---|---|
| `SLACK_BOT_TOKEN` | Token `xoxb-...` de la app de Slack «Joan Anton Slack Bot» (A0B65NPFUP4) |
| `MY_USER_ID` | `U08N1C4B9PC` (Joan Anton) — usado para detectar "espera respuesta tuya" |
| `SLACK_CHANNELS` | `C0A0W5N0LUC,C097D0JTL48,C096QADCNMQ:mention` — formato `ID` o `ID:mention` (solo donde mencionan a `MY_USER_ID`) |
| `BASIC_AUTH_USER` / `BASIC_AUTH_PASS` | Login del dashboard |

Canales actuales:
- `C0A0W5N0LUC` → `#división-ventas-incidencias-pagos` (todos los hilos)
- `C097D0JTL48` → `#división-ventas-administración` (todos los hilos)
- `C096QADCNMQ` → `#división-ventas-general` (solo menciones a Joan Anton)

## Flujo de carga (page.js → loadAll)

1. `GET /api/config` → ids de canales, mi user id, team URL (para construir links).
2. `GET /api/messages?days=14` → últimos mensajes de cada canal (en paralelo).
3. Para cada mensaje con `reply_count > 0` (o en canal `:mention`, también mensajes sueltos que me mencionen): `GET /api/thread?channel=X&ts=Y` con **concurrencia 6**.
4. `GET /api/users?ids=U1,U2,...` resuelve user IDs a nombres.
5. El frontend construye los "casos", clasifica por categoría (acceso/reembolso/otro), y determina `waitingForMe` heurísticamente (última respuesta no es mía Y se me menciona en el hilo).
6. Render en 3 columnas. Estado por caso guardado en `localStorage` bajo `pipeline_incidencias_v1`.

## Decisiones de diseño importantes

- **Las API routes nunca devuelven 500.** Si Slack rechaza un canal/hilo (bot no invitado, hilo borrado, rate limit…) devuelven `{ messages: [], slackError: "..." }` con status 200. Así un hilo problemático no rompe la página entera.
- **El loop que construye casos en `page.js` está en `try/catch` por hilo** — un hilo con formato raro (bot Airtable, message_changed…) se ignora en silencio.
- **Links a hilos**: usamos `${team.url}/archives/{channel}/p{ts_no_dot}` (formato directo del workspace). El team URL se obtiene una sola vez via `auth.test` y se cachea en memoria del Vercel function.
- **`shortenText`** limpia `<mailto:...>`, `<tel:...>`, `<@U...>`, `<!channel>` antes de mostrar.
- **Sort**: dentro de cada columna, primero los `waitingForMe`, luego por antigüedad (los más viejos primero — "esto lleva ahí 10 días").

## Mensajes privados (DMs y grupos privados)

- `GET /api/dms` lee los privados **nuevos** de Joan con `SLACK_USER_TOKEN` (no con el bot). Solo cuenta lo que llega después de `dm-since` en KV, que se fija la primera vez; el historial antiguo no entra.
- Hacen falta los permisos de usuario `im:read`, `im:history`, `mpim:read`, `mpim:history` en la app de Slack. Sin ellos la ruta devuelve `error: 'missing_scope'` y el panel enseña el aviso amarillo con el enlace a `/manual#mensajes-privados`.
- **Quién los ve:** solo las cuentas de `DM_VIEWERS` (separadas por comas). Si no existe, solo las de `BASIC_AUTH_USERS`/`BASIC_AUTH_USER` (las «de sistema»). Los usuarios creados desde /admin reciben `{ dms: [], hidden: true }` y no ven ni el botón ni el aviso.
- Tarjetas con id `dm:<canal>`. Filtro «Mensajes privados» en la barra de canales.

## Agentes de IA (botón «Revisar con IA»)

- Tras clasificar, `analyzeAll` (page.js) manda los hilos `aiVerdict === 'ESPERA_JOAN'` o `waitingForMe` (primero los ESPERA_JOAN) a `POST /api/agents` (máx. 15; no repite un hilo en 20 h si no hay mensajes nuevos).
- `/api/agents` crea un PASE de un solo uso en KV (`pipeline-agent-run:<pase>`, caduca 6 h), lee `/manual` como texto y dispara la rutina de Claude Code «Agentes del Pipeline de Incidencias» (`trig_01TZwkDsyUA5vp1RTefau9qr`, https://claude.ai/code/routines/trig_01TZwkDsyUA5vp1RTefau9qr) con `ROUTINE_FIRE_URL` + `ROUTINE_FIRE_TOKEN`.
- La rutina (prompt en `agents/prompt-rutina.md`; si se cambia, actualizarlo también en la rutina) solo usa los conectores Slack y Airtable: lee, deja borrador con `slack_send_message_draft` y devuelve la nota a `POST /api/agents/result` (público en el middleware, validado con el pase).
- El entorno de la nube necesita `slack-incident-agent.vercel.app` en «Allowed domains» para poder devolver las notas.
- **URL pública:** `launchAgents` usa `publicOrigin()` (`APP_URL` o, si no existe, `VERCEL_PROJECT_PRODUCTION_URL`) para leer `/manual` y para `URL_RESULTADOS`, nunca la URL interna del deploy (`slack-incident-agent-xxxx-….vercel.app`), que está tras el login de Vercel. Si el manual no se puede leer (login de Vercel, error o vacío) **no se lanza la rutina** y el error queda en `lastSweep.agentError`.
- Campos en el estado del caso: `agentStatus` (working/draft/nodraft/error), `agentNote`, `agentCase`, `agentFicha`, `agentAt`, `agentDoneAt`, `agentDraftAt`, `agentSessionUrl`.
- La lógica común está en `app/lib/agents.js` (`selectForAgents`, `launchAgents`) y la clasificación en `app/lib/classify.js`.
- **Un borrador por hilo:** si `agentDraftAt` existe y Joan no ha escrito en el hilo desde entonces, el hilo va con `ya_tiene_borrador=sí` y el agente devuelve estado `nota` (no crea otro borrador).

## Revisión automática (lunes a viernes, 16:00 Madrid)

- `vercel.json` llama a `GET /api/cron/revision` a las 14:00 y a las 15:00 UTC. La ruta solo actúa si en Madrid son las 16 h de un día laborable (así se salva el cambio de hora) y como mucho una vez al día (`pipeline-auto-sweep:<fecha>` con SET NX).
- Es pública en el middleware (no necesita CRON_SECRET; si existe, también vale `Authorization: Bearer <CRON_SECRET>` a cualquier hora). `?dry=1` solo cuenta hilos.
- `app/lib/sweep.js` (`runSweep`) repite en el servidor lo de `loadAll` + `analyzeAll`: lee 14 días + tarjetas pendientes antiguas, ✅ de Slack → Hecho, clasifica, mueve los RESUELTO high/medium a Hecho (pone ✅ y marca leído) y lanza agentes. El resumen queda en `pipeline-auto-sweep-last` (lo devuelve `GET /api/agents` como `lastSweep`).

## SOPs por enseñar

- El agente manda también `ficha`, `tema`, `sin_ficha`, `depende_de_joan`, `por_que`. `/api/agents/result` lo guarda en la lista KV `pipeline-agent-log` (máx. 3000).
- `GET /api/agents/sops` agrupa por tema los del último mes con `sin_ficha` o `depende_de_joan` (un hilo cuenta una vez por tema). El panel lo enseña en una ventana desde el botón «SOPs» (icono de libro, con el número de casos).
- Al lanzar agentes se pasan los `TEMAS_YA_USADOS` para que reutilicen el mismo nombre y se puedan agrupar.

## Estado actual

✅ Funciona en producción. Filtros por canal, mover tarjetas entre columnas, links abren el hilo correcto en Slack. Estado persiste en localStorage del navegador.

## Limitaciones conocidas / bugs menores

- El estado de las tarjetas (qué columna) es por navegador (localStorage). Si abres en móvil y desktop, cada uno tiene su estado. Para sincronizar haría falta un backend (Vercel KV, Upstash Redis, Supabase, etc.).
- La heurística `waitingForMe` es básica (texto incluye `MY_USER_ID`). Puede dar falsos positivos si me mencionan al principio del hilo pero ya he respondido más tarde sin que la última respuesta sea mía.
- No hay refresco automático. Tienes que pulsar "↻ Refrescar" o recargar la página.
- Cargar todo tarda 5-15s porque hace ~160 llamadas a `/api/thread` (concurrencia 6). Se podría optimizar con un endpoint único que haga todo en backend.
- El bot tiene scope `channels:history` + `groups:history`. Si añades un canal nuevo, hay que invitarlo: `/invite @Joan Anton Slack Bot` dentro del canal.

## Mejoras posibles (orden de utilidad sugerido)

1. **Sincronizar estado entre dispositivos** → Vercel KV o Upstash Redis. Reemplaza el localStorage por fetch a `/api/state`.
2. **Refresco automático** cada N minutos (setInterval en loadAll).
3. **Notificación push** (Telegram bot ya configurado en otras skills de Cowork) cuando aparece un nuevo hilo "waitingForMe".
4. **Búsqueda / filtrado por texto** dentro del board.
5. **Tagging manual** (etiquetas custom además de la auto-categoría).
6. **Drag & drop** entre columnas (ahora son botones).
7. **Vista móvil mejorada** (ya hay un media query a 800px pero podría pulirse).
8. **Resaltar hilos nuevos** desde la última visita (comparar ts contra `lastSeenTs` en localStorage).
9. **Endpoint único agregado** `/api/dashboard` que devuelve los casos ya procesados desde el backend (menos round-trips, mejor con muchos canales).
10. **Otros canales**: añadir a `SLACK_CHANNELS` en Vercel y re-deploy.

## Cómo iterar

```bash
# Instalación local
npm install
cp .env.example .env.local   # copia los valores de Vercel
npm run dev                  # http://localhost:3000

# Deploy (cualquier push a main lo dispara)
git add .
git commit -m "feat: ..."
git push
```

## Datos del workspace Slack (para que no haya que buscarlos)

- Workspace: Adrià Solà Pastor (ICO/Fidelio)
- App de Slack: «Joan Anton Slack Bot» (A0B65NPFUP4, creada por Joan Anton). Antes se pensó llamarla "ICO Pipeline Bot"; ese nombre no existe en Slack.
- Mi user ID: `U08N1C4B9PC`
- Otros user IDs habituales (por si necesitas filtros): Alex `U0AM3M7G8DN`, Alba `U0AFN2JPC9Y`, Marco `U09KZ7Q43F1`, Silvia `U07D4H2BEH4`, Silvestre `U09MTUF0DC4`, Lautaro `U0B102S2N6Q`, Irene `U09MTUC07EY`, Adrià `U06RB6CQP40`.
