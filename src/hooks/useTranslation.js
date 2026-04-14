import { useState, useCallback } from 'react';
import { translateText } from '../utils/translate';

export function useTranslation() {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState(null);

  const translate = useCallback(async (text, sourceLang, targetLang = 'en') => {
    if (!text?.trim()) return '';
    setIsTranslating(true);
    setError(null);
    try {
      const result = await translateText(text, sourceLang, targetLang);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsTranslating(false);
    }
  }, []);

  return { translate, isTranslating, error };
}
