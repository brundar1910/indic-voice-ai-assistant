import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';
import ChatHistory from './components/ChatHistory';
import AudioRecorder from './components/AudioRecorder';
import LiveInterpreter from './components/LiveInterpreter';
import { sendTextMessage, sendVoiceAudio } from './services/api';
import { MessageSquare, RotateCcw, AlertCircle, Bot, Languages } from 'lucide-react';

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

export default function App() {
  const [appMode, setAppMode] = useState('assistant'); // 'assistant' | 'interpreter'
  const [messages, setMessages] = useState([]);
  const [language, setLanguage] = useState('auto');
  const [voiceGender, setVoiceGender] = useState('female');
  const [isLoading, setIsLoading] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('indicvoice-theme');
    return saved ? saved === 'dark' : true; // default dark
  });

  // Apply theme class to <body>
  useEffect(() => {
    if (isDark) {
      document.body.classList.remove('light');
    } else {
      document.body.classList.add('light');
    }
    localStorage.setItem('indicvoice-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const audioRef = useRef(new Audio());
  const currentAudioUrlRef = useRef(null);

  const showError = (msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  const handleSendText = async (text) => {
    if (!text || isLoading) return;

    const userMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content || m.response_text || '',
      }));

      const res = await sendTextMessage({
        message: text,
        language,
        dialect_mode: 'casual_slang',
        voice_gender: voiceGender,
        history: historyPayload,
      });

      const assistantMessage = {
        role: 'assistant',
        content: res.response_text,
        response_text: res.response_text,
        response_romanized: res.response_romanized,
        language: res.language,
        audio_base64: res.audio_base64,
        latency_ms: res.latency_ms,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (autoPlayAudio && res.audio_base64) {
        playResponseAudio(res.audio_base64);
      }
    } catch (err) {
      console.error('Error in text chat:', err);
      showError(err.message || 'Failed to get response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendVoice = async (audioBlob) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      const res = await sendVoiceAudio({
        audioBlob,
        language,
        dialect_mode: 'casual_slang',
        voice_gender: voiceGender,
      });

      const userMessage = {
        role: 'user',
        content: res.asr_transcript || res.user_message || 'Voice Message',
        isVoice: true,
      };

      const assistantMessage = {
        role: 'assistant',
        content: res.response_text,
        response_text: res.response_text,
        response_romanized: res.response_romanized,
        language: res.language,
        audio_base64: res.audio_base64,
        latency_ms: res.latency_ms,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);

      if (autoPlayAudio && res.audio_base64) {
        playResponseAudio(res.audio_base64);
      }
    } catch (err) {
      console.error('Error in voice chat:', err);
      showError(err.message || 'Failed to process voice');
    } finally {
      setIsLoading(false);
    }
  };

  const playResponseAudio = (base64Data) => {
    if (!base64Data) return;
    try {
      if (currentAudioUrlRef.current) {
        URL.revokeObjectURL(currentAudioUrlRef.current);
        currentAudioUrlRef.current = null;
      }

      const blob = base64ToBlob(base64Data, 'audio/mp3');
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      currentAudioUrlRef.current = url;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = url;
        audioRef.current.load();
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.log('Autoplay policy note (audio ready via speaker button):', err);
          });
        }
      }
    } catch (err) {
      console.error('Audio playback error:', err);
    }
  };

  const handleClearChat = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setMessages([]);
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} selection:bg-orange-500 selection:text-white`}>
      {/* Top Navbar */}
      <Header currentLanguage={language} isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} />

      {/* Mode Switcher Nav */}
      <div className="flex items-center justify-center pt-4 px-4">
        <div className={`p-1.5 rounded-2xl border flex items-center gap-1.5 shadow-xl backdrop-blur-md ${isDark ? 'bg-slate-900/90 border-slate-800/90' : 'bg-white/90 border-slate-200'}`}>
          <button
            onClick={() => setAppMode('assistant')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              appMode === 'assistant'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20'
                : isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Voice Assistant</span>
          </button>

          <button
            onClick={() => setAppMode('interpreter')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              appMode === 'interpreter'
                ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-md shadow-blue-500/20'
                : isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Languages className="w-4 h-4 text-emerald-400" />
            <span>Live Voice Interpreter</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
              Duo
            </span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 flex flex-col space-y-4">
        {appMode === 'assistant' ? (
          <>
            {/* Top: Language & Voice Controls */}
            <LanguageSelector
              language={language}
              onLanguageChange={setLanguage}
              voiceGender={voiceGender}
              onVoiceGenderChange={setVoiceGender}
              isDark={isDark}
            />

            {/* Center: Full-Width Message Stream */}
            <div className="flex-1 min-h-[350px]">
              <div className="flex items-center justify-between mb-2 px-1">
                <h2 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <MessageSquare className="w-3.5 h-3.5 text-orange-400" />
                  <span>Conversation Stream</span>
                </h2>
                {messages.length > 0 && (
                  <button
                    onClick={handleClearChat}
                    className={`text-xs flex items-center gap-1 hover:underline transition-all ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-700'}`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear Chat</span>
                  </button>
                )}
              </div>

              <ChatHistory
                messages={messages}
                isLoading={isLoading}
                onSelectPrompt={(p) => handleSendText(p)}
                isDark={isDark}
              />
            </div>

            {/* Bottom Floating Voice Dock */}
            <AudioRecorder
              onSendVoice={handleSendVoice}
              onSendText={handleSendText}
              isLoading={isLoading}
              currentLanguage={language}
              isDark={isDark}
            />
          </>
        ) : (
          /* Live Voice Interpreter / Duo Mode */
          <LiveInterpreter isDark={isDark} />
        )}
      </main>

      {/* Error Toast */}
      {errorMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-950/90 border border-red-500/50 p-4 rounded-xl shadow-2xl flex items-center gap-3 text-red-200 text-sm max-w-md animate-bounce backdrop-blur-md">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
