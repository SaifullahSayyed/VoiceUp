import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ArrowLeft, Globe, Key, Volume2, Accessibility, AlertOctagon, Shell, Eye, EyeOff, Save, Trash2, ShieldAlert, CheckCircle } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { getSettings, saveSettings, getGeminiKey, saveGeminiKey, clearAllData, hasCustomGeminiKey } from '../utils/storage';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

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
    ? { text: 'Active: Custom User Key', icon: <Key className="w-3.5 h-3.5 text-emerald-500" />, color: 'bg-emerald-50 text-emerald-700 border-emerald-200/50' }
    : getGeminiKey() 
      ? { text: 'Active: Default App Key', icon: <Shell className="w-3.5 h-3.5 text-blue-500" />, color: 'bg-blue-50 text-blue-700 border-blue-200/50' }
      : null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col relative z-10"
    >
      {/* Top Bar */}
      <div className="flex items-center px-4 pt-safe pt-6 pb-4 bg-gradient-to-r from-blue-700 to-indigo-800 shadow-sm z-20">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center backdrop-blur-sm transition-colors">
          <ArrowLeft className="w-6 h-6" strokeWidth={2.5} />
        </motion.button>
        <div className="flex-1 text-center font-bold text-white text-base flex justify-center items-center gap-2">
          <Settings className="w-5 h-5" /> Settings
        </div>
        <div className="w-11" />
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex-1 px-4 py-6 space-y-5 overflow-y-auto no-scrollbar z-10 pb-[100px]">

        {/* Default Language */}
        <motion.div variants={itemVariants} className="glass-panel p-5 rounded-[1.5rem] border border-white/50 shadow-sm">
          <h2 className="text-[11px] font-black text-indigo-500 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Globe className="w-4 h-4" /> Default Language</h2>
          <div className="relative">
            <select
              id="settings-lang"
              value={settings.lang}
              onChange={(e) => update('lang', e.target.value)}
              className="w-full appearance-none bg-white/60 border border-white/60 rounded-xl px-4 py-3 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm min-h-[52px]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* Gemini API Key */}
        <motion.div variants={itemVariants} className="glass-panel p-5 rounded-[1.5rem] border border-white/50 shadow-sm">
          <div className="flex justify-between items-center mb-2">
             <h2 className="text-[11px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1.5"><Key className="w-4 h-4" /> Gemini API Key</h2>
             {keyStatus && (
               <span className={`text-[9px] font-bold px-2 py-1 flex items-center gap-1 rounded-full border ${keyStatus.color}`}>
                 {keyStatus.icon} {keyStatus.text}
               </span>
             )}
          </div>
          <p className="text-[11px] font-semibold text-gray-500 mb-4 leading-relaxed pr-2">
            Optional. Unlocks AI suggestions. Get a free key at {' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-indigo-600 font-bold hover:underline underline-offset-2">
              aistudio.google.com
            </a>
            . Leave blank to use app default.
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="gemini-key-input"
                type={showKey ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Paste API key (Optional)"
                className="w-full bg-white/60 border border-white/60 rounded-xl pl-4 py-3 pr-[50px] text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm min-h-[52px]"
              />
              <button
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-indigo-400 hover:text-indigo-600 transition-colors"
                tabIndex={-1}
              >
                {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <motion.button whileTap={{ scale: 0.95 }} id="save-key-btn" onClick={handleSaveKey} className="btn-primary min-w-[60px] flex items-center justify-center p-0 rounded-xl shadow-lg shadow-indigo-500/20">
              {savedMsg === 'Saved ✓' ? <CheckCircle className="w-5 h-5" /> : <Save className="w-5 h-5"/>}
            </motion.button>
          </div>
        </motion.div>

        {/* Speech Controls */}
        <motion.div variants={itemVariants} className="glass-panel p-5 rounded-[1.5rem] border border-white/50 shadow-sm space-y-6">
          <h2 className="text-[11px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-1.5"><Volume2 className="w-4 h-4" /> Speech Controls</h2>

          <div>
            <div className="flex justify-between mb-2">
               <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide" htmlFor="rate-slider">Speech Rate</label>
               <span className="text-xs font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-md border border-indigo-100">{settings.rate.toFixed(1)}x</span>
            </div>
            <input
              id="rate-slider"
              type="range"
              min="0.7"
              max="1.3"
              step="0.1"
              value={settings.rate}
              onChange={(e) => update('rate', parseFloat(e.target.value))}
              className="w-full accent-indigo-600 h-2 bg-indigo-100 rounded-full appearance-none outline-none"
            />
            <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-2">
              <span>Slower</span>
              <span>Faster</span>
            </div>
          </div>

          <div>
             <div className="flex justify-between mb-2">
               <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wide" htmlFor="volume-slider">Volume</label>
               <span className="text-xs font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-md border border-indigo-100">{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.volume}
              onChange={(e) => update('volume', parseFloat(e.target.value))}
              className="w-full accent-indigo-600 h-2 bg-indigo-100 rounded-full appearance-none outline-none"
            />
          </div>
        </motion.div>

        {/* Accessibility */}
        <motion.div variants={itemVariants} className="glass-panel p-5 rounded-[1.5rem] border border-white/50 shadow-sm">
           <h2 className="text-[11px] font-black text-indigo-500 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Accessibility className="w-4 h-4" /> Accessibility</h2>
          <label className="flex items-center justify-between min-h-[48px] cursor-pointer group" htmlFor="hc-toggle">
            <div>
              <p className="text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">High Contrast Mode</p>
              <p className="text-[11px] font-semibold text-gray-500">Larger text, stronger contrast</p>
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
              <div className={`w-12 h-6 rounded-full transition-colors duration-300 shadow-inner ${settings.highContrast ? 'bg-indigo-600' : 'bg-gray-300/50'}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-md mt-0.5 transition-transform duration-300 ${settings.highContrast ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </div>
          </label>
        </motion.div>

        {/* Danger Zone */}
        <motion.div variants={itemVariants} className="bg-gradient-to-br from-red-50/90 to-white/90 backdrop-blur-md p-5 rounded-[1.5rem] border border-red-200/50 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none"><AlertOctagon className="w-24 h-24 text-red-500" /></div>
          <h2 className="text-[11px] font-black text-red-600 uppercase tracking-widest mb-3 flex items-center gap-1.5 relative z-10"><ShieldAlert className="w-4 h-4" /> Danger Zone</h2>
          <AnimatePresence mode="wait">
            {!showClearConfirm ? (
              <motion.button
                key="btn-clear"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                id="clear-data-btn"
                onClick={() => setShowClearConfirm(true)}
                className="w-full py-4 rounded-xl border border-red-300/80 text-red-600 font-black text-sm bg-white/50 hover:bg-white shadow-sm transition-colors min-h-[52px] flex justify-center items-center gap-2 relative z-10"
              >
                <Trash2 className="w-4 h-4" /> Clear All Data
              </motion.button>
            ) : (
              <motion.div key="confirm-clear" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-3 relative z-10">
                <p className="text-[11px] font-bold text-red-800 text-center uppercase tracking-wider">Are you sure? This cannot be undone.</p>
                <div className="flex gap-2">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleClearAll} className="flex-1 py-3.5 rounded-xl bg-red-600 text-white font-black text-xs uppercase tracking-wide shadow-lg shadow-red-500/30">
                    Yes, Clear
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowClearConfirm(false)} className="flex-1 py-3.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-black text-xs uppercase tracking-wide shadow-sm hover:bg-gray-50">
                    Cancel
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {savedMsg && savedMsg !== 'Saved ✓' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-[11px] font-black uppercase tracking-widest text-emerald-600 shadow-sm">
              {savedMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center pb-6 pt-4">
          <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">VoiceUp v1.0 · HackAmerica</p>
          <p className="text-[9px] font-semibold text-gray-400 mt-1">All data stored on device. No account required.</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
