import { useState } from 'react';
import { LANGUAGES } from '../data/languages';
import { getSettings, saveSettings, getGeminiKey, saveGeminiKey, clearAllData, hasCustomGeminiKey } from '../utils/storage';

export default function SettingsScreen({ onBack }) {
  const [settings, setSettings] = useState(() => getSettings());
  // Only show the key in the input if it's a custom user key.
  const [geminiKey, setGeminiKey] = useState(() => hasCustomGeminiKey() ? getGeminiKey() : '');
  const [showKey, setShowKey] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const update = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleSaveKey = () => {
    saveGeminiKey(geminiKey);
    setSavedMsg('Saved ✓');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const handleClearAll = () => {
    clearAllData();
    setSettings(getSettings());
    setGeminiKey('');
    setShowClearConfirm(false);
    setSavedMsg('All data cleared');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  // Determine current key status
  const keyStatus = hasCustomGeminiKey() 
    ? { text: '✓ Using your custom API key', color: 'text-green-600' }
    : getGeminiKey() 
      ? { text: '✓ Using default app key', color: 'text-blue-600' }
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Bar */}
      <div className="flex items-center px-4 pt-4 pb-3 bg-white border-b border-gray-200">
        <button id="back-btn-settings" onClick={onBack} className="p-2 rounded-xl text-gray-700 hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <p className="flex-1 text-center font-bold text-gray-900 text-base">⚙️ Settings</p>
        <div className="w-10" />
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">

        {/* Default Language */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-bold text-gray-800 mb-3">🌐 Default Language</h2>
          <select
            id="settings-lang"
            value={settings.lang}
            onChange={(e) => update('lang', e.target.value)}
            className="w-full appearance-none bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-base font-medium text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:border-blue-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Gemini API Key */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-bold text-gray-800 mb-1">✨ Gemini API Key</h2>
          <p className="text-xs text-gray-500 mb-3">
            Optional. Enables AI next-step suggestions. Get a free key at{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-blue-600 underline">
              aistudio.google.com
            </a>
            . Leave blank to use the app's default key.
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="gemini-key-input"
                type={showKey ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Paste your API key here (Optional)"
                className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-300 focus:border-blue-500 pr-10"
              />
              <button
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                tabIndex={-1}
              >
                {showKey ? '🙈' : '👁️'}
              </button>
            </div>
            <button
              id="save-key-btn"
              onClick={handleSaveKey}
              className="btn-primary px-4 py-3 whitespace-nowrap text-sm"
            >
              {savedMsg === 'Saved ✓' ? '✓' : 'Save'}
            </button>
          </div>
          {keyStatus && <p className={`mt-2 text-xs font-medium ${keyStatus.color}`}>{keyStatus.text}</p>}
        </div>

        {/* Speech Controls */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-800">🔊 Speech Controls</h2>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-sm font-medium text-gray-700" htmlFor="rate-slider">Speech Rate</label>
              <span className="text-sm font-semibold text-blue-700">{settings.rate.toFixed(1)}x</span>
            </div>
            <input
              id="rate-slider"
              type="range"
              min="0.7"
              max="1.3"
              step="0.1"
              value={settings.rate}
              onChange={(e) => update('rate', parseFloat(e.target.value))}
              className="w-full accent-blue-700 h-2 rounded-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Slower (0.7x)</span>
              <span>Faster (1.3x)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-sm font-medium text-gray-700" htmlFor="volume-slider">Volume</label>
              <span className="text-sm font-semibold text-blue-700">{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.volume}
              onChange={(e) => update('volume', parseFloat(e.target.value))}
              className="w-full accent-blue-700 h-2 rounded-full"
            />
          </div>
        </div>

        {/* Accessibility */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <h2 className="text-sm font-bold text-gray-800 mb-3">♿ Accessibility</h2>
          <label className="flex items-center justify-between min-h-[48px] cursor-pointer" htmlFor="hc-toggle">
            <div>
              <p className="text-sm font-semibold text-gray-800">High Contrast Mode</p>
              <p className="text-xs text-gray-500">Larger text, stronger contrast for easier reading</p>
            </div>
            <div className="relative ml-4">
              <input
                id="hc-toggle"
                type="checkbox"
                checked={settings.highContrast || false}
                onChange={(e) => {
                  update('highContrast', e.target.checked);
                  document.documentElement.classList.toggle('high-contrast', e.target.checked);
                }}
                className="sr-only"
              />
              <div className={`w-12 h-6 rounded-full transition-colors ${settings.highContrast ? 'bg-blue-700' : 'bg-gray-300'}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${settings.highContrast ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </div>
          </label>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-2xl p-4 border border-red-200 shadow-sm">
          <h2 className="text-sm font-bold text-red-700 mb-3">⚠️ Data</h2>
          {!showClearConfirm ? (
            <button
              id="clear-data-btn"
              onClick={() => setShowClearConfirm(true)}
              className="w-full py-3 rounded-xl border-2 border-red-300 text-red-700 font-semibold text-sm hover:bg-red-50 transition min-h-[48px]"
            >
              Clear All Data
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-red-700 font-medium text-center">Are you sure? This cannot be undone.</p>
              <div className="flex gap-2">
                <button onClick={handleClearAll} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm">
                  Yes, Clear All
                </button>
                <button onClick={() => setShowClearConfirm(false)} className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {savedMsg && savedMsg !== 'Saved ✓' && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-center text-sm font-medium text-green-700">
            {savedMsg}
          </div>
        )}

        <div className="text-center pb-6">
          <p className="text-xs text-gray-400">VoiceUp v1.0 · HackAmerica 2026</p>
          <p className="text-xs text-gray-400 mt-1">All data stored on your device only. No account required.</p>
        </div>
      </div>
    </div>
  );
}
