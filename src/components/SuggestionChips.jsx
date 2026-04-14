import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getSettings } from '../utils/storage';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function SuggestionChips({ suggestions, onSuggestionTap, isLoading }) {
  const { speak } = useSpeechSynthesis();
  const settings = getSettings();

  const handleTap = useCallback((phrase) => {
    // Note: TranslatorScreen already handles speaking, we just pass the phrase up.
    if (onSuggestionTap) onSuggestionTap(phrase);
  }, [onSuggestionTap]);

  if (isLoading) {
    return (
      <div className="mt-4">
        <p className="text-[10px] font-bold text-indigo-500/80 uppercase tracking-widest pl-1 mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> AI Suggestions
        </p>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 w-28 glass-panel animate-pulse rounded-full border border-indigo-200/50" />
          ))}
        </div>
      </div>
    );
  }

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="mt-4">
      <p className="text-[10px] font-bold text-indigo-600/80 uppercase tracking-widest pl-1 mb-2 flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 animate-pulse" /> AI Suggestions — Tap to speak
      </p>
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex gap-2.5 flex-wrap"
      >
        {suggestions.map((phrase, i) => (
          <motion.button
            variants={itemVariants}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            key={i}
            id={`suggestion-${i}`}
            onClick={() => handleTap(phrase)}
            className="px-5 py-2.5 bg-gradient-to-br from-indigo-50 to-white/90 border border-indigo-200/50 text-indigo-900 font-bold text-sm rounded-full min-h-[40px] transition-shadow hover:shadow-lg hover:shadow-indigo-500/10 text-left shadow-sm backdrop-blur-sm"
          >
            {phrase}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
