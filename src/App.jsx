import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Settings } from 'lucide-react';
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

  const is911 = view === 'translator' && mode === '911';
  const bgClass = is911 ? 'bg-mesh-911' : 'bg-mesh';

  return (
    <div className={`min-h-screen w-full transition-colors duration-1000 ${bgClass}`}>
      <div className="max-w-lg mx-auto min-h-screen relative overflow-hidden bg-white/30 backdrop-blur-md shadow-2xl border-x border-white/40">
      {/* Settings gear — always visible except on settings screen */}
      <AnimatePresence>
        {view !== 'settings' && (
          <button
            id="settings-btn"
            onClick={() => navigate('settings')}
            className="fixed top-4 right-4 z-40 w-12 h-12 glass-panel rounded-full shadow-md flex items-center justify-center text-gray-700 hover:text-gray-900 transition-all hover:scale-105 active:scale-95"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2} />
          </button>
        )}
      </AnimatePresence>

      {/* View Router */}
      <AnimatePresence mode="wait">
        {view === 'home' && (
          <HomeScreen key="home" onNavigate={navigate} />
        )}

        {view === 'translator' && (
          <TranslatorScreen key="translator" mode={mode} langCode={langCode} onBack={goBack} />
        )}

        {view === 'phrases' && (
          <PhraseBoard key="phrases" langCode={langCode} mode={mode} onBack={goBack} />
        )}

        {view === 'medical-card' && (
          <MedicalCard key="medical-card" langCode={langCode} onBack={goBack} />
        )}

        {view === 'settings' && (
          <SettingsScreen key="settings" onBack={goBack} />
        )}
      </AnimatePresence>
    </div>
  </div>
  );
}
