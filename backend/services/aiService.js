/**
 * AI / Multi-Agent Engine wrapper — powered by Groq.
 * Provides three agent workflows:
 *   1. classifyDistress   -> real-time safety classification (per message)
 *   2. generateChatReply  -> warm, supportive conversational response
 *   3. synthesizeReport   -> structured journal narrative + clinical report extraction
 *
 * Groq's API is used via the official `groq-sdk` package. Get a free API key at
 * https://console.groq.com/keys and set GROQ_API_KEY in .env.
 *
 * Model choice: 'llama-3.3-70b-versatile' is used by default — strong reasoning,
 * supports JSON mode, and runs at Groq's characteristic low latency. Swap via
 * GROQ_MODEL in .env if you want a smaller/faster or larger model.
 */

const Groq = require('groq-sdk');

const groqClient = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const SAFETY_CATEGORIES = [
  'NONE',
  'PANIC',
  'SUICIDAL_IDEATION',
  'SELF_HARM',
  'PSYCHOSIS',
  'SHOCK',
  'RAGE',
  'GENERAL_DISTRESS',
];

const ACUTE_THRESHOLD = 75; // distress score >= this triggers Emergency Safety Automation

/**
 * classifyDistress(text) -> { score: 0-100, category, isAcute }
 * In production this calls a dedicated safety-classifier prompt/model
 * (kept separate from the conversational agent for reliability).
 */
async function classifyDistress(text) {
  if (!groqClient) {
    return heuristicClassify(text); // offline fallback so the app is runnable without keys
  }

  const systemPrompt = `You are a mental-health safety classifier. Given a message, return ONLY
strict JSON: {"score": <0-100 integer>, "category": <one of ${SAFETY_CATEGORIES.join(', ')}>}.
score reflects acute risk to the person's safety (100 = immediate danger). Return nothing except
the JSON object — no markdown, no commentary.`;

  const completion = await groqClient.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });

  const parsed = JSON.parse(completion.choices[0].message.content);
  return {
    score: parsed.score,
    category: parsed.category,
    isAcute: parsed.score >= ACUTE_THRESHOLD,
  };
}

/** Very small offline heuristic used only when no API key is configured. */
function heuristicClassify(text) {
  const lower = text.toLowerCase();
  const map = [
    { kw: ['kill myself', 'suicide', 'end my life', "don't want to live"], category: 'SUICIDAL_IDEATION', score: 95 },
    { kw: ['cut myself', 'hurt myself', 'self harm'], category: 'SELF_HARM', score: 85 },
    { kw: ['hearing voices', 'not real', 'losing my mind'], category: 'PSYCHOSIS', score: 80 },
    { kw: ['panic attack', "can't breathe", 'panicking'], category: 'PANIC', score: 60 },
    { kw: ['furious', 'rage', 'want to hurt someone'], category: 'RAGE', score: 55 },
    { kw: ['shocked', 'in shock', "can't believe"], category: 'SHOCK', score: 40 },
  ];
  for (const entry of map) {
    if (entry.kw.some((k) => lower.includes(k))) {
      return { score: entry.score, category: entry.category, isAcute: entry.score >= ACUTE_THRESHOLD };
    }
  }
  return { score: 5, category: 'NONE', isAcute: false };
}

/**
 * generateChatReply(history, { isImmediateHelp, category }) -> string
 * history: [{ sender: 'USER'|'AI', content }]
 */
async function generateChatReply(history, opts = {}) {
  const basePersona = opts.isImmediateHelp
    ? `You are CareCompanion's First-Aid assistant. The person has flagged an acute topic
       (${opts.category || 'unspecified'}). Provide brief, grounded, step-by-step first-aid
       coping guidance. Stay calm, validating, non-clinical. Always encourage reaching a human
       (crisis line, trusted person, emergency services) if risk is high. Never provide a diagnosis.`
    : `You are CareCompanion's supportive companion chatbot. Open conversations warmly, invite the
       person to share at their own pace, reflect feelings back, and gently encourage healthy coping.
       You are not a replacement for a licensed clinician.`;

  if (!groqClient) {
    return "I'm here with you. Can you tell me a little more about what's going on right now?";
  }

  const messages = [
    { role: 'system', content: basePersona },
    ...history.map((m) => ({ role: m.sender === 'USER' ? 'user' : 'assistant', content: m.content })),
  ];

  const completion = await groqClient.chat.completions.create({
    model: MODEL,
    messages,
    temperature: 0.7,
  });

  return completion.choices[0].message.content;
}

/**
 * synthesizeReport(messages) -> { narrative, summary, riskLevel, tags }
 * Used for both the Journal (narrative) and Clinical Report (summary).
 */
async function synthesizeReport(messages) {
  if (!groqClient) {
    return {
      narrative: 'Journal generation requires a Groq API key to be configured (GROQ_API_KEY).',
      summary: 'Clinical report generation requires a Groq API key to be configured (GROQ_API_KEY).',
      riskLevel: 'LOW',
      tags: [],
    };
  }

  const transcript = messages.map((m) => `${m.sender}: ${m.content}`).join('\n');

  const systemPrompt = `You convert a raw chat transcript into two structured outputs, returned as
strict JSON: {"narrative": <first-person reflective journal entry>, "summary": <clinical-style
summary for a licensed psychologist>, "riskLevel": <LOW|MODERATE|HIGH|ACUTE>, "tags": [<short
topic keywords>]}. Be factual, non-judgmental, and preserve important safety context. Return
nothing except the JSON object.`;

  const completion = await groqClient.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: transcript },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  return JSON.parse(completion.choices[0].message.content);
}

module.exports = { classifyDistress, generateChatReply, synthesizeReport, ACUTE_THRESHOLD, MODEL };
