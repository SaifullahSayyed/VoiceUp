import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, ArrowLeft, Volume2, RefreshCw, AlertTriangle, AlertCircle, Phone } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useTranslation } from '../hooks/useTranslation';
import SuggestionChips from './SuggestionChips';
import { getSuggestions } from '../utils/gemini';
import { getSettings, getGeminiKey } from '../utils/storage';
import { getLangByCode } from '../data/languages';

export default function TranslatorScreen({ mode = 'clinic', langCode = 'es', onBack }) {
  const settings = getSettings();
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || getGeminiKey();
  const langObj = getLangByCode(langCode);

  const [originalText, setOriginalText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [translateError, setTranslateError] = useState(null);
  const lastTranscriptRef = useRef('');

  const { transcript, interimTranscript, isListening, startListening, stopListening, reset, error: speechError, isSupported } = useSpeechRecognition();
  const { speak, isSpeaking, stop } = useSpeechSynthesis();
  const { translate, isTranslating } = useTranslation();

  const sourceLang = isReversed ? 'en' : langCode;
  const targetLang = isReversed ? langCode : 'en';
  const sourceSpeechCode = isReversed ? 'en-US' : langObj.speechCode;
  const targetSpeechCode = isReversed ? langObj.speechCode : 'en-US';
  const modeLabel = mode === '911' ? '911 Support Mode' : 'School / Clinic Mode';
  const isEmergency = mode === '911';

  // When transcript finalizes, translate it
  useEffect(() => {
    if (!transcript || isListening) return;
    if (transcript === lastTranscriptRef.current) return;
    lastTranscriptRef.current = transcript;
    setOriginalText(transcript);
    handleTranslate(transcript);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript, isListening]);

  const handleTranslate = async (text) => {
    if (!text?.trim()) return;
    setTranslateError(null);
    setSuggestions([]);

    const result = await translate(text, sourceLang, targetLang);
    if (result) {
      setTranslatedText(result);
      speak(result, targetSpeechCode, settings.rate, settings.volume);

      if (geminiKey) {
        setIsSuggestionsLoading(true);
        getSuggestions(result, modeLabel, geminiKey)
          .then(setSuggestions)
          .catch(() => [])
          .finally(() => setIsSuggestionsLoading(false));
      }
    } else {
      setTranslateError('Translation unavailable — try the Phrase Board');
    }
  };

  const handleMicPress = () => {
    if (isListening) {
      stopListening();
    } else {
      reset();
      lastTranscriptRef.current = '';
      setOriginalText('');
      setTranslatedText('');
      setSuggestions([]);
      setTranslateError(null);
      startListening(sourceSpeechCode);
    }
  };

  const handleSuggestionTap = async (phrase) => {
    speak(phrase, 'en-US', settings.rate, settings.volume);
    setTranslatedText(phrase);
    const back = await translate(phrase, 'en', langCode);
    if (back) setOriginalText(back);
  };

  const handleReplay = () => {
    if (translatedText) speak(translatedText, targetSpeechCode, settings.rate, settings.volume);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`min-h-screen flex flex-col relative z-10`}
    >
      {/* Top Bar */}
      <div className={`flex items-center px-4 pt-safe pt-6 pb-4 shadow-sm z-20 ${isEmergency ? 'bg-gradient-to-r from-red-600 to-red-800' : 'bg-gradient-to-r from-blue-700 to-indigo-800'}`}>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={onBack} 
          className="p-2 rounded-xl text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center backdrop-blur-sm"
        >
          <ArrowLeft className="w-6 h-6" strokeWidth={2.5} />
        </motion.button>
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-base flex items-center justify-center gap-2">
            {isEmergency ? <AlertCircle className="w-5 h-5" /> : null}
            {modeLabel}
          </p>
          <p className="text-xs text-white/80 font-medium tracking-wide">
            {isReversed ? `English → ${langObj.label.split(' ')[0]}` : `${langObj.flag} ${langObj.label.split('(')[1]?.replace(')', '') || langObj.label.split(' ')[0]} → English`}
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.9, rotate: 180 }}
          onClick={() => { setIsReversed((r) => !r); reset(); lastTranscriptRef.current = ''; setOriginalText(''); setTranslatedText(''); setSuggestions([]); }}
          className="p-2 rounded-xl text-white hover:bg-white/20 transition-colors bg-white/10 backdrop-blur-sm shadow-inner min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="Switch direction"
        >
          <RefreshCw className="w-5 h-5" strokeWidth={2.5} />
        </motion.button>
      </div>

      {/* 911 Disclaimer */}
      <AnimatePresence>
        {isEmergency && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mx-4 mt-4 p-3 bg-red-100/80 backdrop-blur-md border border-red-300 rounded-xl flex items-start gap-3 shadow-md">
              <PhoneAlert className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-red-900 leading-tight">
                This tool supports communication — <strong className="text-red-700">always dial 911 directly</strong> in emergencies.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isSupported && (
        <div className="mx-4 mt-4 p-4 glass-panel bg-amber-50/50 border border-amber-300 rounded-xl">
          <p className="text-sm font-semibold text-amber-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            Voice input requires Chrome or Edge browser. Use the Phrase Board for offline use.
          </p>
        </div>
      )}

      <div className="flex-1 px-4 py-4 flex flex-col gap-5 overflow-y-auto z-10 pb-20">
        
        {/* Mic Button Area */}
        <div className="flex flex-col items-center py-6">
          <div className="relative">
            {/* Outer animated halo when listening */}
            {isListening && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                className={`absolute inset-0 rounded-full blur-xl ${isEmergency ? 'bg-red-500' : 'bg-blue-500'}`}
              />
            )}
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleMicPress}
              disabled={!isSupported}
              className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-300 disabled:opacity-50 border-4 border-white/40 backdrop-blur-md
                ${isListening 
                  ? (isEmergency ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700') 
                  : (isEmergency ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600')}
              `}
            >
              {isListening ? (
                <Square className="w-10 h-10 text-white fill-white" strokeWidth={2} />
              ) : (
                <Mic className="w-12 h-12 text-white" strokeWidth={2.5} />
              )}

              {/* Inner ping overlay */}
              {isListening && (
                <span className={`absolute inset-0 rounded-full animate-ping opacity-30 ${isEmergency ? 'bg-red-300' : 'bg-blue-300'}`} />
              )}
            </motion.button>
          </div>

          <motion.p 
            key={isListening ? 'listening' : isTranslating ? 'translating' : 'idle'}
            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-sm font-bold tracking-widest uppercase"
          >
            {isListening ? (
              <span className={`${isEmergency ? 'text-red-600' : 'text-blue-600'} animate-pulse drop-shadow-sm`}>
                ● Listening... tap to stop
              </span>
            ) : isTranslating ? (
              <span className="text-indigo-600 drop-shadow-sm">Translating...</span>
            ) : (
              <span className="text-gray-500">Tap microphone to speak</span>
            )}
          </motion.p>
        </div>

        {speechError && (
          <div className="p-3 glass-panel bg-amber-50/80 border border-amber-200 rounded-xl shadow-sm">
            <p className="text-sm font-semibold text-amber-800 text-center">{speechError}</p>
          </div>
        )}

        {/* Input Text Box */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-2 block">
            {isReversed ? '🇺🇸 You said (English)' : `${langObj.flag} You said`}
          </label>
          <div className="relative">
            <textarea
              readOnly
              value={isListening && interimTranscript ? interimTranscript : (originalText || '')}
              placeholder={isListening ? 'Listening...' : 'Tap microphone, then speak...'}
              className={`w-full glass-panel-heavy rounded-[1.5rem] p-5 text-xl font-medium text-gray-900 min-h-[110px] resize-none focus:outline-none transition-all shadow-md
                ${isListening ? (isEmergency ? 'border-red-400/60 bg-red-50/80 shadow-red-500/10' : 'border-blue-400/60 bg-blue-50/80 shadow-blue-500/10') : 'border-white/60'}`}
            />
            {isListening && interimTranscript && (
              <span className="absolute bottom-3 right-4 text-xs font-bold text-gray-400 tracking-wider">LIVE</span>
            )}
          </div>
        </motion.div>

        {/* Translation Box */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center justify-between mb-2 px-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              {isReversed ? `${langObj.flag} Translation` : '🇺🇸 English Translation'}
            </label>
            <AnimatePresence>
              {translatedText && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={handleReplay}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-200 transition-colors min-h-[32px] shadow-sm border border-blue-200/50"
                >
                  <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                  {isSpeaking ? 'Speaking...' : 'Replay'}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <div className={`relative w-full glass-panel-heavy rounded-[1.5rem] p-5 text-2xl font-bold min-h-[110px] transition-all shadow-md flex items-center
            ${isTranslating ? 'border-indigo-300 bg-indigo-50/80 shadow-indigo-500/10' : translatedText ? 'border-emerald-300 bg-emerald-50/80 text-emerald-900 shadow-emerald-500/10' : 'border-white/60 text-gray-400'}`}>
            {isTranslating ? (
              <div className="flex items-center gap-3 w-full">
                <div className="w-5 h-5 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-lg text-indigo-600">Translating...</span>
              </div>
            ) : translateError ? (
              <p className="text-lg text-red-600">{translateError}</p>
            ) : (
              <span className={!translatedText ? 'opacity-50 font-medium text-xl' : ''}>
                {translatedText || 'Translation will appear here'}
              </span>
            )}
          </div>
        </motion.div>

        {/* Suggestion Chips */}
        <AnimatePresence>
          {(geminiKey && (suggestions.length > 0 || isSuggestionsLoading)) && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
              <div className="mt-2">
                 {/* Re-use the existing SuggestionChips component which we will also upgrade next */}
                <SuggestionChips
                  suggestions={suggestions}
                  onSuggestionTap={handleSuggestionTap}
                  isLoading={isSuggestionsLoading}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!geminiKey && (
          <p className="text-xs font-semibold text-gray-400 text-center mt-4 tracking-wide">
            Add a Gemini API key in Settings to enable AI suggestions
          </p>
        )}
      </div>
    </motion.div>
  );
}
