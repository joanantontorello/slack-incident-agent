export const metadata = { title: 'Manual — Pipeline Incidencias' };

const STYLES = `
        :root { color-scheme: light; }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
          color: #1f2937; background: #f8fafc;
          line-height: 1.6;
        }
        .top {
          background: #fff; border-bottom: 1px solid #e5e7eb;
          padding: 10px 20px; display: flex; align-items: center;
          justify-content: space-between; position: sticky; top: 0; z-index: 10;
        }
        .top a { color: #4f46e5; text-decoration: none; font-weight: 500; font-size: 13px; }
        .top a:hover { text-decoration: underline; }
        .top .brand { color: #111; font-weight: 600; font-size: 14px; }
        .wrap { max-width: 780px; margin: 0 auto; padding: 32px 20px 60px; }
        h1 {
          font-size: 28px; font-weight: 700; margin: 0 0 6px; color: #0f172a;
          letter-spacing: -0.5px;
        }
        .subtitle { color: #64748b; font-size: 14px; margin-bottom: 32px; }
        h2 {
          font-size: 20px; font-weight: 700; margin: 36px 0 12px; color: #0f172a;
          padding-bottom: 6px; border-bottom: 2px solid #e2e8f0;
        }
        h3 {
          font-size: 16px; font-weight: 700; margin: 24px 0 8px; color: #1e293b;
        }
        h4 {
          font-size: 14px; font-weight: 700; margin: 18px 0 6px; color: #334155;
          text-transform: uppercase; letter-spacing: 0.5px;
        }
        p, li { font-size: 14.5px; }
        ol, ul { padding-left: 22px; }
        li { margin: 4px 0; }
        code {
          background: #eef2ff; color: #4338ca; padding: 1px 6px;
          border-radius: 4px; font-size: 13px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        blockquote {
          border-left: 3px solid #a5b4fc; background: #eef2ff;
          padding: 10px 14px; margin: 10px 0; border-radius: 4px;
          font-size: 13.5px; color: #3730a3;
        }
        blockquote code { background: #c7d2fe; color: #312e81; }
        table {
          width: 100%; border-collapse: collapse; margin: 12px 0;
          font-size: 13.5px;
        }
        th, td {
          text-align: left; padding: 8px 10px;
          border-bottom: 1px solid #e2e8f0;
        }
        th { background: #f8fafc; font-weight: 600; color: #334155; }
        tr:last-child td { border-bottom: none; }
        .callout {
          background: #fef3c7; border-left: 4px solid #f59e0b;
          padding: 12px 16px; border-radius: 6px; margin: 20px 0;
          font-size: 14px; color: #78350f;
        }
        .callout.info { background: #dbeafe; border-color: #3b82f6; color: #1e3a8a; }
        .callout.ok { background: #d1fae5; border-color: #10b981; color: #065f46; }
        .step {
          background: #fff; border: 1px solid #e5e7eb; border-radius: 8px;
          padding: 14px 18px; margin: 12px 0;
        }
        .step h4 { margin-top: 0; }
        .step.reembolso { border-left: 4px solid #f97316; }
        .step.acceso { border-left: 4px solid #dc2626; }
        .step.otro { border-left: 4px solid #4338ca; }
        .badge {
          display: inline-block; padding: 2px 8px; border-radius: 10px;
          font-size: 11px; font-weight: 600; margin-right: 6px;
          text-transform: uppercase; letter-spacing: 0.3px;
        }
        .badge-reembolso { background: #ffedd5; color: #c2410c; }
        .badge-acceso { background: #fee2e2; color: #b91c1c; }
        .badge-otro { background: #e0e7ff; color: #4338ca; }
        hr { border: none; border-top: 1px solid #e2e8f0; margin: 32px 0; }
        h2[id] { scroll-margin-top: 64px; }
        .footer-note {
          margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0;
          font-size: 12px; color: #94a3b8; text-align: center;
        }
        .footer-note a { color: #64748b; }
`;

