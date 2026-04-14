import { useState, useEffect, useCallback } from 'react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getLangByCode } from '../data/languages';
import { getSettings } from '../utils/storage';

const CATEGORY_ICONS = {
  medical: '❤️',
  safety: '🛡️',
  school: '🎒',
  pharmacy: '💊',
  general: '💬',
};

export default function PhraseBoard({ langCode = 'es', mode = 'phrases', onBack }) {
  const [phrases, setPhrases] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('medical');
  const [selectedPhrase, setSelectedPhrase] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const settings = getSettings();
  const langObj = getLangByCode(langCode);
  const { speak, isSpeaking } = useSpeechSynthesis();

  useEffect(() => {
    setIsLoading(true);
    fetch('/phrases/phrases.json')
      .then((r) => {
        if (!r.ok) throw new Error('Could not load phrases');
        return r.json();
      })
      .then((data) => {
        setCategories(data.categories || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setLoadError(err.message);
        setIsLoading(false);
      });
  }, []);

  const activePhrasesData = categories.find((c) => c.id === activeCategory);
  const activePhrases = activePhrasesData?.phrases || [];

  const handlePhraseCard = useCallback((phrase) => {
    speak(phrase.en, 'en-US', settings.rate, settings.volume);
    setSelectedPhrase(phrase);
  }, [speak, settings]);

  const handleClose = () => setSelectedPhrase(null);

  const isEmergency = mode === '911';
  const headerBg = isEmergency ? 'bg-red-600' : 'bg-blue-700';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Bar */}
      <div className={`flex items-center px-4 pt-4 pb-3 border-b ${headerBg}`}>
        <button id="back-btn-phrases" onClick={onBack} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-base">
            {isEmergency ? '🚨 Emergency Phrases' : '💬 Phrase Board'}
          </p>
          <p className="text-xs text-white/70">
            Works offline · {langObj.flag} {langObj.label.split('(')[0].trim()} + English
          </p>
        </div>
        <div className="w-10" />
      </div>

      {isEmergency && (
        <div className="mx-4 mt-3 p-3 bg-red-100 border border-red-300 rounded-xl">
          <p className="text-xs font-semibold text-red-800">⚠️ Always dial 911 directly in emergencies. This tool supports communication only.</p>
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-2 px-4 py-3 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            id={`tab-${cat.id}`}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all min-h-[40px] ${
              activeCategory === cat.id
                ? isEmergency
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-blue-700 text-white shadow-md'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span>{CATEGORY_ICONS[cat.id] || '💬'}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Phrases Grid */}
      <div className="flex-1 px-4 pb-6 overflow-y-auto">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 mt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white rounded-2xl border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : loadError ? (
          <div className="text-center py-12">
            <p className="text-red-600 font-medium">⚠️ {loadError}</p>
            <p className="text-sm text-gray-500 mt-1">Ensure phrases.json is loaded in public/phrases/</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 mt-2">
            {activePhrases.map((phrase) => (
              <button
                key={phrase.id}
                id={`phrase-${phrase.id}`}
                onClick={() => handlePhraseCard(phrase)}
                className="bg-white border-2 border-gray-100 rounded-2xl p-3 text-left active:scale-95 hover:border-blue-300 hover:shadow-md transition-all duration-150 min-h-[80px]"
              >
                <p className="phrase-text text-sm font-semibold text-gray-900 leading-snug line-clamp-3">
                  {phrase[langCode] || phrase.en}
                </p>
                <p className="mt-1.5 text-xs text-gray-400 leading-snug line-clamp-2">
                  {phrase.en}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Phrase Modal */}
      {selectedPhrase && (
        <div className="fixed inset-0 bg-black/60 flex items-end z-50 animate-fade-in" onClick={handleClose}>
          <div className="w-full bg-white rounded-t-3xl p-6 animate-slide-up shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-5" />
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="bg-blue-50 rounded-2xl p-4">
                <p className="text-xs font-bold text-blue-600 uppercase mb-2">{langObj.flag} {langObj.label.split('(')[0].trim()}</p>
                <p className="text-lg font-semibold text-gray-900 leading-snug">
                  {selectedPhrase[langCode] || selectedPhrase.en}
                </p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">🇺🇸 English</p>
                <p className="text-lg font-semibold text-gray-900 leading-snug">
                  {selectedPhrase.en}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                id="speak-phrase-btn"
                onClick={() => speak(selectedPhrase.en, 'en-US', settings.rate, settings.volume)}
                className="flex-1 btn-primary flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                </svg>
                {isSpeaking ? 'Speaking...' : 'Speak English'}
              </button>
              {selectedPhrase[langCode] && (
                <button
                  id="speak-native-btn"
                  onClick={() => speak(selectedPhrase[langCode], langObj.speechCode, settings.rate, settings.volume)}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2"
                >
                  {langObj.flag} Speak {langObj.label.split('(')[0].trim()}
                </button>
              )}
            </div>
            <button onClick={handleClose} className="mt-3 w-full py-3 text-sm text-gray-500 hover:text-gray-700 font-medium">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
