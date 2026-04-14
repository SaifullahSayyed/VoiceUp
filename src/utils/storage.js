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

export const getGeminiKey = () => {
  return localStorage.getItem(KEYS.GEMINI_KEY) || '';
};

export const saveGeminiKey = (k) => {
  localStorage.setItem(KEYS.GEMINI_KEY, k.trim());
};

export const clearAllData = () => {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
};
