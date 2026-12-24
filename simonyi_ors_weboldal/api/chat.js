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

    const key = process.env.GEMINI_API_KEY;
    if (!key) return json({ reply: FALLBACK }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Hibás kérés.' }, 400); }
    const messages = sanitizeMessages(body?.messages);
    if (!messages) return json({ error: 'Hibás vagy túl hosszú üzenet.' }, 400);

    if (!(await allowSubmission('chat', clientIp(request), 3))) {
      return json({ reply: 'Kérlek, várj néhány másodpercet a következő kérdés előtt.' }, 429);
    }

    const wanted = (process.env.GEMINI_MODEL || '').replace(/[^a-zA-Z0-9._-]/g, '');
    const models = [...new Set([wanted, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter(Boolean))];
    const now = new Intl.DateTimeFormat('hu-HU', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Budapest' }).format(new Date());
    const call = (model, withSearch) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\nA pontos mostani időpont (Magyarország): ${now}.` }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        ...(withSearch ? { tools: [{ google_search: {} }] } : {}),
        generationConfig: { temperature: 0.3, maxOutputTokens: 1600 },
      }),
      signal: AbortSignal.timeout(12000),
    });
    // Sorrend: beállított modell keresővel, majd anélkül, aztán a tartalék modellek. Túlterhelés (503/429) esetén a következő próbálkozás jön.
    let upstream = null;
    outer: for (const model of models) {
      for (const withSearch of [true, false]) {
        try {
          const res = await call(model, withSearch);
          if (res.ok) { upstream = res; break outer; }
          console.error(`orsbuilds chat ${model}${withSearch ? '+search' : ''} error:`, res.status);
        } catch (err) {
          console.error(`orsbuilds chat ${model} failed:`, err?.name);
        }
      }
    }
    if (!upstream) return json({ reply: FALLBACK }, 502);
    const data = await upstream.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts.map((p) => (typeof p.text === 'string' ? p.text : '')).join('').trim().slice(0, 3000);
    return json({ reply: reply || FALLBACK });
  } catch (error) {
    console.error('orsbuilds chat error:', error?.message);
    return json({ reply: FALLBACK }, 500);
  }
}
