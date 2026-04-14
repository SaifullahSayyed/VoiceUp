// MyMemory Translation API wrapper with LibreTranslate fallback

export async function translateText(text, sourceLang, targetLang = 'en') {
  if (!text || !text.trim()) return '';

  // Try MyMemory first
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.trim())}&langpair=${sourceLang}|${targetLang}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data = await res.json();
      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        const translated = data.responseData.translatedText;
        // MyMemory sometimes returns the same text if confidence is low
        if (translated.toLowerCase() !== text.toLowerCase()) {
          return translated;
        }
      }
    }
  } catch (err) {
    console.warn('[translate] MyMemory failed:', err.message);
  }

  // Fallback: LibreTranslate public instance
  try {
    const res = await fetch('https://libretranslate.com/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text.trim(), source: sourceLang, target: targetLang, format: 'text' }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.translatedText) return data.translatedText;
    }
  } catch (err) {
    console.warn('[translate] LibreTranslate failed:', err.message);
  }

  throw new Error('Translation unavailable — use phrase board');
}
