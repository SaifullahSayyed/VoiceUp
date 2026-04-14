import { useCallback } from 'react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getSettings } from '../utils/storage';

export default function SuggestionChips({ suggestions, onSuggestionTap, isLoading }) {
  const { speak } = useSpeechSynthesis();
  const settings = getSettings();

  const handleTap = useCallback((phrase) => {
    speak(phrase, 'en-US', settings.rate, settings.volume);
    if (onSuggestionTap) onSuggestionTap(phrase);
  }, [speak, settings, onSuggestionTap]);

  if (isLoading) {
    return (
      <div className="mt-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">AI Suggestions</p>
        <div className="flex gap-2 flex-wrap">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-9 w-32 bg-gray-200 rounded-full animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="mt-4 animate-slide-up">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
        <span>✨</span> AI Suggestions — Tap to speak
      </p>
      <div className="flex gap-2 flex-wrap">
        {suggestions.map((phrase, i) => (
          <button
            key={i}
            id={`suggestion-${i}`}
            onClick={() => handleTap(phrase)}
            className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-800 font-medium text-sm rounded-full min-h-[36px] active:scale-95 hover:bg-indigo-100 transition-all duration-150 text-left"
          >
            {phrase}
          </button>
        ))}
      </div>
    </div>
  );
}
