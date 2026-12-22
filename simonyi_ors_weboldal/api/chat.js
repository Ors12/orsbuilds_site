import { sanitizeMessages, SYSTEM_PROMPT } from '../lib/chat.js';
import { clientIp, isSameOrigin, json } from '../lib/http.js';
import { allowSubmission } from '../lib/ratelimit.js';

const FALLBACK = 'Most nem tudok válaszolni. Írj nekünk a Kapcsolat oldalon, vagy az info.orsdigital@gmail.com címen.';

export async function POST(request) {
  try {
    const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return json({ error: 'Nem támogatott formátum.' }, 415);
    if (Number(request.headers.get('content-length') || 0) > 8192) return json({ error: 'Túl nagy kérés.' }, 413);
    if (!isSameOrigin(request)) return json({ error: 'Csak erről a weboldalról érhető el.' }, 403);

    const key = process.env.OPENAI_API_KEY;
    if (!key) return json({ reply: FALLBACK }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Hibás kérés.' }, 400); }
    const messages = sanitizeMessages(body?.messages);
    if (!messages) return json({ error: 'Hibás vagy túl hosszú üzenet.' }, 400);

    if (!(await allowSubmission('chat', clientIp(request), 3))) {
      return json({ reply: 'Kérlek, várj néhány másodpercet a következő kérdés előtt.' }, 429);
    }

    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.3,
        max_tokens: 350,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!upstream.ok) {
      console.error('orsbuilds chat upstream error:', upstream.status);
      return json({ reply: FALLBACK }, 502);
    }
    const data = await upstream.json();
    const reply = String(data?.choices?.[0]?.message?.content || '').trim().slice(0, 1500);
    return json({ reply: reply || FALLBACK });
  } catch (error) {
    console.error('orsbuilds chat error:', error?.message);
    return json({ reply: FALLBACK }, 500);
  }
}
