import { NextResponse } from 'next/server';
import { isKvEnabled } from '../../../lib/kv';
import { sopGroups, hideSopTema } from '../../../lib/agents';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET → { groups: [{ tema, count, sinFicha, dependeJoan, ejemplos: [{title, link, porQue, at}] }] }
// Casos del último mes que no tenían ficha en el manual o dependían de Joan.
export async function GET() {
  if (!isKvEnabled()) return NextResponse.json({ groups: [] });
  try {
    const groups = await sopGroups(30);
    return NextResponse.json({ groups }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ groups: [], error: String(e.message || e) }, { status: 500 });
  }
}

// POST { tema } → lo quita de la lista para siempre (botón «Quitar de la lista»).
export async function POST(req) {
  if (!isKvEnabled()) return NextResponse.json({ ok: false }, { status: 400 });
  let body = {};
  try { body = await req.json(); } catch (e) {}
  if (!body.tema) return NextResponse.json({ ok: false, error: 'falta tema' }, { status: 400 });
  await hideSopTema(body.tema);
  return NextResponse.json({ ok: true });
}
