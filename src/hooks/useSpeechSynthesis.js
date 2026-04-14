import { useState, useCallback, useRef } from 'react';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef(null);

  const speak = useCallback((text, langCode = 'en-US', rate = 1, volume = 1) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    utterance.lang = langCode;
    utterance.rate = Math.min(Math.max(rate, 0.5), 2);
    utterance.volume = Math.min(Math.max(volume, 0), 1);
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    const doSpeak = () => {
      // Find best matching voice for the language
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = langCode.split('-')[0];
      // Prefer local service voices for better quality
      const localVoice = voices.find((v) => v.lang.startsWith(langPrefix) && v.localService);
      const anyVoice = voices.find((v) => v.lang.startsWith(langPrefix));
      const matchedVoice = localVoice || anyVoice;
      if (matchedVoice) utterance.voice = matchedVoice;
      window.speechSynthesis.speak(utterance);
    };

    // Voices may not be loaded yet on first call (Safari/Chrome quirk)
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', doSpeak, { once: true });
    } else {
      doSpeak();
    }
  }, []);

  const stop = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return { speak, stop, isSpeaking };
}
