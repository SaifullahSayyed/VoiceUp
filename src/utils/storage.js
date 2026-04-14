// localStorage helpers — all VoiceUp data stays on device

const KEYS = {
  MEDICAL: 'voiceup_medical',
  SETTINGS: 'voiceup_settings',
  GEMINI_KEY: 'voiceup_gemini_key',
};

const DEFAULT_SETTINGS = {
  lang: 'es',
  rate: 1,
  volume: 1,
  highContrast: false,
};

export const getMedicalCard = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.MEDICAL) || '{}');
  } catch { return {}; }
};

export const saveMedicalCard = (data) => {
  localStorage.setItem(KEYS.MEDICAL, JSON.stringify(data));
};

export const getSettings = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
    return { ...DEFAULT_SETTINGS, ...stored };
  } catch { return DEFAULT_SETTINGS; }
};

export const saveSettings = (s) => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(s));
};

// The default key comes from the Vite build-time env var VITE_GEMINI_API_KEY.
// Users can override it with their own key stored in localStorage.
// Neither key is committed to git — the env var is set on Vercel's dashboard.
const DEFAULT_GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export const getGeminiKey = () => {
  // User's own key takes priority; fall back to the shared default
  return localStorage.getItem(KEYS.GEMINI_KEY) || DEFAULT_GEMINI_KEY;
};

export const hasCustomGeminiKey = () => {
  return Boolean(localStorage.getItem(KEYS.GEMINI_KEY));
};

export const saveGeminiKey = (k) => {
  if (k.trim()) {
    localStorage.setItem(KEYS.GEMINI_KEY, k.trim());
  } else {
    // Clearing the field reverts to the shared default key
    localStorage.removeItem(KEYS.GEMINI_KEY);
  }
};

export const clearAllData = () => {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
};
