import React from 'react';
import { Volume2, Globe } from 'lucide-react';

export default function LanguageSelector({
  language,
  onLanguageChange,
  voiceGender,
  onVoiceGenderChange,
  isDark = true,
}) {
  const languages = [
    {
      id: 'auto',
      name: 'Auto-Detect',
      native: '✨ Auto (LID)',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'kannada',
      name: 'Kannada',
      native: 'ಕನ್ನಡ',
      color: 'from-amber-500 to-orange-600',
    },
    {
      id: 'tamil',
      name: 'Tamil',
      native: 'தமிழ்',
      color: 'from-rose-500 to-red-600',
    },
    {
      id: 'telugu',
      name: 'Telugu',
      native: 'తెలుగు',
      color: 'from-purple-500 to-indigo-600',
    },
    {
      id: 'malayalam',
      name: 'Malayalam',
      native: 'മലയാളം',
      color: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'hindi',
      name: 'Hindi',
      native: 'हिंदी',
      color: 'from-yellow-500 to-amber-600',
    },
    {
      id: 'odia',
      name: 'Odia',
      native: 'ଓଡ଼ିଆ',
      color: 'from-pink-500 to-rose-600',
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
      {/* Horizontal Language Pill Carousel */}
      <div className={`w-full sm:w-auto flex-1 glass-panel p-1.5 md:p-2 rounded-2xl shadow-lg overflow-x-auto no-scrollbar`}>
        <div className="flex items-center gap-1.5 min-w-max">
          {languages.map((lang) => {
            const isSelected = language === lang.id;
            return (
              <button
                key={lang.id}
                onClick={() => onLanguageChange(lang.id)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                  isSelected
                    ? `bg-gradient-to-r ${lang.color} text-white shadow-md font-bold scale-[1.02]`
                    : isDark
                      ? 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800/80'
                      : 'bg-white/70 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <span className="text-sm font-sans">{lang.native}</span>
                <span className="opacity-90">{lang.name}</span>
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice Gender Toggle */}
      <div className={`flex items-center gap-1.5 p-1.5 rounded-2xl border shadow-md ${isDark ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white border-slate-200'}`}>
        <Volume2 className={`w-4 h-4 ml-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
        <span className={`text-[11px] font-semibold pr-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Voice:</span>
        {['female', 'male'].map((gender) => {
          const isSelected = voiceGender === gender;
          return (
            <button
              key={gender}
              onClick={() => onVoiceGenderChange(gender)}
              className={`px-3 py-1 rounded-xl text-xs capitalize transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {gender}
            </button>
          );
        })}
      </div>
    </div>
  );
}
