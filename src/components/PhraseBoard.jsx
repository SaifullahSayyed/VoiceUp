import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, Heart, ShieldAlert, Backpack, Pill, MessageCircle, AlertCircle } from 'lucide-react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getLangByCode } from '../data/languages';
import { getSettings } from '../utils/storage';

const CATEGORY_ICONS = {
  medical: <Heart className="w-4 h-4" />,
  safety: <ShieldAlert className="w-4 h-4" />,
  school: <Backpack className="w-4 h-4" />,
  pharmacy: <Pill className="w-4 h-4" />,
  general: <MessageCircle className="w-4 h-4" />,
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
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

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col relative z-10"
    >
      {/* Top Bar */}
      <div className={`flex items-center px-4 pt-safe pt-6 pb-4 shadow-sm z-20 ${isEmergency ? 'bg-gradient-to-r from-red-600 to-red-800' : 'bg-gradient-to-r from-blue-700 to-indigo-800'}`}>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={onBack} 
          className="p-2 rounded-xl text-white hover:bg-white/20 min-h-[44px] min-w-[44px] flex items-center justify-center backdrop-blur-sm transition-colors"
        >
          <ArrowLeft className="w-6 h-6" strokeWidth={2.5} />
        </motion.button>
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-base flex items-center justify-center gap-2">
            {isEmergency ? <AlertCircle className="w-5 h-5 text-white" /> : <MessageCircle className="w-5 h-5 text-white" />}
            {isEmergency ? 'Emergency Phrases' : 'Phrase Board'}
          </p>
          <p className="text-xs text-white/80 font-medium tracking-wide">
            Works offline · {langObj.flag} {langObj.label.split('(')[0].trim()} + English
          </p>
        </div>
        <div className="w-11" />
      </div>

      <AnimatePresence>
        {isEmergency && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
            <div className="mx-4 mt-4 p-3 bg-red-100/80 backdrop-blur-md border border-red-300 rounded-xl flex items-start gap-3 shadow-md">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-red-900 leading-tight">
                Always dial 911 directly in emergencies. This tool supports communication only.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-3 px-4 py-4 scrollbar-hide">
        {categories.map((cat) => (
          <motion.button
            whileTap={{ scale: 0.95 }}
            key={cat.id}
            id={`tab-${cat.id}`}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 min-h-[44px] shadow-sm ${
              activeCategory === cat.id
                ? isEmergency
                  ? 'bg-red-600 text-white shadow-red-500/20'
                  : 'bg-indigo-600 text-white shadow-indigo-500/20'
                : 'glass-panel text-gray-700 hover:bg-white/80'
            }`}
          >
            {CATEGORY_ICONS[cat.id] || <MessageCircle className="w-4 h-4" />}
            <span>{cat.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Phrases Grid */}
      <div className="flex-1 px-4 pb-6 overflow-y-auto">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 mt-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-28 glass-panel animate-pulse rounded-2xl border-white/50" />
            ))}
          </div>
        ) : loadError ? (
          <div className="text-center py-12 glass-panel rounded-2xl mt-4">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-2" />
            <p className="text-red-700 font-bold">{loadError}</p>
            <p className="text-sm text-gray-600 mt-1">Ensure phrases.json is loaded correctly.</p>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            key={activeCategory} // forces re-render animation when category changes
            className="grid grid-cols-2 gap-4 mt-2 pb-8"
          >
            {activePhrases.map((phrase) => (
              <motion.button
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                key={phrase.id}
                id={`phrase-${phrase.id}`}
                onClick={() => handlePhraseCard(phrase)}
                className="glass-panel-heavy rounded-2xl p-4 text-left transition-all duration-300 min-h-[100px] flex flex-col justify-center shadow-lg hover:shadow-xl hover:shadow-indigo-500/10 group"
              >
                <p className="phrase-text text-sm font-extrabold text-gray-900 leading-snug line-clamp-3 group-hover:text-indigo-900 transition-colors">
                  {phrase[langCode] || phrase.en}
                </p>
                <div className="w-6 h-0.5 bg-indigo-200 my-2 rounded-full transition-all group-hover:w-10" />
                <p className="text-xs font-semibold text-gray-500 leading-snug line-clamp-2">
                  {phrase.en}
                </p>
              </motion.button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Selected Phrase Modal */}
      <AnimatePresence>
        {selectedPhrase && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end z-50 shadow-2xl" 
            onClick={handleClose}
          >
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full bg-white/90 backdrop-blur-xl rounded-t-[2rem] p-6 shadow-2xl border-t border-white/50" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6 opacity-50" />
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-indigo-50/80 rounded-2xl p-4 border border-indigo-100 shadow-inner">
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2">
                    {langObj.flag} {langObj.label.split('(')[0].trim()}
                  </p>
                  <p className="text-xl font-black text-gray-900 leading-snug">
                    {selectedPhrase[langCode] || selectedPhrase.en}
                  </p>
                </div>
                <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-200/50 shadow-inner">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">🇺🇸 English</p>
                  <p className="text-xl font-bold text-gray-800 leading-snug">
                    {selectedPhrase.en}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  id="speak-phrase-btn"
                  onClick={() => speak(selectedPhrase.en, 'en-US', settings.rate, settings.volume)}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30"
                >
                  <Volume2 className="w-5 h-5" />
                  {isSpeaking ? 'Speaking...' : 'Speak English'}
                </motion.button>
                {selectedPhrase[langCode] && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    id="speak-native-btn"
                    onClick={() => speak(selectedPhrase[langCode], langObj.speechCode, settings.rate, settings.volume)}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2 shadow-md"
                  >
                    {langObj.flag} Speak {langObj.label.split('(')[0].trim()}
                  </motion.button>
                )}
              </div>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={handleClose} 
                className="mt-4 w-full py-3 text-sm text-gray-500 hover:text-gray-900 font-bold uppercase tracking-wider transition-colors"
              >
                Close
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
