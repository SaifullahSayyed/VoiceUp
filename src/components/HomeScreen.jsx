import { useState, useEffect } from 'react';
import { LANGUAGES } from '../data/languages';
import { getSettings, saveSettings } from '../utils/storage';

const MODES = [
  {
    id: 'clinic',
    label: 'School / Clinic Mode',
    icon: '🏥',
    desc: 'General urgent translation for school & medical visits',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
    iconBg: 'bg-blue-100',
    textColor: 'text-blue-800',
  },
  {
    id: 'phrases',
    label: 'Emergency Phrases',
    icon: '💬',
    desc: 'Offline pre-loaded phrase board — works without internet',
    color: 'bg-green-50 border-green-200 hover:bg-green-100',
    iconBg: 'bg-green-100',
    textColor: 'text-green-800',
  },
  {
    id: 'medical-card',
    label: 'Medical Info Card',
    icon: '🪪',
    desc: 'Bilingual health card to hand to providers',
    color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
    iconBg: 'bg-purple-100',
    textColor: 'text-purple-800',
  },
  {
    id: '911',
    label: '911 Support Mode',
    icon: '🚨',
    desc: 'Emergency phrases + translation with red-alert interface',
    color: 'bg-red-50 border-red-200 hover:bg-red-100',
    iconBg: 'bg-red-100',
    textColor: 'text-red-800',
  },
];

export default function HomeScreen({ onNavigate }) {
  const settings = getSettings();
  const [selectedLang, setSelectedLang] = useState(settings.lang || 'es');

  useEffect(() => {
    const current = getSettings();
    if (current.lang !== selectedLang) {
      saveSettings({ ...current, lang: selectedLang });
    }
  }, [selectedLang]);

  const handleMode = (modeId) => {
    const current = getSettings();
    saveSettings({ ...current, lang: selectedLang });
    onNavigate(modeId, selectedLang);
  };

  const selectedLangObj = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col">
      {/* Header */}
      <div className="pt-10 pb-6 px-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-700 rounded-2xl mb-4 shadow-lg">
          <span className="text-3xl">🎙️</span>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">VoiceUp</h1>
        <p className="mt-2 text-base font-medium text-blue-700">Urgent Language Bridge</p>
        <p className="mt-1 text-sm text-gray-500">Supporting America's 25 million Limited English speakers</p>
      </div>

      {/* Language Selector */}
      <div className="px-6 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="lang-select">
          Your Language / Tu Idioma
        </label>
        <div className="relative">
          <select
            id="lang-select"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="w-full appearance-none bg-white border-2 border-blue-200 rounded-xl px-4 py-3.5 pr-10 text-base font-medium text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:border-blue-500 min-h-[52px] shadow-sm transition-all"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        <p className="mt-2 text-xs text-gray-500 text-center">
          Selected: <span className="font-semibold">{selectedLangObj.flag} {selectedLangObj.label}</span>
        </p>
      </div>

      {/* Mode Buttons */}
      <div className="px-6 flex-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">Choose a Mode</p>
        <div className="grid grid-cols-1 gap-3">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              id={`mode-${mode.id}`}
              onClick={() => handleMode(mode.id)}
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-150 active:scale-95 text-left min-h-[72px] ${mode.color}`}
            >
              <div className={`flex-shrink-0 w-12 h-12 ${mode.iconBg} rounded-xl flex items-center justify-center text-2xl`}>
                {mode.icon}
              </div>
              <div>
                <div className={`font-bold text-base ${mode.textColor}`}>{mode.label}</div>
                <div className="text-sm text-gray-500 mt-0.5">{mode.desc}</div>
              </div>
              <div className="ml-auto text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 text-center">
        <p className="text-xs text-gray-400 leading-relaxed">
          VoiceUp supports communication — it does not replace certified interpreters or 911 dispatch.<br />
          Always dial 911 directly in emergencies.
        </p>
      </div>
    </div>
  );
}
