import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Stethoscope, MessageSquare, Phone, User, Mic, ChevronDown, ChevronRight } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { getSettings, saveSettings } from '../utils/storage';

const MODES = [
  {
    id: 'clinic',
    label: 'School / Clinic Mode',
    icon: Stethoscope,
    desc: 'General urgent translation for school & medical visits',
    color: 'glass-panel hover:bg-blue-50/50 border-blue-200/40',
    iconBg: 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 shadow-inner',
    textColor: 'text-blue-900',
  },
  {
    id: 'phrases',
    label: 'Emergency Phrases',
    icon: MessageSquare,
    desc: 'Offline pre-loaded phrase board — works without internet',
    color: 'glass-panel hover:bg-emerald-50/50 border-emerald-200/40',
    iconBg: 'bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700 shadow-inner',
    textColor: 'text-emerald-900',
  },
  {
    id: 'medical-card',
    label: 'Medical Info Card',
    icon: User,
    desc: 'Bilingual health card to hand to providers',
    color: 'glass-panel hover:bg-purple-50/50 border-purple-200/40',
    iconBg: 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700 shadow-inner',
    textColor: 'text-purple-900',
  },
  {
    id: '911',
    label: '911 Support Mode',
    icon: Phone,
    desc: 'Emergency phrases + translation with red-alert interface',
    color: 'glass-panel hover:bg-red-50/50 border-red-200/40',
    iconBg: 'bg-gradient-to-br from-red-100 to-red-200 text-red-700 shadow-inner',
    textColor: 'text-red-900',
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
    <motion.div 
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -15, scale: 0.96 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col pt-8 pb-6 relative z-10"
    >
      {/* Header */}
      <div className="pt-8 pb-6 px-6 text-center">
        <motion.div 
          initial={{ scale: 0, rotate: -10 }} 
          animate={{ scale: 1, rotate: 0 }} 
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-tr from-blue-700 to-indigo-500 rounded-[2rem] mb-6 shadow-2xl shadow-blue-900/30 border border-white/20 relative"
        >
          <div className="absolute inset-0 rounded-[2rem] bg-white/20 mix-blend-overlay"></div>
          <Mic className="w-12 h-12 text-white relative z-10" strokeWidth={2.5} />
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-gray-900 to-gray-600 tracking-tight drop-shadow-sm">
            VoiceUp
          </h1>
          <p className="mt-3 text-sm font-bold text-blue-700/80 tracking-[0.2em] uppercase">Urgent Language Bridge</p>
        </motion.div>
      </div>

      {/* Language Selector */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.3, duration: 0.4 }}
        className="px-6 mb-8 relative z-20"
      >
        <div className="glass-panel-heavy rounded-2xl p-4 shadow-xl border border-white/60">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2" htmlFor="lang-select">
            Your Language
          </label>
          <div className="relative">
            <select
              id="lang-select"
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="w-full appearance-none bg-white/80 border border-gray-200/50 rounded-xl px-4 py-3.5 pr-10 text-base font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-300/50 min-h-[52px] shadow-sm transition-all focus:bg-white"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
              <ChevronDown className="w-5 h-5" strokeWidth={3} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mode Buttons */}
      <div className="px-6 flex-1 flex flex-col">
        <motion.p 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3"
        >
          Choose a Mode
        </motion.p>
        <div className="grid grid-cols-1 gap-4">
          {MODES.map((mode, index) => {
            const Icon = mode.icon;
            return (
              <motion.button
                key={mode.id}
                onClick={() => handleMode(mode.id)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + (index * 0.1), duration: 0.4, ease: "easeOut" }}
                whileHover={{ scale: 1.02, y: -2, zIndex: 10 }}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-4 p-4 rounded-[1.5rem] transition-colors duration-300 text-left min-h-[88px] shadow-lg hover:shadow-2xl ${mode.color} group`}
              >
                <div className={`flex-shrink-0 w-14 h-14 ${mode.iconBg} rounded-[1.2rem] flex items-center justify-center border border-white/50 backdrop-blur-md group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-7 h-7" strokeWidth={2.5} />
                </div>
                <div className="flex-1 pr-2">
                  <div className={`font-extrabold text-lg ${mode.textColor}`}>{mode.label}</div>
                  <div className="text-sm text-gray-600/90 mt-1 font-medium leading-snug">{mode.desc}</div>
                </div>
                <div className="text-gray-400 group-hover:text-gray-700 transition-colors group-hover:translate-x-1 duration-300">
                  <ChevronRight className="w-6 h-6" strokeWidth={2.5} />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
