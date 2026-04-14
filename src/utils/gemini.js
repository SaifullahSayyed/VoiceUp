// Gemini Flash API wrapper for AI suggestion chips

export async function getSuggestions(translatedText, mode, apiKey) {
  if (!apiKey || !translatedText) return [];

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const prompt = `You are an emergency communication assistant helping someone with limited English communicate urgent needs.
Someone with limited English just said: "${translatedText}"
Context: ${mode} situation.
Generate exactly 3 short follow-up phrases in English (max 8 words each) they will most likely need to say next.
Respond ONLY with valid JSON, no markdown, no explanation:
{"suggestions":["phrase1","phrase2","phrase3"]}`;

  try {
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 200 },
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.warn('[gemini] API error:', res.status);
      return [];
    }

    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [];
  } catch (err) {
    console.warn('[gemini] Failed:', err.message);
    return [];
  }
}
