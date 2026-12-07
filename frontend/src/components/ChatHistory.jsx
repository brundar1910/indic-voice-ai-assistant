import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Volume2, VolumeX, Globe, Clock, Sparkles } from 'lucide-react';

function base64ToBlob(base64, mimeType = 'audio/mp3') {
  try {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  } catch (e) {
    console.error('Base64 decode error:', e);
    return null;
  }
}

export default function ChatHistory({ messages, isLoading, onSelectPrompt, isDark = true }) {
  const [playingIndex, setPlayingIndex] = useState(null);
  const audioPlayerRef = useRef(new Audio());
  const currentAudioUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      if (currentAudioUrlRef.current) {
        URL.revokeObjectURL(currentAudioUrlRef.current);
      }
    };
  }, []);

  const playAudio = (b64Audio, index) => {
    if (!b64Audio) return;

    if (playingIndex === index) {
      audioPlayerRef.current.pause();
      setPlayingIndex(null);
      return;
    }

    try {
      if (currentAudioUrlRef.current) {
        URL.revokeObjectURL(currentAudioUrlRef.current);
        currentAudioUrlRef.current = null;
      }

      const blob = base64ToBlob(b64Audio, 'audio/mp3');
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      currentAudioUrlRef.current = url;

      audioPlayerRef.current.pause();
      audioPlayerRef.current.src = url;
      audioPlayerRef.current.load();
      audioPlayerRef.current.play().catch((err) => console.log('Audio play error:', err));
      setPlayingIndex(index);

      audioPlayerRef.current.onended = () => setPlayingIndex(null);
      audioPlayerRef.current.onerror = () => setPlayingIndex(null);
    } catch (e) {
      console.error('Audio playback error:', e);
      setPlayingIndex(null);
    }
  };

  const getLanguageTag = (lang) => {
    const map = {
      kannada: { name: 'Kannada (ಕನ್ನಡ)', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
      tamil: { name: 'Tamil (தமிழ்)', color: 'text-rose-400 border-rose-500/30 bg-rose-500/10' },
      telugu: { name: 'Telugu (తెలుగు)', color: 'text-purple-400 border-purple-500/30 bg-purple-500/10' },
      malayalam: { name: 'Malayalam (മലയാളം)', color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' },
      hindi: { name: 'Hindi (हिंदी)', color: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' },
      odia: { name: 'Odia (ଓଡ଼ିଆ)', color: 'text-pink-400 border-pink-500/30 bg-pink-500/10' },
    };
    return map[lang?.toLowerCase()] || { name: lang || 'Indic AI', color: 'text-slate-400 border-slate-700 bg-slate-800' };
  };

  if (messages.length === 0) {
    const cards = [
      { lang: 'ಕನ್ನಡ (Kannada)', prompt: 'ಭಾರತದ ಮೊದಲ ಪ್ರಧಾನಿ ಯಾರು?', color: 'border-amber-500/30 bg-amber-500/5 text-amber-500' },
      { lang: 'தமிழ் (Tamil)', prompt: 'முருடேஸ்வரர் கோயில் எந்த ஊர்ல இருக்கு?', color: 'border-rose-500/30 bg-rose-500/5 text-rose-500' },
      { lang: 'తెలుగు (Telugu)', prompt: 'భారతదేశ మొదటి ప్రధాని ఎవరు?', color: 'border-purple-500/30 bg-purple-500/5 text-purple-500' },
      { lang: 'മലയാളം (Malayalam)', prompt: 'ഇന്ത്യയുടെ ആദ്യ പ്രധാനമന്ത്രി ആരാണ്?', color: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-500' },
      { lang: 'हिंदी (Hindi)', prompt: 'भारत के पहले प्रधानमंत्री कौन थे?', color: 'border-yellow-500/30 bg-yellow-500/5 text-yellow-600' },
      { lang: 'ଓଡ଼ିଆ (Odia)', prompt: 'ଭାରତର ପ୍ରଥମ ପ୍ରଧାନମନ୍ତ୍ରୀ କିଏ ଥିଲେ?', color: 'border-pink-500/30 bg-pink-500/5 text-pink-500' },
    ];

    return (
      <div className="flex flex-col items-center justify-center min-h-[320px] text-center p-6 space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-orange-500 via-amber-500 to-rose-500 flex items-center justify-center text-white shadow-xl shadow-orange-500/20">
          <Bot className="w-8 h-8" />
        </div>
        <div className="max-w-xl space-y-1.5">
          <h3 className={`text-2xl font-extrabold tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            How can I help you today?
          </h3>
          <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Speak or type in any Indian language. The assistant automatically recognizes your language and responds with voice audio in the same language.
          </p>
        </div>

        {/* 6 Language Sample Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 w-full max-w-2xl text-left">
          {cards.map((c, i) => (
            <button
              key={i}
              onClick={() => onSelectPrompt && onSelectPrompt(c.prompt)}
              className={`p-3 rounded-2xl border ${c.color} hover:scale-[1.02] transition-all text-left group shadow-sm hover:shadow-md`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs">{c.lang}</span>
                <span className="text-[10px] opacity-60 group-hover:opacity-100">Ask →</span>
              </div>
              <p className={`text-xs font-medium truncate ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>"{c.prompt}"</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 overflow-y-auto max-h-[58vh] pr-1 scroll-smooth">
      {messages.map((msg, idx) => {
        const langTag = getLanguageTag(msg.language);
        return (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {/* Assistant Avatar */}
            {msg.role === 'assistant' && (
              <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}

            {/* Message Card */}
            <div
              className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 space-y-2.5 shadow-lg transition-all ${
                msg.role === 'user'
                  ? 'bg-gradient-to-tr from-orange-600 to-amber-600 text-white rounded-br-none'
                  : `glass-card border rounded-bl-none ${isDark ? 'border-slate-800/80 text-slate-100' : 'border-slate-200/80 text-slate-800'}`
              }`}
            >
              {/* User message */}
              {msg.role === 'user' ? (
                <div>
                  <p className="text-sm md:text-base font-medium leading-relaxed">{msg.content}</p>
                  {msg.isVoice && (
                    <span className="inline-flex items-center gap-1 text-[10px] opacity-80 mt-1.5 bg-black/20 px-2 py-0.5 rounded-full">
                      🎙️ Voice Query
                    </span>
                  )}
                </div>
              ) : (
                /* Assistant message */
                <div className="space-y-2.5">
                  {/* Language Header */}
                  <div className={`flex items-center justify-between gap-2 pb-1.5 border-b ${isDark ? 'border-slate-800/60' : 'border-slate-200/60'}`}>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-md border ${langTag.color}`}>
                      <Globe className="w-3 h-3" />
                      <span>{langTag.name}</span>
                    </span>
                    {msg.latency_ms && (
                      <span className={`text-[10px] flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <Clock className="w-3 h-3 text-emerald-400" />
                        <span>{msg.latency_ms}ms</span>
                      </span>
                    )}
                  </div>

                  {/* Native Script */}
                  <div className={`text-base md:text-lg font-semibold leading-relaxed ${isDark ? 'text-slate-50' : 'text-slate-800'}`}>
                    {msg.response_text || msg.content}
                  </div>

                  {/* Romanized */}
                  {msg.response_romanized && (
                    <div className={`text-xs font-mono italic p-2.5 rounded-xl border ${isDark ? 'text-slate-400 bg-slate-900/70 border-slate-800/50' : 'text-slate-500 bg-slate-100/80 border-slate-200/50'}`}>
                      <span className={`mr-1.5 not-italic font-sans font-semibold ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>🗣️ Pronunciation:</span>
                      {msg.response_romanized}
                    </div>
                  )}

                  {/* Audio Playback */}
                  {msg.audio_base64 && (
                    <div className="pt-1 flex items-center justify-between">
                      <button
                        onClick={() => playAudio(msg.audio_base64, idx)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          playingIndex === idx
                            ? 'bg-orange-500 text-white animate-pulse shadow-md shadow-orange-500/30'
                            : isDark
                              ? 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/60'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {playingIndex === idx ? (
                          <><VolumeX className="w-3.5 h-3.5" /><span>Stop Voice</span></>
                        ) : (
                          <><Volume2 className="w-3.5 h-3.5 text-orange-400" /><span>Listen Audio</span></>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Avatar */}
            {msg.role === 'user' && (
              <div className={`flex-shrink-0 w-8 h-8 rounded-xl border flex items-center justify-center mt-1 ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-200 border-slate-300 text-slate-600'}`}>
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        );
      })}

      {isLoading && (
        <div className="flex gap-3 justify-start items-center">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md">
            <Bot className="w-4 h-4" />
          </div>
          <div className={`glass-card rounded-2xl px-4 py-3 border flex items-center gap-2 ${isDark ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
            <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Generating answer &amp; synthesizing neural voice...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
