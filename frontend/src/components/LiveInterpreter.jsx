import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Send,
  Volume2,
  VolumeX,
  ArrowRightLeft,
  RotateCcw,
  Sparkles,
  Languages,
  User,
  CheckCircle2,
  Loader2,
  Play,
  Pause
} from 'lucide-react';
import { WavAudioRecorder } from '../utils/wavRecorder';
import { translateVoiceAudio, translateTextMessage } from '../services/api';

const LANGUAGE_OPTIONS = [
  { id: 'kannada', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🟡' },
  { id: 'hindi', name: 'Hindi', native: 'हिंदी', flag: '🟠' },
  { id: 'tamil', name: 'Tamil', native: 'தமிழ்', flag: '🔴' },
  { id: 'telugu', name: 'Telugu', native: 'తెలుగు', flag: '🟢' },
  { id: 'malayalam', name: 'Malayalam', native: 'മലയാളം', flag: '🟣' },
  { id: 'odia', name: 'Odia', native: 'ଓଡ଼ିଆ', flag: '🔵' },
  { id: 'english', name: 'English', native: 'English', flag: '🌐' },
];

export default function LiveInterpreter() {
  const [lang1, setLang1] = useState('kannada');
  const [lang2, setLang2] = useState('hindi');
  const [autoSpeak, setAutoSpeak] = useState(true);
  
  // Recording states
  const [recordingSpeaker, setRecordingSpeaker] = useState(null); // 'speaker_1' | 'speaker_2' | null
  const [recordDuration, setRecordDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingSpeaker, setProcessingSpeaker] = useState(null);

  // Manual text inputs
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');

  // Conversation history
  const [conversation, setConversation] = useState([]);
  
  // Audio playback
  const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState(null);
  const currentAudioRef = useRef(null);

  // Recorder and animation refs
  const wavRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const canvasRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const conversationEndRef = useRef(null);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  useEffect(() => {
    return () => {
      cleanupRecording();
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
    };
  }, []);

  const cleanupRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch (e) {}
      analyserRef.current = null;
    }
    setRecordDuration(0);
  };

  const drawVisualizer = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / 32) - 2;
      let x = 0;

      for (let i = 0; i < 32; i++) {
        const value = dataArray[i * 2] || 0;
        const barHeight = Math.max(4, (value / 255) * canvas.height);

        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#3b82f6');
        gradient.addColorStop(1, '#10b981');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };

    render();
  };

  const startRecording = async (speakerId) => {
    if (isProcessing || recordingSpeaker) return;

    try {
      cleanupRecording();
      setRecordingSpeaker(speakerId);
      setRecordDuration(0);

      const recorder = new WavAudioRecorder();
      wavRecorderRef.current = recorder;
      await recorder.start();

      if (recorder.analyser) {
        analyserRef.current = recorder.analyser;
        drawVisualizer();
      }

      timerRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Failed to start recording:', err);
      cleanupRecording();
      setRecordingSpeaker(null);
      alert('Could not access microphone. Please check browser permissions.');
    }
  };

  const stopRecordingAndTranslate = async () => {
    if (!recordingSpeaker || !wavRecorderRef.current) return;

    const speaker = recordingSpeaker;
    setRecordingSpeaker(null);
    cleanupRecording();
    setIsProcessing(true);
    setProcessingSpeaker(speaker);

    try {
      const audioBlob = await wavRecorderRef.current.stop();
      
      const sourceLang = speaker === 'speaker_1' ? lang1 : lang2;
      const targetLang = speaker === 'speaker_1' ? lang2 : lang1;

      const res = await translateVoiceAudio({
        audioBlob,
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        speakerId: speaker,
      });

      handleTranslationResult(res, speaker);
    } catch (err) {
      console.error('Voice translation error:', err);
      alert(err.message || 'Voice translation failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingSpeaker(null);
    }
  };

  const handleSendText = async (speakerId) => {
    const text = speakerId === 'speaker_1' ? text1 : text2;
    if (!text.trim() || isProcessing) return;

    setIsProcessing(true);
    setProcessingSpeaker(speakerId);

    const sourceLang = speakerId === 'speaker_1' ? lang1 : lang2;
    const targetLang = speakerId === 'speaker_1' ? lang2 : lang1;

    try {
      const res = await translateTextMessage({
        message: text.trim(),
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
        speakerId,
      });

      if (speakerId === 'speaker_1') setText1('');
      else setText2('');

      handleTranslationResult(res, speakerId);
    } catch (err) {
      console.error('Text translation error:', err);
      alert(err.message || 'Translation failed.');
    } finally {
      setIsProcessing(false);
      setProcessingSpeaker(null);
    }
  };

  const handleTranslationResult = (res, speakerId) => {
    const entry = {
      id: Date.now(),
      speaker: speakerId,
      sourceText: res.source_text,
      sourceLanguage: res.source_language,
      targetText: res.target_text,
      targetRomanized: res.target_romanized,
      targetLanguage: res.target_language,
      audioBase64: res.audio_base64,
      latencyMs: res.latency_ms,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setConversation((prev) => [...prev, entry]);

    if (autoSpeak && res.audio_base64) {
      playAudio(res.audio_base64, conversation.length);
    }
  };

  const playAudio = (base64Audio, index) => {
    if (!base64Audio) return;

    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }

    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    currentAudioRef.current = audio;
    setCurrentlyPlayingIndex(index);

    audio.onended = () => {
      setCurrentlyPlayingIndex(null);
    };

    audio.onerror = () => {
      setCurrentlyPlayingIndex(null);
    };

    audio.play().catch((err) => {
      console.warn('Audio autoplay prevented or error:', err);
      setCurrentlyPlayingIndex(null);
    });
  };

  const togglePlayAudio = (base64Audio, index) => {
    if (currentlyPlayingIndex === index) {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
      setCurrentlyPlayingIndex(null);
    } else {
      playAudio(base64Audio, index);
    }
  };

  const handleSwapLanguages = () => {
    const temp = lang1;
    setLang1(lang2);
    setLang2(temp);
  };

  const getLangObj = (id) => LANGUAGE_OPTIONS.find((l) => l.id === id) || LANGUAGE_OPTIONS[0];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col h-[calc(100vh-140px)] animate-fadeIn">
      {/* Top Controls Bar */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 mb-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Left Speaker Language */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-sm">
            P1
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Person 1 Speaks:</div>
            <select
              value={lang1}
              onChange={(e) => setLang1(e.target.value)}
              className="bg-slate-800 text-white font-semibold text-sm rounded-lg px-2.5 py-1 border border-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.flag} {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Swap Button */}
        <button
          onClick={handleSwapLanguages}
          className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 shadow transition-all hover:scale-105 active:scale-95"
          title="Swap Languages"
        >
          <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
        </button>

        {/* Right Speaker Language */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm">
            P2
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Person 2 Speaks:</div>
            <select
              value={lang2}
              onChange={(e) => setLang2(e.target.value)}
              className="bg-slate-800 text-white font-semibold text-sm rounded-lg px-2.5 py-1 border border-slate-700 focus:outline-none focus:border-emerald-500 transition-colors"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.flag} {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Extra Toggles */}
        <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
          <button
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              autoSpeak
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-blue-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            Auto-Speak
          </button>

          {conversation.length > 0 && (
            <button
              onClick={() => setConversation([])}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border border-slate-700/60 transition-colors"
              title="Clear Conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Conversation Stream (Middle) */}
      <div className="flex-1 overflow-y-auto bg-slate-900/50 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-4 mb-4 shadow-inner space-y-4">
        {conversation.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600/20 to-emerald-600/20 border border-blue-500/20 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/5">
              <Languages className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-1">Live Duo Interpreter Mode</h3>
            <p className="text-sm text-slate-400 max-w-md mb-4">
              Two people can talk face-to-face in different languages. Tap the microphone under either speaker card to speak; the system translates and speaks out the translation aloud in real-time!
            </p>
            <div className="flex items-center gap-2 text-xs bg-slate-800/70 text-slate-400 px-3 py-1.5 rounded-full border border-slate-700/50">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{getLangObj(lang1).flag} {getLangObj(lang1).name} ⟷ {getLangObj(lang2).flag} {getLangObj(lang2).name}</span>
            </div>
          </div>
        ) : (
          conversation.map((turn, index) => {
            const isSpeaker1 = turn.speaker === 'speaker_1';
            const isPlaying = currentlyPlayingIndex === index;

            return (
              <div
                key={turn.id}
                className={`flex flex-col ${isSpeaker1 ? 'items-start' : 'items-end'} animate-slideIn`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-md border ${
                    isSpeaker1
                      ? 'bg-gradient-to-br from-slate-800/90 to-blue-950/30 border-blue-500/30 rounded-tl-sm'
                      : 'bg-gradient-to-br from-slate-800/90 to-emerald-950/30 border-emerald-500/30 rounded-tr-sm'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-3 text-xs mb-2 pb-2 border-b border-slate-700/50">
                    <span className="font-semibold flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${isSpeaker1 ? 'bg-blue-400' : 'bg-emerald-400'}`}></span>
                      <span className={isSpeaker1 ? 'text-blue-300' : 'text-emerald-300'}>
                        {isSpeaker1 ? 'Person 1' : 'Person 2'} ({turn.sourceLanguage})
                      </span>
                      <span className="text-slate-500">➔</span>
                      <span className={isSpeaker1 ? 'text-emerald-300' : 'text-blue-300'}>
                        ({turn.targetLanguage})
                      </span>
                    </span>

                    <span className="text-[11px] text-slate-500 font-mono flex items-center gap-2">
                      {turn.latencyMs && <span>⚡ {turn.latencyMs}ms</span>}
                      <span>{turn.timestamp}</span>
                    </span>
                  </div>

                  {/* Original Speech */}
                  <div className="text-xs text-slate-400 mb-1.5 flex items-start gap-1.5">
                    <span className="opacity-60">Spoke:</span>
                    <span className="italic text-slate-300">"{turn.sourceText}"</span>
                  </div>

                  {/* Translated Native Text */}
                  <div className="text-base sm:text-lg font-medium text-white mb-2 leading-relaxed">
                    {turn.targetText}
                  </div>

                  {/* Translated Romanized & Play Button */}
                  <div className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-slate-800/60">
                    <div className="text-xs text-slate-400 font-mono truncate">
                      {turn.targetRomanized && turn.targetRomanized !== turn.targetText && (
                        <span>🗣️ {turn.targetRomanized}</span>
                      )}
                    </div>

                    {turn.audioBase64 ? (
                      <button
                        onClick={() => togglePlayAudio(turn.audioBase64, index)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          isPlaying
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 animate-pulse'
                            : 'bg-slate-700/60 hover:bg-slate-700 border-slate-600 text-slate-200'
                        }`}
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? 'Playing...' : 'Listen'}</span>
                      </button>
                    ) : (
                      <span className="text-slate-400 text-xs">(no audio)</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={conversationEndRef} />
      </div>

      {/* Bottom Dual-Speaker Control Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ================================================================= */}
        {/* SPEAKER 1 CARD (Person 1) */}
        {/* ================================================================= */}
        <div
          className={`relative bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border transition-all shadow-xl ${
            recordingSpeaker === 'speaker_1'
              ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-950/20'
              : 'border-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-500"></span>
              <span className="text-sm font-bold text-white">Person 1</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 font-medium px-2 py-0.5 rounded-full border border-blue-500/30">
                {getLangObj(lang1).name} ({getLangObj(lang1).native})
              </span>
            </div>

            {recordingSpeaker === 'speaker_1' && (
              <span className="flex items-center gap-1 text-xs text-rose-400 font-mono animate-pulse font-bold">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                00:{recordDuration.toString().padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Canvas visualizer for Speaker 1 */}
          {recordingSpeaker === 'speaker_1' && (
            <div className="h-9 mb-2 bg-slate-950/50 rounded-lg p-1 border border-blue-500/30 overflow-hidden flex items-center justify-center">
              <canvas ref={canvasRef} width={280} height={32} className="w-full h-full" />
            </div>
          )}

          {/* Action Row */}
          <div className="flex items-center gap-2 mt-2">
            {recordingSpeaker === 'speaker_1' ? (
              <button
                onClick={stopRecordingAndTranslate}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-transform active:scale-95 animate-pulse"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Stop & Translate to {getLangObj(lang2).name}</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => startRecording('speaker_1')}
                  disabled={isProcessing || recordingSpeaker !== null}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  {isProcessing && processingSpeaker === 'speaker_1' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Mic className="w-4 h-4 text-white" />
                  )}
                  <span>
                    {isProcessing && processingSpeaker === 'speaker_1'
                      ? 'Translating...'
                      : `Speak ${getLangObj(lang1).name}`}
                  </span>
                </button>

                {/* Text Input Fallback */}
                <div className="flex-1 flex items-center gap-1 bg-slate-800/80 rounded-xl px-2.5 py-1 border border-slate-700/60 focus-within:border-blue-500">
                  <input
                    type="text"
                    placeholder={`Type in ${getLangObj(lang1).name}...`}
                    value={text1}
                    onChange={(e) => setText1(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendText('speaker_1')}
                    disabled={isProcessing || recordingSpeaker !== null}
                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    onClick={() => handleSendText('speaker_1')}
                    disabled={!text1.trim() || isProcessing}
                    className="p-1 rounded-lg text-slate-400 hover:text-blue-400 disabled:opacity-30"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* SPEAKER 2 CARD (Person 2) */}
        {/* ================================================================= */}
        <div
          className={`relative bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border transition-all shadow-xl ${
            recordingSpeaker === 'speaker_2'
              ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-950/20'
              : 'border-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500"></span>
              <span className="text-sm font-bold text-white">Person 2</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 font-medium px-2 py-0.5 rounded-full border border-emerald-500/30">
                {getLangObj(lang2).name} ({getLangObj(lang2).native})
              </span>
            </div>

            {recordingSpeaker === 'speaker_2' && (
              <span className="flex items-center gap-1 text-xs text-rose-400 font-mono animate-pulse font-bold">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                00:{recordDuration.toString().padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Canvas visualizer for Speaker 2 */}
          {recordingSpeaker === 'speaker_2' && (
            <div className="h-9 mb-2 bg-slate-950/50 rounded-lg p-1 border border-emerald-500/30 overflow-hidden flex items-center justify-center">
              <canvas ref={canvasRef} width={280} height={32} className="w-full h-full" />
            </div>
          )}

          {/* Action Row */}
          <div className="flex items-center gap-2 mt-2">
            {recordingSpeaker === 'speaker_2' ? (
              <button
                onClick={stopRecordingAndTranslate}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-transform active:scale-95 animate-pulse"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Stop & Translate to {getLangObj(lang1).name}</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => startRecording('speaker_2')}
                  disabled={isProcessing || recordingSpeaker !== null}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  {isProcessing && processingSpeaker === 'speaker_2' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <Mic className="w-4 h-4 text-white" />
                  )}
                  <span>
                    {isProcessing && processingSpeaker === 'speaker_2'
                      ? 'Translating...'
                      : `Speak ${getLangObj(lang2).name}`}
                  </span>
                </button>

                {/* Text Input Fallback */}
                <div className="flex-1 flex items-center gap-1 bg-slate-800/80 rounded-xl px-2.5 py-1 border border-slate-700/60 focus-within:border-emerald-500">
                  <input
                    type="text"
                    placeholder={`Type in ${getLangObj(lang2).name}...`}
                    value={text2}
                    onChange={(e) => setText2(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendText('speaker_2')}
                    disabled={isProcessing || recordingSpeaker !== null}
                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    onClick={() => handleSendText('speaker_2')}
                    disabled={!text2.trim() || isProcessing}
                    className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 disabled:opacity-30"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
