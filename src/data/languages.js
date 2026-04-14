export const LANGUAGES = [
  { code: 'es', label: 'Español (Spanish)', flag: '🇲🇽', speechCode: 'es-US' },
  { code: 'zh', label: '中文 (Mandarin Chinese)', flag: '🇨🇳', speechCode: 'zh-CN' },
  { code: 'ar', label: 'العربية (Arabic)', flag: '🇸🇦', speechCode: 'ar-SA' },
  { code: 'hi', label: 'हिन्दी (Hindi)', flag: '🇮🇳', speechCode: 'hi-IN' },
  { code: 'vi', label: 'Tiếng Việt (Vietnamese)', flag: '🇻🇳', speechCode: 'vi-VN' },
  { code: 'ht', label: 'Kreyòl Ayisyen (Haitian Creole)', flag: '🇭🇹', speechCode: 'fr-FR' },
  { code: 'pt', label: 'Português (Portuguese)', flag: '🇧🇷', speechCode: 'pt-BR' },
  { code: 'tl', label: 'Filipino (Tagalog)', flag: '🇵🇭', speechCode: 'fil-PH' },
  { code: 'ko', label: '한국어 (Korean)', flag: '🇰🇷', speechCode: 'ko-KR' },
  { code: 'fr', label: 'Français (French)', flag: '🇫🇷', speechCode: 'fr-FR' },
  { code: 'ru', label: 'Русский (Russian)', flag: '🇷🇺', speechCode: 'ru-RU' },
  { code: 'am', label: 'አማርኛ (Amharic)', flag: '🇪🇹', speechCode: 'am-ET' },
];

export const getLangByCode = (code) =>
  LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
