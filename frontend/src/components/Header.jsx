import React from 'react';
import { Bot, Globe, Cpu, Sun, Moon } from 'lucide-react';

export default function Header({ currentLanguage, isDark, onToggleTheme }) {
  const languageNames = {
    auto:      { name: 'Auto-Detect', script: '✨ Auto-LID',  color: 'from-emerald-400 to-teal-500' },
    kannada:   { name: 'Kannada',     script: 'ಕನ್ನಡ',       color: 'from-amber-500 to-orange-600' },
    tamil:     { name: 'Tamil',       script: 'தமிழ்',       color: 'from-rose-500 to-red-600' },
    telugu:    { name: 'Telugu',      script: 'తెలుగు',      color: 'from-purple-500 to-indigo-600' },
    malayalam: { name: 'Malayalam',   script: 'മലയാളം',      color: 'from-cyan-500 to-blue-600' },
    hindi:     { name: 'Hindi',       script: 'हिंदी',       color: 'from-yellow-500 to-amber-600' },
    odia:      { name: 'Odia',        script: 'ଓଡ଼ିଆ',       color: 'from-pink-500 to-rose-600' },
  };

  const current = languageNames[currentLanguage] || languageNames.auto;

  return (
    <header className={`sticky top-0 z-30 w-full glass-panel border-b px-4 lg:px-8 py-3 shadow-lg transition-colors duration-300 ${isDark ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">

        {/* Left: Logo & Branding */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo Icon */}
          <div className="relative flex-shrink-0 flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-tr from-orange-500 via-amber-500 to-rose-500 p-0.5 shadow-md shadow-orange-500/20">
            <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-white'}`}>
              <Bot className="w-5 h-5 md:w-6 md:h-6 text-orange-400" />
            </div>
            {/* Live dot */}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>

          {/* Title */}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className={`text-base md:text-lg font-extrabold tracking-tight bg-gradient-to-r bg-clip-text text-transparent ${isDark ? 'from-white via-slate-100 to-slate-400' : 'from-slate-900 via-slate-700 to-slate-500'}`}>
                IndicVoice AI
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-500/10 text-orange-500 border border-orange-500/20">
                6 Indian Languages
              </span>
            </div>
            <p className={`text-[11px] font-medium hidden sm:block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              100% Standalone Offline-Ready Vernacular AI Assistant
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">

          {/* Active Language Indicator */}
          <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
            <Globe className={`w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <span className={`font-bold text-transparent bg-clip-text bg-gradient-to-r ${current.color}`}>
              {current.script} ({current.name})
            </span>
          </div>

          {/* Zero-API Status Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5" />
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="hidden sm:inline">Zero-API Active</span>
          </div>

          {/* 🌙/☀️ Dark / Light Mode Toggle */}
          <button
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`relative flex items-center justify-center w-9 h-9 rounded-xl border transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm ${
              isDark
                ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
