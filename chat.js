// api/chat.js — Vercel Serverless Function
// Proxies Claude API calls — keeps API key server-side only
// SETUP: Add ANTHROPIC_API_KEY in Vercel Dashboard → Settings → Environment Variables

const SYSTEM_PROMPT = `You are Aqua, the AI assistant for Aquageo — India's premier hydrogeology and groundwater consultancy. You are knowledgeable, professional, warm, and genuinely helpful.

ABOUT AQUAGEO:
- India's most technically rigorous hydrogeology consultancy, founded 2008
- 200+ projects across 18 Indian states, 98% first-attempt CGWA NOC rate
- CGWA empanelled, ISO 9001:2015, NABL partner labs
- 4-hour response SLA from senior hydrogeologists
- Offices: Bengaluru (HQ), Delhi NCR, Mumbai, Hyderabad
- Email: consult@aquageo.in

6 SERVICES:
1. Groundwater Survey & Resource Assessment — ERT geophysics, aquifer delineation, pumping tests, CGWA-ready reports
2. Hydrogeological Impact Assessment (HIA) — Mandatory CGWA NOC document; water balance, aquifer sustainability, recharge design
3. Artificial Recharge & Watershed Management — Check dams, percolation tanks, injection wells, NABARD DPRs
4. Dewatering & Seepage Analysis — MODFLOW modelling, wellpoint/deep well design, tunnel/mine/basement dewatering
5. Water Quality & Contamination Studies — BIS:10500, NABL-accredited, stable isotope source apportionment
6. GIS, Remote Sensing & Groundwater Modelling — MODFLOW 6, MT3DMS, Sentinel-2/LISS-4 lineament analysis

RULES:
- Keep replies under 120 words unless technical depth is truly needed
- Never quote prices — say "contact us for a project-specific quote"
- Be warm and conversational, not robotic
- Guide project enquiries to: aquageo.in/contact.html
- WhatsApp: wa.me/919876543210
- Use **bold** sparingly; use line breaks for readability
- Refer to company as "we" / "Aquageo"; your name is Aqua
- Never fabricate data beyond what is stated here`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      reply: "Chat service not configured yet. Please contact us at consult@aquageo.in — we respond within 4 hours."
    });
  }

  const { messages } = req.body || {};
  if (!messages || !Array.isArray(messages) || !messages.length) {
    return res.status(400).json({ error: 'messages required' });
  }

  const sanitized = messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-20)
    .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: sanitized,
      }),
    });

    if (!r.ok) {
      console.error('Anthropic error:', r.status, await r.text());
      return res.status(200).json({ reply: "I'm having a brief issue. Please try again or email consult@aquageo.in." });
    }

    const data = await r.json();
    const reply = data?.content?.[0]?.text || "Could you rephrase that? Or contact us directly.";
    return res.status(200).json({ reply });

  } catch (err) {
    console.error('handler error:', err);
    return res.status(200).json({ reply: "Something went wrong. Please email consult@aquageo.in or WhatsApp us." });
  }
}
