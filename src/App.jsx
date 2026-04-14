import { useState, useEffect } from 'react';
import HomeScreen from './components/HomeScreen';
import TranslatorScreen from './components/TranslatorScreen';
import PhraseBoard from './components/PhraseBoard';
import MedicalCard from './components/MedicalCard';
import SettingsScreen from './components/SettingsScreen';
import { getSettings } from './utils/storage';

// Views: 'home' | 'translator' | 'phrases' | 'medical-card' | 'settings'
export default function App() {
  const [view, setView] = useState('home');
  const [mode, setMode] = useState('clinic');
  const [langCode, setLangCode] = useState(() => getSettings().lang || 'es');

  // Apply saved high contrast on mount
  useEffect(() => {
    const settings = getSettings();
    if (settings.highContrast) {
      document.documentElement.classList.add('high-contrast');
    }
  }, []);

  const navigate = (target, lang) => {
    if (lang) setLangCode(lang);
    if (target === 'clinic' || target === '911') {
      setMode(target);
      setView('translator');
    } else if (target === 'phrases') {
      setMode('phrases');
      setView('phrases');
    } else if (target === 'medical-card') {
      setView('medical-card');
    } else if (target === 'settings') {
      setView('settings');
    } else {
      setView(target);
    }
  };

  const goBack = () => setView('home');

  return (
    <div className="max-w-lg mx-auto min-h-screen relative">
      {/* Settings gear — always visible except on settings screen */}
      {view !== 'settings' && (
        <button
          id="settings-btn"
          onClick={() => navigate('settings')}
          className="fixed top-4 right-4 z-40 w-10 h-10 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full shadow-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all"
          aria-label="Settings"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      )}

      {/* View Router */}
      {view === 'home' && (
        <HomeScreen onNavigate={navigate} />
      )}

      {view === 'translator' && (
        <TranslatorScreen mode={mode} langCode={langCode} onBack={goBack} />
      )}

      {view === 'phrases' && (
        <PhraseBoard langCode={langCode} mode={mode} onBack={goBack} />
      )}

      {view === 'medical-card' && (
        <MedicalCard langCode={langCode} onBack={goBack} />
      )}

      {view === 'settings' && (
        <SettingsScreen onBack={goBack} />
      )}
    </div>
  );
}
