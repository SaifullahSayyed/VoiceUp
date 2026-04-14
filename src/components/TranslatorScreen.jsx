import { useState, useEffect, useRef } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useTranslation } from '../hooks/useTranslation';
import SuggestionChips from './SuggestionChips';
import { getSuggestions } from '../utils/gemini';
import { getSettings, getGeminiKey } from '../utils/storage';
import { getLangByCode } from '../data/languages';

const MODE_CONFIG = {
  clinic: { label: 'School / Clinic Mode', icon: '🏥', accent: 'blue' },
  '911': { label: '911 Support Mode', icon: '🚨', accent: 'red' },
};

export default function TranslatorScreen({ mode = 'clinic', langCode = 'es', onBack }) {
  const settings = getSettings();
  const geminiKey = getGeminiKey();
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

  // When transcript finalizes, translate it (guard against duplicate calls)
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

      // Fetch Gemini suggestions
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
    // Speak the English phrase aloud first
    speak(phrase, 'en-US', settings.rate, settings.volume);
    setTranslatedText(phrase);
    // Then translate back to user language to show them
    const back = await translate(phrase, 'en', langCode);
    if (back) setOriginalText(back);
  };

  const handleReplay = () => {
    if (translatedText) speak(translatedText, targetSpeechCode, settings.rate, settings.volume);
  };

  const isEmergency = mode === '911';
  const micActiveColor = isEmergency ? 'bg-red-600' : 'bg-blue-700';
  const micIdleColor = isEmergency ? 'bg-red-500' : 'bg-blue-600';

  return (
    <div className={`min-h-screen flex flex-col ${isEmergency ? 'bg-red-50' : 'bg-white'}`}>
      {/* Top Bar */}
      <div className={`flex items-center px-4 pt-safe pt-4 pb-3 border-b ${isEmergency ? 'bg-red-600 border-red-700' : 'bg-blue-700 border-blue-800'}`}>
        <button id="back-btn" onClick={onBack} className="p-2 rounded-xl text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 text-center">
          <p className="font-bold text-white text-base">
            {isEmergency ? '🚨' : '🏥'} {modeLabel}
          </p>
          <p className="text-xs text-white/70">
            {isReversed ? `English → ${langObj.label.split(' ')[0]}` : `${langObj.flag} ${langObj.label.split('(')[1]?.replace(')', '') || langObj.label.split(' ')[0]} → English`}
          </p>
        </div>
        <button
          id="toggle-direction-btn"
          onClick={() => { setIsReversed((r) => !r); reset(); lastTranscriptRef.current = ''; setOriginalText(''); setTranslatedText(''); setSuggestions([]); }}
          className="p-2 rounded-xl text-white hover:bg-white/20 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="Switch direction"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>
      </div>

      {/* 911 Disclaimer */}
      {isEmergency && (
        <div className="mx-4 mt-4 p-3 bg-red-100 border border-red-300 rounded-xl flex items-start gap-2">
          <span className="text-red-600 text-lg flex-shrink-0 mt-0.5">⚠️</span>
          <p className="text-sm font-semibold text-red-800">
            This tool supports communication — <strong>always dial 911 directly</strong> in emergencies.
          </p>
        </div>
      )}

      {/* Not Supported Warning */}
      {!isSupported && (
        <div className="mx-4 mt-4 p-4 bg-amber-50 border border-amber-300 rounded-xl">
          <p className="text-sm font-semibold text-amber-800">⚠️ Voice input requires Chrome or Edge browser. Use the Phrase Board for offline use.</p>
        </div>
      )}

      <div className="flex-1 px-4 py-4 flex flex-col gap-4 overflow-y-auto">
        {/* Mic Button */}
        <div className="flex flex-col items-center py-4">
          <button
            id="mic-button"
            onClick={handleMicPress}
            disabled={!isSupported}
            className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
              ${isListening ? `${micActiveColor} mic-recording` : `${micIdleColor} hover:scale-105`}`}
            aria-label={isListening ? 'Stop recording' : 'Start recording'}
          >
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
              {isListening ? (
                <rect x="6" y="6" width="12" height="12" rx="2" />
              ) : (
                <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm-2 16.93A8.001 8.001 0 0 1 4.07 11H2a10 10 0 0 0 8 9.8V23h4v-2.2A10 10 0 0 0 22 11h-2.07a8.001 8.001 0 0 1-5.93 6.93V17h-4v.93z" />
              )}
            </svg>
            {isListening && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-400 rounded-full animate-ping" />
            )}
          </button>
          <p className="mt-3 text-sm font-medium text-gray-500">
            {isListening ? (
              <span className="text-red-600 font-semibold animate-pulse">● Listening... tap to stop</span>
            ) : isTranslating ? (
              <span className="text-blue-600">Translating...</span>
            ) : (
              'Tap microphone to speak'
            )}
          </p>
        </div>

        {/* Speech error */}
        {speechError && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-800">{speechError}</p>
          </div>
        )}

        {/* Original Text Box */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {isReversed ? '🇺🇸 You said (English)' : `${langObj.flag} You said`}
            </label>
          </div>
          <div className="relative">
            <textarea
              id="original-text"
              readOnly
              value={isListening && interimTranscript ? interimTranscript : (originalText || '')}
              placeholder={isListening ? 'Listening...' : 'Tap mikrophone, then speak...'}
              className={`w-full bg-gray-50 border-2 rounded-xl p-4 text-lg text-gray-900 min-h-[90px] resize-none focus:outline-none transition-colors
                ${isListening ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
            />
            {isListening && interimTranscript && (
              <span className="absolute bottom-2 right-3 text-xs text-gray-400">live preview</span>
            )}
          </div>
        </div>

        {/* Translation Box */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {isReversed ? `${langObj.flag} Translation` : '🇺🇸 English Translation'}
            </label>
            {translatedText && (
              <button
                id="replay-btn"
                onClick={handleReplay}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition min-h-[32px]"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                </svg>
                {isSpeaking ? 'Speaking...' : 'Replay'}
              </button>
            )}
          </div>
          <div className={`relative w-full bg-gray-50 border-2 rounded-xl p-4 text-xl font-medium min-h-[90px] transition-all
            ${isTranslating ? 'border-blue-300 bg-blue-50' : translatedText ? 'border-green-300 bg-green-50 text-green-900' : 'border-gray-200 text-gray-400'}`}>
            {isTranslating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-blue-600">Translating...</span>
              </div>
            ) : translateError ? (
              <p className="text-sm text-red-600">{translateError}</p>
            ) : (
              translatedText || 'Translation will appear here'
            )}
          </div>
        </div>

        {/* Suggestion Chips */}
        {(geminiKey && (suggestions.length > 0 || isSuggestionsLoading)) && (
          <SuggestionChips
            suggestions={suggestions}
            onSuggestionTap={handleSuggestionTap}
            isLoading={isSuggestionsLoading}
          />
        )}

        {!geminiKey && (
          <p className="text-xs text-gray-400 text-center mt-2">
            Add a Gemini API key in ⚙️ Settings to enable AI suggestions
          </p>
        )}
      </div>
    </div>
  );
}