export default function ManualPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div className="top">
        <span className="brand">📋 Pipeline Incidencias — Manual</span>
        <a href="/">← Volver al dashboard</a>
      </div>

      <div className="wrap">
        <h1>Manual de uso</h1>
        <p className="subtitle">
          Dashboard interno para gestionar las incidencias que entran por Slack sin
          perder ningún hilo. Pensado para Joan Anton (y para quien le sustituya en
          vacaciones o ausencias).
        </p>

        <h2>En qué consiste</h2>
        <p>
          El dashboard lee automáticamente tres canales de Slack del workspace de
          Adrià Solà Pastor y muestra cada hilo como una tarjeta en un tablero
          Kanban.
        </p>
        <table>
          <thead>
            <tr><th>Canal</th><th>Qué se ve</th></tr>
          </thead>
          <tbody>
            <tr><td><code>#división-ventas-incidencias-pagos</code></td><td>Todos los hilos con respuestas</td></tr>
            <tr><td><code>#división-ventas-administración</code></td><td>Todos los hilos con respuestas</td></tr>
            <tr><td><code>#división-ventas-general</code></td><td>Solo hilos donde se menciona a Joan Anton</td></tr>
          </tbody>
        </table>

        <p>De cada hilo se construye una <b>tarjeta</b> con:</p>
        <ul>
          <li>Categoría auto-detectada (<span className="badge badge-acceso">🔴 Acceso</span> / <span className="badge badge-reembolso">💰 Reembolso</span> / <span className="badge badge-otro">📌 Otro</span>).</li>
          <li>Canal del que viene.</li>
          <li>Antigüedad (verde si es reciente, rojo si lleva días).</li>
          <li>Título y resumen del primer mensaje.</li>
          <li>Indicador <b>⏳ Espera respuesta tuya</b> si la última respuesta no es tuya.</li>
        </ul>

        <h2>Las tres columnas</h2>
        <table>
          <thead>
            <tr><th>Columna</th><th>Color</th><th>Significado</th></tr>
          </thead>
          <tbody>
            <tr><td>📥 Por revisar</td><td>Rojo</td><td>Por defecto. Todo lo nuevo aparece aquí.</td></tr>
            <tr><td>🔄 En progreso</td><td>Amarillo</td><td>Lo estás gestionando ahora mismo.</td></tr>
            <tr><td>✅ Hecho</td><td>Verde</td><td>Cerrado. Puedes archivar uno a uno o todos de golpe.</td></tr>
          </tbody>
        </table>
        <div className="callout info">
          El estado está <b>compartido entre todos los usuarios</b> del dashboard
          (Vercel KV). Los cambios que hagas se ven en el otro navegador en máximo
          15 segundos. Si el header muestra <code>💻 local</code> significa que el
          almacén compartido no está disponible y estás en modo solo-navegador.
        </div>

        <h2>Flujo de uso típico</h2>
        <ol>
          <li>Abres el dashboard y ves las tarjetas en <b>Por revisar</b>.</li>
          <li>Las que llevan <code>⏳ Espera respuesta tuya</code> están arriba (son las urgentes).</li>
          <li><b>Clic en una tarjeta</b> → se abre un modal con el hilo entero.</li>
          <li>Desde el modal puedes:
            <ul>
              <li>Leer todos los mensajes con nombres y formato.</li>
              <li>Pulsar <b>💬 Abrir en Slack</b> para ir al hilo en la app.</li>
              <li>Cambiar de estado con los botones del footer sin cerrar el modal (se cierra solo al pulsar).</li>
            </ul>
          </li>
        </ol>

        <h2>Qué pasa en Slack al cambiar de estado</h2>
        <table>
          <thead>
            <tr><th>Transición en el dashboard</th><th>Acción en Slack</th></tr>
          </thead>
          <tbody>
            <tr><td>Por revisar → <b>En progreso</b></td><td>Añade reacción 👀 al mensaje raíz</td></tr>
            <tr><td>En progreso → Por revisar</td><td>Quita la reacción 👀</td></tr>
            <tr><td>→ <b>Hecho</b> (desde cualquiera)</td><td>Añade reacción ✅ y marca canal leído</td></tr>
            <tr><td>Hecho → reabrir</td><td>Quita la reacción ✅</td></tr>
          </tbody>
        </table>
        <div className="callout">
          Las reacciones se publican <b>como Joan Anton</b> (no como bot), porque el
          dashboard usa su user token de Slack. Aunque las pulse Lautaro, en Slack
          aparecerá como si las hubiera puesto Joan. No es un bug, es la única forma
          de que cuenten como suyas y limpien las menciones de su inbox.
        </div>

        <h2>Filtros y herramientas</h2>
        <ul>
          <li><b>Por canal:</b> arriba a la derecha (Todos / incidencias-pagos / administración / general).</li>
          <li><b>Por categoría:</b> justo debajo (Todas / Acceso / Reembolso / Otro con contadores).</li>
          <li><b>Buscador:</b> pega un link de Slack para localizar el hilo exacto, o escribe texto libre para filtrar.</li>
          <li><b>↻ Refrescar:</b> vuelve a leer Slack. No hay auto-refresco todavía.</li>
          <li><b>🗑 Archivar todos:</b> en la columna Hecho, archiva todas las cerradas de golpe.</li>
        </ul>

        <h2 id="mensajes-privados">Mensajes privados</h2>
        <p>
          El panel también puede enseñar los <b>mensajes privados nuevos</b> que
          te llegan en Slack (de una persona o de un grupo privado). Cada
          conversación es una tarjeta más del tablero y se filtra con el botón
          <b> Mensajes privados</b>, junto a los canales. Si el último mensaje es
          de otra persona, sale en <b>Espera mi respuesta</b>; cuando contestas,
          deja de esperar. Si te vuelven a escribir en una conversación que
          tenías en Hecho, vuelve sola a <b>Por revisar</b>.
        </p>
        <p>
          Solo salen los mensajes que lleguen a partir del día en que se activa,
          no los antiguos. Para que funcione hay que dar permiso al panel en
          Slack una sola vez:
        </p>
        <ol>
          <li>Entra en <a href="https://api.slack.com/apps" target="_blank" rel="noopener noreferrer">api.slack.com/apps</a> con tu cuenta de Slack.</li>
          <li>Abre la app del panel, que se llama <b>«Joan Anton Slack Bot»</b>.</li>
          <li>En el menú de la izquierda, entra en <b>«OAuth &amp; permissions»</b>. Baja hasta <b>«Scopes»</b> › <b>«User token scopes»</b> y, con el botón <b>«Add an OAuth scope»</b>, añade uno a uno estos cuatro: <code>im:read</code>, <code>im:history</code>, <code>mpim:read</code> y <code>mpim:history</code>.</li>
          <li>Arriba saldrá un aviso que pide reinstalar la app. Pulsa el enlace del aviso (o, en el menú de la izquierda, <b>«Install App»</b> › <b>«Reinstall to…»</b>) y acepta.</li>
          <li>Recarga el panel. Si el aviso amarillo ya no sale, has terminado.</li>
          <li>Si sigue saliendo: vuelve a <b>«OAuth &amp; permissions»</b> y, en <b>«OAuth Tokens»</b>, copia el <b>«User OAuth Token»</b> con su botón <b>«Copy»</b> (empieza por <code>xoxp-</code>). Es como una contraseña: no lo pegues en ningún chat. En Vercel, entra en el proyecto del panel › <b>Settings</b> › <b>Environment Variables</b>, cambia el valor de <code>SLACK_USER_TOKEN</code> por el que has copiado y guarda. Después vuelve a publicar: <b>Deployments</b> › en el primero de la lista, los tres puntos › <b>Redeploy</b>.</li>
        </ol>
        <div className="callout ok">
          Cuando el aviso amarillo desaparece, los privados nuevos empiezan a
          salir desde ese momento. Los antiguos no entran.
        </div>

        <h2 id="agentes">Agentes de IA (botón «Revisar con IA»)</h2>
        <p>
          Al pulsar <b>✨ Revisar con IA</b>, primero se ordenan las tarjetas como siempre. Después,
          los hilos marcados con <b>⚡ Tú</b> y los de <b>Espera mi respuesta</b> (te mencionan y aún no has
          contestado) se mandan a los agentes de Claude, que trabajan en la nube
          (aunque cierres el ordenador).
        </p>
        <p>
          <b>Desde el 10-dic también van los avisos de un bot que ya ha contestado alguien del equipo</b>
          (por ejemplo, «⚠️ Cuota atrasada» del Asistente de ICO y el closer responde «Me pongo en contacto»),
          aunque no te mencionen y la IA no los marque como tuyos. Van una vez por cada respuesta nueva, si es
          de los últimos 7 días. Caso real: Oscar (<code>monroytellez.oscar@gmail.com</code>), que antes se
          quedaba sin tocar porque el hilo era del closer.
        </p>
        <p>
          <b>Tarjetas acumuladas (desde el 10-dic por la tarde).</b> Detrás de las urgentes van también las
          tarjetas de <b>En progreso</b> que los agentes no han visto nunca o que tienen mensajes nuevos, y las
          que ya revisaron hace más de 3 días. También las de <b>Por revisar</b> de hace más de 14 días que
          nunca han visto. Van las más antiguas primero, 15 por pulsación: si hay muchas, pulsa otra vez o
          espera a la revisión de las 16:00.
        </p>
        <ul>
          <li>En estas, el agente mira sobre todo si <b>ya está resuelto por otro lado</b>: alguien del equipo dice que está hecho, el pago está registrado, los accesos ya están dados o quitados, el reembolso ya se hizo o el CRM ya lo refleja.</li>
          <li>Si está resuelto, pasa la tarjeta a <b>Hecho</b> con ✅ y deja la nota «Resuelto: …» con la prueba.</li>
          <li>Si no, deja la nota «Pendiente: …» con qué falta y de quién. Normalmente sin borrador.</li>
        </ul>
        <ul>
          <li>Leen el hilo entero y deciden qué caso de este manual es.</li>
          <li>Comprueban en Airtable lo que pide el protocolo (pagos, cuotas atrasadas, casillas, enlaces de pago). Solo leen, salvo tres cosas que Joan les dejó hacer solos (3-dic): marcar «No es Impago», poner «📊 Estado Recobro» en «Closer trabajando» o «Pasado a Recobro» cuando el closer lo pide claramente, y programar el follow-up al closer en su hilo. Todo lo que cambian sale en la nota de la tarjeta.</li>
          <li>Si el caso ya está resuelto y no queda nada por hacer (ni para Joan ni para nadie), el agente <b>pasa la tarjeta a Hecho</b> él mismo, con ✅ en Slack, como si la moviera Joan.</li>
          <li>Dejan la respuesta como <b>borrador dentro del hilo de Slack</b>, sin enviarla. La ves en Slack › Borradores o abriendo el hilo.</li>
          <li>En la tarjeta sale una etiqueta corta («Borrador listo», «Revisado, sin borrador»…). Al abrir la tarjeta ves la nota entera: qué han encontrado y «Falta que tú (Joan): …» si hay algo que solo tú puedes hacer.</li>
        </ul>
        <p>
          Mientras trabajan, la tarjeta dice «🤖 Agente trabajando…». Un hilo ya trabajado no se vuelve a
          mandar en 20 horas salvo que llegue un mensaje nuevo. Máximo 15 hilos por pulsación.
          Los agentes siguen este manual: si cambias un protocolo aquí, lo siguen la próxima vez.
        </p>
        <p>
          <b>Revisión automática:</b> de lunes a viernes a las <b>16:00</b> (hora de España) el panel hace
          solo lo mismo que el botón, aunque no lo tengas abierto. El botón sigue funcionando igual para
          cuando quieras una pasada extra. Pasando el ratón por encima del botón ves cuándo fue la última.
        </p>
        <p>
          Si un hilo ya tiene un borrador del agente que aún no has usado, el agente <b>no crea otro</b>
          (Slack se quedaría con el viejo): solo actualiza la nota de la tarjeta.
        </p>
        <h3 id="sops">SOPs por documentar</h3>
        <p>
          En cada hilo el agente apunta qué ficha de este manual ha usado, o por qué no había ninguna o el
          caso depende de ti. El botón <b>SOPs</b> (arriba, con el icono del libro) abre una ventana con los
          casos del último mes que se repiten y te esperan a ti, ordenados por veces y con uno o dos ejemplos.
          El número del botón dice cuántos hay.
        </p>
        <p>
          Elige el primero y manda un audio contando cómo lo haces. Claude lo convierte en una ficha
          de este manual y, desde que das el OK, los agentes la usan.
        </p>

        <h2>Auto-promoción por reacción</h2>
        <p>
          Si reaccionas con ✅ directamente desde Slack, la próxima vez que cargues
          el dashboard ese hilo aparecerá automáticamente en <b>Hecho</b>. La fuente
          de verdad es Slack — solo cuentan las reacciones puestas por Joan (no las
          de otros).
        </p>

        <h2>Casos de uso</h2>

        <h3><span className="badge badge-reembolso">💰 Reembolso</span></h3>
        <p><i>Aplica a hilos sobre reembolsos, devoluciones, cobros incorrectos o dobles cargos.</i></p>
        <div className="step reembolso">
          <h4>Reembolso · General (cualquier solicitud)</h4>
          <ol>
            <li>Etiquetar a <b>Sílvia</b> en el hilo (ella lo gestiona de principio a fin).</li>
            <li>Mover la tarjeta a <b>En progreso</b> (añade 👀 al hilo automáticamente).</li>
          </ol>
          <p><i>Claude nunca hace un reembolso: lo comprueba, lo deja escrito en el hilo y Sílvia lo ejecuta.</i></p>
        </div>

        <div className="step reembolso">
          <h4>Reembolso · Desistimiento dentro de los 14 días (aunque ya haya empezado el curso)</h4>
          <p><i>Regla de Joan (10-dic). Caso real: Laura Torres (<code>lauratorresvillanueva3@gmail.com</code>).</i></p>
          <ol>
            <li>Mirar en Airtable › 💵 Pagos todos sus pagos: ¿alguno es una <b>reserva</b>?</li>
            <li><b>Sin reserva</b> → se le devuelve todo lo que pagó.</li>
            <li><b>Con reserva</b> → se le devuelve todo menos la reserva (las reservas no son reembolsables).</li>
            <li>La señal de 50 € de la lista prioritaria no es una reserva: va por su ficha (abajo).</li>
            <li>Borrador a <b>Sílvia</b> en el hilo con el importe exacto y el porqué. Ella hace el reembolso y le contesta por email.</li>
          </ol>
        </div>

        <div className="step reembolso">
          <h4>Reembolso · Señal de 50 € de lista prioritaria (o llamada prioritaria, es lo mismo)</h4>
          <p><i>La señal de 50 € que se pagó para reservar la llamada de admisión (normalmente por Whop).</i></p>
          <ol>
            <li>Buscar la llamada en Airtable › ☎️ Llamadas y mirar «¿El lead ha asistido a la llamada?».</li>
            <li><b>Se devuelve</b> solo si asistió a la llamada (= «Sí») y al final no entró en el programa. No hay fecha límite para pedirlo.</li>
            <li><b>No se devuelve</b> si la canceló, no se presentó o no consta que asistiera.</li>
            <li>Si hizo la llamada, compró el programa y pide el reembolso dentro de plazo → se le devuelve todo: el programa y los 50 €.</li>
            <li>Las reservas normales (guardan la plaza hasta 12 meses, «Condiciones de reserva de plaza») <b>no</b> son reembolsables.</li>
            <li>Si la señal no es de la lista prioritaria o el caso no está claro → no se decide: se le pasa a Joan.</li>
            <li>Respuesta a Sílvia: cada email entre comillas de código, con ✅ o ❌, el motivo y la fecha de la llamada.</li>
          </ol>
        </div>

        <div className="step reembolso">
          <h4>Reembolso · Golden Ticket (7 €)</h4>
          <ol>
            <li>Solo se podía pedir hasta 7 días después del 3-nov (hasta el <b>10-nov</b>). Desde entonces <b>no se devuelve</b>.</li>
            <li>Si lo piden fuera de plazo y abren disputa en Whop, preparar nuestra respuesta: las dos condiciones que pusimos y por qué no se cumple ninguna.</li>
          </ol>
        </div>

        <div className="step reembolso">
          <h4>Reembolso · Pagó con el método equivocado o quiere cambiar de método</h4>
          <p><i>Ej.: alguien de LATAM pagó por Hotmart en 12 plazos, le cobró entero y quiere pagarlo a plazos; o quiere pasar a otra pasarela.</i></p>
          <ol>
            <li>Nunca se reembolsa primero: <b>primero paga con el método nuevo</b> y después le devolvemos lo anterior. Así no se nos va sin pagar.</li>
            <li>Caso Hotmart: que pague la <b>primera de las 3 cuotas</b> de nuestra financiación interna (si eran 1.300 € en 12 plazos → 1.300 € en 3 plazos, primera cuota de unos 433 €).</li>
            <li>Cuando esa primera cuota está cobrada → Sílvia le reembolsa lo que había pagado por error.</li>
            <li>Después sigue con la segunda y la tercera cuota por la pasarela nueva.</li>
          </ol>
        </div>

        <div className="step reembolso">
          <h4>Reembolso · Disputas de Whop pendientes de resolver</h4>
          <ol>
            <li>Entrar en Whop › Centro de resoluciones y mirar por qué ha abierto la disputa cada persona.</li>
            <li>Preparar ya nuestra respuesta (la contrapartida) para que no se alargue.</li>
            <li>Por norma <b>no aceptamos</b> una disputa: si hay que devolver, preferimos hacer nosotros el reembolso (por Sílvia) antes que aceptar la resolución.</li>
          </ol>
        </div>

        <h3><span className="badge badge-acceso">🔴 Acceso</span> (cuota atrasada / impago)</h3>
        <p><i>Aplica a hilos sobre quitar/pausar/revocar accesos, darse de baja, o menciones a "cuota atrasada" / "impago".</i></p>
        <p>
          <b>Pausar o devolver accesos: siempre con el <a href="https://app.notion.com/p/asolapastor/Manual-Pausa-de-accesos-de-alumnos-3c277b549cef818190b7c8fc83de75f6" target="_blank" rel="noreferrer">Manual — Pausa de accesos de alumnos</a> de Notion</b>
          (regla de Joan, 10-dic). Todo se hace en CRM ICO › 👤 Leads:
        </p>
        <ul>
          <li><b>Cortar ya por impago</b> (SOP 1): marcar <b>«Pausa por Impago Manual»</b> y nada más. Nunca «Alumno Pausado» a secas: si el sistema aún no lo ve como impago, lo despausa en segundos.</li>
          <li><b>Pausa voluntaria (primer mes) o excepcional</b> (SOP 2): primero <b>«Motivo de Pausa»</b> = «Voluntaria (1er mes)» o «Excepcional» y después <b>«Alumno Pausado»</b>. En este orden: así se le congelan los días de acceso.</li>
          <li><b>No era impago</b> (SOP 4): marcar <b>«No es Impago»</b> y desmarcar «Pausa por Impago Manual» y «Añadir a campaña impago Manual» si los tiene.</li>
          <li><b>Devolver accesos</b> (SOP 5): si la pausa era voluntaria o excepcional, desmarcar «Alumno Pausado». Si era por impago, desmarcar «Pausa por Impago Manual» si lo tiene: con el pago registrado se reactiva solo. Si fue un error, SOP 4.</li>
          <li><b>Nunca desmarcar «Alumno Pausado» en un impago activo:</b> el sistema lo vuelve a pausar y al alumno le llega un email falso de «Accesos restablecidos».</li>
          <li>«Es impago manual» es un campo viejo: no se usa.</li>
          <li>Los agentes no pausan ni devuelven accesos: lo dejan en la nota como «Falta que tú (Joan): …», con el campo exacto.</li>
        </ul>

        <div className="step acceso">
          <h4>Caso A — Cliente pide que NO le pausemos accesos</h4>
          <ol>
            <li>Marcar el checkbox <b>"No es Impago"</b> en el CRM (Airtable).</li>
            <li>Programar un <b>follow up en X días</b> etiquetando al closer para preguntar en qué estado está.</li>
            <li>Mover tarjeta a <b>En progreso</b>.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Caso B — El cliente o el closer dice que ya ha pagado</h4>
          <p><i>Ej.: aviso «⚠️ Cuota atrasada» del Asistente de ICO y el closer contesta «ya pagó». Caso real: Jorge (<code>jorjilio@hotmail.com</code>), 7-dic.</i></p>
          <ol>
            <li>Copiar el email del aviso y buscar a la persona en <b>Airtable</b> (👤 Leads).</li>
            <li>Mirar si hay un <b>pago registrado en los últimos días</b> a su nombre: sus <b>💵 Pagos</b>, con la fecha y el closer que lo registró.</li>
            <li>Mirar si ya se ha quitado la alerta: <b>«⚠️ Cuota atrasada»</b> vacía y <b>«💼 Estado de cobro»</b> sin atraso (por ejemplo, «✅ Pagado»). Es lo mismo que no salir en la vista «Cuotas atrasadas».</li>
            <li><b>Si el pago está registrado:</b>
              <ul>
                <li><b>Si ya no hay alerta</b> → se da por bueno: tarjeta a <b>Hecho</b>, sin contestar nada. (Jorge: jean carlos registró el pago el 7-dic y la alerta ya no estaba.)</li>
                <li><b>Si sigue la alerta</b> → marcar <b>"No es impago"</b> + tarjeta a <b>Hecho</b>.</li>
              </ul>
            </li>
            <li><b>Si el pago NO está registrado</b> (caso típico: el closer dice que ya pagó, pero no hay ningún pago a su nombre):
              <ul>
                <li>Escribir al closer en el hilo:
                  <blockquote>
                    <code>@closer Vale, pero no veo ningún pago registrado a nombre de este email. ¿A qué nombre lo has registrado? Si todavía no lo has registrado, regístralo, porfa.</code>
                  </blockquote>
                </li>
                <li>Mover tarjeta a <b>En progreso</b> hasta que aparezca el pago.</li>
              </ul>
            </li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Caso C — Cliente dice que está gestionando el pago</h4>
          <ol>
            <li>Programar un mensaje de <b>follow up a los 3-4 días</b>.</li>
            <li>Mover tarjeta a <b>En progreso</b>.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Caso D — Hay que devolverle accesos a alguien que ya ha pagado</h4>
          <p><i>Es el SOP 5 del manual de pausa de Notion (ver arriba).</i></p>
          <ol>
            <li>Comprobar que efectivamente ha pagado:
              <br />→ <code>Airtable</code> · <code>Contabilidad</code> · mirar el registro de pagos.
            </li>
            <li><b>Si SÍ ha pagado</b>, devolverle accesos en <code>Airtable</code> · <code>Leads</code>, según por qué estaba pausado (<b>«Motivo de Pausa»</b>):
              <ul>
                <li><b>Impago</b>: si tiene <b>«Pausa por Impago Manual»</b> marcado → desmarcarlo. Con el pago registrado, el sistema lo reactiva solo en cuanto baja el saldo. <b>No desmarcar «Alumno Pausado»</b>: en un impago activo lo vuelve a pausar y le llega un email falso de «Accesos restablecidos».</li>
                <li><b>Si sigue pausado con el pago ya registrado</b> (el sistema no lo da por pagado y fue un error) → <b>«No es Impago»</b> (SOP 4), y desmarcar «Pausa por Impago Manual» y «Añadir a campaña impago Manual» si los tiene.</li>
                <li><b>Voluntaria (1er mes) o Excepcional</b> → desmarcar <b>«Alumno Pausado»</b>.</li>
                <li>Esperar 1-2 min y comprobar que «Acceso Plataforma» pasa a «Concedido» y que en <b>Circle</b> vuelve a tener accesos.</li>
                <li><b>Si Airtable ya lo da por activo y tras 2 min Circle no se ha actualizado</b>, hacer manualmente en Circle:
                  <ul>
                    <li>Quitar etiqueta <code>Estado_Pausado</code>.</li>
                    <li>Poner etiqueta <code>Estado_Activo</code>.</li>
                  </ul>
                </li>
                <li><b>Si no estaba pausado</b> (ni «Alumno Pausado» ni «Pausa por Impago Manual») y aun así no tiene accesos en Circle → se lo pasas a Joan. La base «Alumnos ICO» es solo para mirar: ahí no se cambia nada.</li>
              </ul>
            </li>
            <li>Mover la tarjeta a <b>Hecho</b> (o marcar ✅ directamente en el hilo de Slack).</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · El closer pide más plazo antes de pasar a recobro</h4>
          <p><i>También cuando el closer contesta al aviso de cuota atrasada «En proceso, no pausar accesos». Caso real: Rosana Elisabet (<code>rflores7150@gmail.com</code>), 9-dic.</i></p>
          <ol>
            <li><b>Si el alumno aún no está pausado</b> (no es impago):
              <ul>
                <li>Buscarle por el email en el panel de gestión de alumnos y accesos (👤 Leads) y marcar <b>«No es Impago»</b>. Hace de override: no se le pausan los accesos mientras el closer lo gestiona.</li>
                <li>Programar en el hilo un follow-up al closer <b>a los 2 días, a las 17:00</b> (si hoy es miércoles, el viernes a las 17:00), mencionándole: «¿Todo en orden? ¿Ya ha pagado? ¿Le quito los accesos o se los dejo? Si no ha pagado, confírmame si lo pasamos a recobros o no. Actualízame de la situación».</li>
                <li>Tarjeta a <b>Hecho</b>: el follow-up ya programado se encarga de volver a preguntar.</li>
              </ul>
            </li>
            <li><b>Si ya está pausado</b> (iba a pasar a recobro) y el closer dice que lo gestiona él:
              <ul>
                <li>En Leads, <b>📊 Estado Recobro = «Closer trabajando»</b> (el «💼 Responsable Recobro» sale solo: el closer).</li>
                <li>Programar un follow-up al closer <b>a los 5 días, a las 17:00</b>, mencionándole: «¿Lo pasamos ya a recobro o lo has podido recuperar?».</li>
              </ul>
            </li>
            <li>Si no contesta, otro follow-up igual, y así hasta que conteste.</li>
            <li>Si el closer dice que ya no puede recuperarlo → se pasa a Joan para que decida (pasar a recobro).</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · El closer pide pausar y pasar a recobro</h4>
          <ol>
            <li>Si el closer pide pasarlo a recobro, se pasa, sin preguntar a Joan. <b>Antes</b>, revisar sus <b>💵 Pagos</b> para que el saldo pendiente salga bien (regla de Joan, 11-dic):
              <ul>
                <li>Todos los pagos deben llevar el mismo <b>«Programa y Tarifa»</b>. Si es «Personalizado», también el mismo «Programa (manual)» y «Valor del ticket».</li>
                <li>Si alguno es distinto o está vacío, manda el del <b>último pago</b>: se ajustan todos los anteriores a ese.</li>
                <li>Después, mirar que «💶 Saldo pendiente (€)» tiene sentido.</li>
                <li>Caso real: Joaquín (<code>lamasjoaquin234@gmail.com</code>), 11-dic. Su reserva de 50 € no tenía tarifa: se le puso «ICO LATAM - 1300€», como su cuota. Saldo: 850 €.</li>
              </ul>
            </li>
            <li>Luego, en Leads, <b>📊 Estado Recobro = «Pasado a Recobro»</b> (el responsable pasa a «Equipo Recobro» y se avisa solo a #división-recobros).</li>
            <li>Si además hay que cortar ya los accesos y todavía los tiene → SOP 1 del manual de pausa: marcar <b>«Pausa por Impago Manual»</b> y nada más (nunca «Alumno Pausado» a secas). Esto no lo hacen los agentes: lo dejan en la nota como «Falta que tú (Joan): marcar "Pausa por Impago Manual" en el email del alumno».</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · Cuota atrasada de Whop (el closer pregunta si se reintenta)</h4>
          <ol>
            <li>Whop reintenta el cobro solo. Contestar al closer que sí y mirar en Airtable si ya entró el pago programado de Whop.</li>
            <li>Si el pago ya está registrado → cuota cobrada, tarjeta a Hecho.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · Reactivar accesos tras pagar estando en recobro</h4>
          <ol>
            <li>Los días de acceso de alguien en impago <b>no se acumulan</b>: siguen corriendo mientras está pausado.</li>
            <li><b>Si aún le quedan días de acceso</b> y paga → se le devuelven los accesos (pasos del Caso D, que es el SOP 5 del manual de pausa).</li>
            <li><b>Si ya no le quedan días</b> → aunque pague no se le devuelven: se le ofrece la <b>renovación</b>.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · El alumno pide pausar (ahora no puede seguir)</h4>
          <p><i>Regla de Joan (10-dic). Caso real: José (<code>josepepillo107@gmail.com</code>), lead de Tiffany.</i></p>
          <ol>
            <li>Mirar en Leads cuándo tuvo acceso a la plataforma («Acceso Plataforma» y «Fecha de acceso Circle»).</li>
            <li><b>Dentro de los 30 días desde que tuvo acceso</b> (o si aún no ha empezado) → se le pausa con el SOP 2 del manual de pausa: primero <b>«Motivo de Pausa» = «Voluntaria (1er mes)»</b> y después <b>«Alumno Pausado»</b> (así se le congelan los días). Cuando quiera retomar, que escriba a <code>hola@institutodecomunicacion.com</code> con sus datos y, desde ahí, sigue pagando; se le devuelven los accesos desmarcando «Alumno Pausado» (SOP 5).</li>
            <li><b>Más de 30 días</b>, o pide saltarse un pago o bajar la cuota → no hay criterio: se le pasa a Joan.</li>
            <li>Borrador al closer con la respuesta. Cómo se para el cobro de las cuotas mientras está pausado lo decide Joan.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · Alumno en recobro dice que debe menos de lo que pone</h4>
          <p><i>Lo revisa Joan, pero se le deja adelantado.</i></p>
          <ol>
            <li>Los pagos de Airtable los registra el equipo a mano: puede que pagara por una pasarela y nadie lo apuntara.</li>
            <li>Mirar en Airtable con qué pasarela hizo sus pagos anteriores.</li>
            <li>Dejar escrito en el hilo dónde hay que buscar un pago sin registrar con su email: <b>Whop</b>, <b>Hotmart</b> o <b>Sequra</b> (lo mira Joan); <b>TPV</b> o <b>transferencia</b> (se le pide a Sílvia).</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · Pago no localizado</h4>
          <p><i>El alumno manda un justificante, pero el pago no aparece registrado.</i></p>
          <ol>
            <li>Mirar en Airtable con qué método pagó y buscarlo según el método:
              <ul>
                <li><b>TPV</b> → pedir a Sílvia que lo busque por los <b>4 últimos dígitos</b> de la tarjeta (y la fecha del justificante).</li>
                <li><b>Transferencia</b> → lo busca Sílvia.</li>
                <li><b>Whop</b> → lo busca Claude en Whop (por email, nombre o importe).</li>
                <li><b>Hotmart</b>, <b>Sequra</b> u otra pasarela → lo busca Joan.</li>
              </ul>
            </li>
            <li>Si aparece → se registra el pago. Si no aparece → el alumno sigue debiendo esa cuota: lo decide Joan.</li>
          </ol>
        </div>

        <div className="step acceso">
          <h4>Acceso · Revisión semanal: saldo 0 y todavía en recobro o pausado</h4>
          <p><i>La hacen los agentes solos cada lunes, en la revisión de las 16:00.</i></p>
          <ol>
            <li>En Leads, buscar a los que tienen <b>💵 Saldo pendiente de cobrar = 0</b> y <b>💼 Estado de cobro = «✅ Pagado»</b>, y además:
              <ul>
                <li><b>📊 Estado Recobro</b> en «Closer trabajando», «Pasado a Recobro», «En negociación» o «Pagando», o</li>
                <li><b>Alumno Pausado</b> marcado.</li>
              </ul>
            </li>
            <li>Los pausados por reembolso no cuentan: ahí la pausa es correcta.</li>
            <li>Dejar a Joan un borrador en #auto-follow-ups con la lista (nombre, email y estado), para que la revise: si de verdad han pagado, el estado debería pasar a <b>«Recuperado»</b> y, si les quedan días, devolverles accesos (Caso D).</li>
            <li>No se cambia nada en Airtable: lo decide Joan.</li>
          </ol>
        </div>

        <h3><span className="badge badge-otro">💳 Pagos y finanzas</span></h3>

        <div className="step otro">
          <h4>Pagos · Cuota de Whop (u otra pasarela) que no se puede vincular al CRM</h4>
          <p><i>Importante: alguien ha pagado y no sabemos quién es.</i></p>
          <ol>
            <li>Buscarlo en Leads por todas las vías: email, nombre y apellidos, fecha e importe del pago (cruzando con los pagos ya registrados), país o dirección de facturación.</li>
            <li>Dejar en el hilo los candidatos encontrados, con lo que coincide de cada uno.</li>
          </ol>
        </div>

        <div className="step otro">
          <h4>Finanzas · Sílvia pregunta por un cargo de una herramienta</h4>
          <ol>
            <li>Herramientas de anuncios → se le pregunta a <b>Javier Gómez</b>.</li>
            <li>Cualquier otra → en el documento de control de plataformas está con qué usuario se da de alta cada una. Con eso se sabe a qué buzón llegan sus facturas (ahora, el correo de hola@ en Hostinger).</li>
            <li>Revisar la factura: que sea una herramienta que usamos y que el importe sea normal para el momento en que estamos.</li>
            <li>Solo es incidencia si hay un cargo muy disparado o una plataforma que no tenemos contratada.</li>
            <li>Respuesta a Sílvia siempre como borrador.</li>
            <li>Revisar si un plan nos sale caro o se puede bajar lo hace Joan.</li>
          </ol>
        </div>

        <div className="step otro">
          <h4>No son casos para ficha</h4>
          <p>
            Se le dejan a Joan, sin borrador: revisión de un formulario nuevo, cambio de proveedor de correo,
            por qué un caso pasó a recobro, encargos sobre alumnos, avisos en copia sin petición.
          </p>
        </div>

        <h3><span className="badge badge-otro">📌 Otro</span></h3>
        <p><i>Preguntas del equipo sobre el CRM, dudas operativas, configuración, etc.</i></p>
        <p>
          Sin protocolo fijo todavía. Si aparece algún caso recurrente que requiera
          pasos estandarizados, lo añadimos aquí.
        </p>

        <h3 id="auto-follow-ups"><span className="badge badge-otro">🔁 Auto follow-ups</span> (avisos de #auto-follow-ups)</h3>
        <p>
          <i>Canal de recordatorios automáticos para Joan (C0ABKTFKUB1). Cada aviso es una tarjeta, tenga
          respuestas o no, y va directo a los agentes (la IA no lo da por resuelto). Se lee el último mes,
          para que entren los avisos mensuales. Cuando un aviso está hecho, márcalo con ✅ o pásalo a Hecho.</i>
        </p>

        <div className="step otro">
          <h4>Auto follow-up · Caso pendiente de decisión (recobro)</h4>
          <p><i>Aviso «⏳ Caso pendiente de decisión»: un alumno lleva 10 días en impago y el closer no lo ha recuperado.</i></p>
          <ol>
            <li>Copiar el email del aviso y buscarlo en Slack para encontrar el hilo donde se avisó al closer del impago (normalmente en las divisiones de ventas o de recobros). Mirar también la ficha del alumno en Airtable (👤 Leads, enlace del aviso).</li>
            <li>Leer qué ha contestado el closer en ese hilo:
              <ul>
                <li><b>Dice que lo pasemos a recobro</b> → si lo dice claramente, se pone <b>📊 Estado Recobro = «Pasado a Recobro»</b> directamente (ficha «El closer pide pausar y pasar a recobro»). Si no está claro, borrador en el hilo del aviso con lo que ha dicho y lo decide Joan.</li>
                <li><b>No ha contestado</b> → follow-up en ese mismo hilo, mencionándole: que el alumno sigue en impago y si lo pasamos a recobro o lo está gestionando él.</li>
                <li><b>Dice que lo está gestionando él o pide más plazo</b> → ficha «El closer pide más plazo»: <b>📊 Estado Recobro = «Closer trabajando»</b> y follow-up al closer a los 5 días.</li>
                <li><b>Dice que ha acordado otra fecha de pago y que está todo en orden</b> → no pausarlo. Nada más.</li>
              </ul>
            </li>
            <li>Si la ficha ya está en «Pasado a Recobro» o con responsable puesto, el aviso ya está resuelto: tarjeta a Hecho.</li>
          </ol>
        </div>

        <div className="step otro">
          <h4>Auto follow-up · Copia de seguridad mensual de GetResponse</h4>
          <p><i>Aviso «Còpia de Seguridad Mensual Get Response» (primer lunes de mes).</i></p>
          <p><b>Ya no se hace (10-dic): GetResponse se cerró y los contactos ya están guardados. Este aviso se ignora y la tarjeta va a Hecho, sin borrador.</b> Se deja el método por si vuelve a hacer falta.</p>
          <ol>
            <li>La copia la hace Claude en el ordenador de Joan, por la API de GetResponse (solo lee): el CSV <code>Backup_Newsletter_AAAAMMDD</code> con todos los contactos queda en Descargas. Basta con decirle «haz la copia de GetResponse».</li>
            <li>Joan arrastra ese archivo a la carpeta de copias de Drive (la del enlace del aviso).</li>
            <li>Los agentes de la nube no pueden hacerla: no dejan borrador, solo la nota «Falta que tú (Joan): pedirle a Claude la copia de GetResponse y arrastrar el CSV a Drive».</li>
          </ol>
        </div>

        <div className="step otro">
          <h4>Auto follow-up · Informe mensual del Evergreen</h4>
          <p><i>Aviso «Informe Mensual del evergreen» (primer lunes de mes).</i></p>
          <p><b>Ya no se hace (3-dic): este aviso se ignora y la tarjeta va a Hecho, sin borrador.</b> Se deja el método por si vuelve a hacer falta.</p>
          <ol>
            <li>Sacar de Airtable (base CRM ICO) los datos del Evergreen del <b>mes anterior</b>. Un lead es del Evergreen si su campaña UTM es <code>ico_evergreen</code> (los lead magnets de evergreen, <code>lm-…</code>, aparte; <code>ico_launch_05</code> es del lanzamiento y no cuenta). Datos: registros, leads, llamadas agendadas y hechas, ventas (número e importe) y, si se puede, la comparación con el mes de antes.</li>
            <li>Cómo sacarlo (todo de 👤 Leads, por mes de «Fecha Creación», hora de España): Evergreen = «UTM / campaign (from Registros) - First» contiene <code>ico_evergreen</code>, quitando los que pasaron a un lanzamiento («… - Last» distinta de ico_evergreen, o «Fuente de último registro» de lanzamiento). Agendaron = «☎️ Recount Llamadas agendadas» &gt; 0. Hechas = «➕☎️ Llamadas asistidas». No-shows = «☎️ Recount Llamadas No show». Canceladas = «➕☎️ Llamadas Canceladas». Ventas = «➕ Es venta» = 1. Facturado = «💵 Facturación total». Cobrado = «💵 Cash Collected total». Lead magnets (<code>lm-</code>) aparte. No usar la campaña de la tabla ☎️ Llamadas (viene vacía en las del Typeform).</li>
          <li>Escribir un informe corto con esos KPIs principales: una línea por dato y dos o tres frases de lectura. Nada de inventar: si un dato no está, se dice.</li>
            <li>Dejarlo como borrador en el hilo del aviso para que Joan lo revise.</li>
          </ol>
        </div>

        <div className="step otro">
          <h4>Auto follow-up · Renovar servicios de Netelip</h4>
          <p><i>Aviso «Renueva servicios de Netelip» (día 1 de cada mes).</i></p>
          <ol>
            <li>Dejar un borrador en <b>#división-finanzas</b> para Sílvia pidiéndole que recargue saldo en Netelip: <b>300 €</b> por defecto (no se puede entrar a mirar el saldo).</li>
            <li>Antes, mirar en #división-finanzas que Joan no se lo haya pedido ya este mes. Si ya está pedido, tarjeta a Hecho.</li>
            <li>Siempre borrador: lo envía Joan.</li>
          </ol>
        </div>

        <hr />

        <h2>Recordatorio operativo</h2>
        <div className="callout ok">
          🔁 <b>Tarjetas en "En progreso":</b> los agentes las repasan solos (las que no han visto, en cada
          pasada; las ya revisadas, cada 3 días) y cierran las que ya están resueltas. En el resto dejan
          «Pendiente: …». Mira esas notas cada 2-3 días para que no se queden paradas (follow up al
          cliente, al closer, o cerrar).
        </div>

        <h2>Preguntas frecuentes</h2>

        <h4>¿Y si no aparece un hilo que sí está en Slack?</h4>
        <p>
          Comprueba que el bot esté invitado al canal. Si no, escribe
          <code>/invite @Joan Anton Slack Bot</code> dentro del canal y refresca el
          dashboard.
        </p>

        <h4>¿Y si una tarjeta aparece con el ID <code>@U…</code> en vez del nombre?</h4>
        <p>
          Probablemente sea un usuario nuevo del workspace. Refresca el dashboard —
          si persiste, avisa a Joan.
        </p>

        <h4>¿Puedo escribir respuestas desde el dashboard?</h4>
        <p>
          No por ahora. El dashboard solo lee y permite cambiar estado / reaccionar.
          Para responder, pulsa "💬 Abrir en Slack".
        </p>

        <h4>Si marco Hecho por error, ¿se puede deshacer?</h4>
        <p>
          Sí. Abre la tarjeta y pulsa "↩ Reabrir" o muévela desde la columna Hecho
          a otra. Eso también quita la ✅ del hilo en Slack.
        </p>

        <div className="footer-note">
          Repo: <a href="https://github.com/joanantontorello/slack-incident-agent" target="_blank" rel="noopener noreferrer">slack-incident-agent</a>
          {' '}· Reportar problemas o pedir mejoras: DM a Joan por Slack.
        </div>
      </div>
    </>
  );
}
