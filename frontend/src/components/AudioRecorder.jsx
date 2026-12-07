import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Send, Loader2, Sparkles } from 'lucide-react';
import { WavAudioRecorder } from '../utils/wavRecorder';

export default function AudioRecorder({
  onSendVoice,
  onSendText,
  isLoading,
  currentLanguage,
  isDark = true,
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  
  const wavRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const canvasRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const speechRecognitionRef = useRef(null);
  const liveTranscriptRef = useRef('');

  // Primary speech recognition language codes for explicit selections
  const langSpeechCodes = {
    kannada: 'kn-IN',
    tamil: 'ta-IN',
    telugu: 'te-IN',
    malayalam: 'ml-IN',
    hindi: 'hi-IN',
    odia: 'hi-IN',
  };

  // Quick suggestions across 6 languages
  const suggestions = {
    auto: [
      "ಭಾರತದ ಮೊದಲ ಪ್ರಧಾನಿ ಯಾರು?",
      "முருடேஸ்வரர் கோயில் எந்த ஊர்ல இருக்கு?",
      "హైదరాబాద్ లో ఫేమస్ ఫుడ్ ఏంటి?",
      "കേരളത്തിന്റെ തലസ്ഥാനം ഏതാണ്?",
      "भारत के पहले प्रधानमंत्री कौन थे?",
    ],
    kannada: [
      "ಭಾರತದ ಮೊದಲ ಪ್ರಧಾನಿ ಯಾರು?",
      "ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ ಯಾವುದು?",
      "ಹಂಪಿಯ ವಿಶೇಷತೆ ಏನು?",
      "Macha weekend en plan guru?",
    ],
    tamil: [
      "முருடேஸ்வரர் கோயில் எந்த ஊர்ல இருக்கு?",
      "இந்தியாவின் முதல் பிரதமர் யார்?",
      "தஞ்சாவூர் பெரிய கோயில் சிறப்பு என்ன?",
      "Nanba படம் epdi irukku?",
    ],
    telugu: [
      "భారతదేశ మొదటి ప్రధాని ఎవరు?",
      "హైదరాబాద్ లో ఫేమస్ ఫుడ్ ఏంటి?",
      "తిరుపతి ప్రత్యేకత ఏమిటి?",
      "Mowa weekend enti sangathulu?",
    ],
    malayalam: [
      "ഇന്ത്യയുടെ ആദ്യ പ്രധാനമന്ത്രി ആരാണ്?",
      "കേരളത്തിന്റെ തലസ്ഥാനം ഏതാണ്?",
      "മുരുഡേശ്വർ ക്ഷേത്രം എവിടെയാണ്?",
      "Aliya padam pwolicho?",
    ],
    hindi: [
      "भारत के पहले प्रधानमंत्री कौन थे?",
      "भारत की राजधानी क्या है?",
      "मुरुडेश्वर मंदिर कहाँ स्थित है?",
      "Bhai biryani ekdum bawaal hai!",
    ],
    odia: [
      "ଭାରତର ପ୍ରଥମ ପ୍ରଧାନମନ୍ତ୍ରୀ କିଏ ଥିଲେ?",
      "ଓଡ଼ିଶାର ରାଜଧାନୀ କଣ?",
      "ପୁରୀ ଜଗନ୍ନାଥ ମନ୍ଦିର ବିଶେଷତା କଣ?",
      "Sangata aaji sandhyaare kouthiki jiba?",
    ],
  };

  const currentSuggestions = suggestions[currentLanguage] || suggestions.auto;

  useEffect(() => {
    return () => {
      stopRecordingCleanup();
    };
  }, []);

  const stopRecordingCleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.abort();
      } catch (e) {}
      speechRecognitionRef.current = null;
    }
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch (e) {}
      analyserRef.current = null;
    }
  };

  const startRecording = async () => {
    try {
      stopRecordingCleanup();
      setLiveTranscript('');
      liveTranscriptRef.current = '';

      // 1. In explicit language mode -> run on-device browser SpeechRecognition for instant transcription
      if (currentLanguage !== 'auto') {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          try {
            const recognition = new SpeechRecognition();
            recognition.lang = langSpeechCodes[currentLanguage] || 'kn-IN';
            recognition.interimResults = true;
            recognition.continuous = true;

            recognition.onresult = (event) => {
              let combined = '';
              for (let i = 0; i < event.results.length; i++) {
                combined += event.results[i][0].transcript;
              }
              if (combined) {
                const cleaned = combined.trim();
                setLiveTranscript(cleaned);
                liveTranscriptRef.current = cleaned;
              }
            };

            recognition.onerror = (e) => {
              console.warn('Speech recognition notice:', e.error);
            };

            recognition.start();
            speechRecognitionRef.current = recognition;
          } catch (err) {
            console.warn('SpeechRecognition init error:', err);
          }
        }
      }

      // 2. Clean 16kHz PCM WAV Audio Recorder (Always captures studio-grade audio for neural Auto-LID)
      const wavRecorder = new WavAudioRecorder();
      await wavRecorder.start();
      wavRecorderRef.current = wavRecorder;

      setIsRecording(true);
      setRecordDuration(0);

      timerRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);

      if (wavRecorder.audioContext && wavRecorder.source) {
        setupVisualizer(wavRecorder.audioContext, wavRecorder.source);
      }

    } catch (err) {
      console.error('Microphone error:', err);
      alert('Unable to access microphone. Please check browser permissions.');
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;
    setIsRecording(false);

    try {
      let wavBlob = null;
      if (wavRecorderRef.current) {
        wavBlob = await wavRecorderRef.current.stop();
        wavRecorderRef.current = null;
      }

      stopRecordingCleanup();

      const capturedText = liveTranscriptRef.current.trim();
      
      // In explicit mode with browser transcript -> send text directly
      if (currentLanguage !== 'auto' && capturedText.length > 0) {
        onSendText(capturedText);
      } else if (wavBlob && wavBlob.size > 100) {
        // In Auto-LID mode -> send uncompressed WAV audio to server for multimodal acoustic language identification!
        onSendVoice(wavBlob);
      } else if (capturedText.length > 0) {
        onSendText(capturedText);
      }
    } catch (e) {
      console.error('Error stopping recording:', e);
      stopRecordingCleanup();
    }
  };

  const setupVisualizer = (audioCtx, sourceNode) => {
    try {
      const analyser = audioCtx.createAnalyser();
      sourceNode.connect(analyser);
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const draw = () => {
        animationFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const barWidth = (canvas.width / bufferLength) * 1.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.85;
          ctx.fillStyle = `rgb(${Math.min(255, 230 + barHeight)}, ${Math.max(80, 140 - barHeight)}, 30)`;
          ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth - 1, Math.max(3, barHeight));
          x += barWidth + 1;
        }
      };

      draw();
    } catch (e) {
      console.error('Visualizer error:', e);
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim() || isLoading) return;
    onSendText(textInput.trim());
    setTextInput('');
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`glass-panel rounded-2xl p-5 md:p-6 shadow-2xl space-y-4 ${isDark ? '' : 'border border-slate-200/60'}`}>
      {/* Central Voice Recording Orb */}
      <div className="flex flex-col items-center justify-center py-1 space-y-3">
        <div className="relative flex items-center justify-center">
          {isRecording && (
            <>
              <div className="absolute w-28 h-28 rounded-full bg-red-500/20 animate-ping" />
              <div className="absolute w-36 h-36 rounded-full bg-orange-500/10 animate-pulse" />
            </>
          )}

          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isLoading}
            className={`relative z-10 flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full shadow-2xl transition-all duration-300 transform active:scale-95 ${
              isRecording
                ? 'bg-gradient-to-tr from-red-600 to-rose-500 text-white scale-110 shadow-red-600/50'
                : isLoading
                ? isDark ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-tr from-orange-500 via-amber-500 to-rose-500 text-white hover:scale-105 shadow-orange-500/40'
            }`}
            title={isRecording ? 'Click to stop recording' : 'Click to start speaking'}
          >
            {isLoading ? (
              <Loader2 className="w-9 h-9 animate-spin text-orange-400" />
            ) : isRecording ? (
              <Square className="w-8 h-8 fill-current" />
            ) : (
              <Mic className="w-9 h-9" />
            )}
          </button>
        </div>

        {/* Live Visualizer or State Label */}
        <div className="min-h-[46px] flex flex-col items-center justify-center">
          {isRecording ? (
            <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
              <canvas ref={canvasRef} width={200} height={20} className="rounded-md" />
              <span className="text-xs font-mono font-bold text-red-400 animate-pulse">
                🎙️ Listening ({formatTimer(recordDuration)}) • Tap to Stop
              </span>
              {liveTranscript ? (
                <div className={`text-xs font-semibold px-3 py-1.5 rounded-xl border max-w-full text-center truncate shadow-lg ${isDark ? 'text-amber-200 bg-slate-900/90 border-amber-500/40' : 'text-amber-700 bg-amber-50 border-amber-300'}`}>
                  "{liveTranscript}"
                </div>
              ) : (
                <span className={`text-[11px] italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {currentLanguage === 'auto'
                    ? 'Speak in any Indian language — Auto-LID detects dynamically...'
                    : `Speak in ${currentLanguage.toUpperCase()}...`}
                </span>
              )}
            </div>
          ) : isLoading ? (
            <div className="flex items-center gap-2 text-orange-500 text-xs font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Identifying language &amp; generating voice response...</span>
            </div>
          ) : (
            <div className="text-center">
              <p className={`text-xs font-semibold flex items-center justify-center gap-1.5 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                <span>Click Mic &amp; Speak in</span>
                <span className="text-orange-500 capitalize font-bold">
                  {currentLanguage === 'auto' ? 'Any Indian Language' : currentLanguage}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-500 font-bold px-2 py-0.5 rounded-full border border-emerald-500/40">
                  {currentLanguage === 'auto' ? 'Dynamic Auto-LID' : 'Live Neural ASR'}
                </span>
              </p>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {currentLanguage === 'auto'
                  ? 'Speak Kannada, Tamil, Telugu, Malayalam, Hindi, or Odia freely'
                  : `Tuned for ${currentLanguage.toUpperCase()} native speech recognition`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-1.5">
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick prompts:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {currentSuggestions.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onSendText(prompt)}
              disabled={isLoading || isRecording}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-all text-left truncate max-w-full ${
                isDark
                  ? 'bg-slate-900/80 hover:bg-slate-800 border-slate-800/80 text-slate-300 hover:text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Text Input Form */}
      <form onSubmit={handleTextSubmit} className="relative flex items-center">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={`Ask anything in ${currentLanguage === 'auto' ? 'Kannada, Tamil, Telugu, Malayalam, Hindi, or Odia' : currentLanguage}...`}
          disabled={isLoading || isRecording}
          className={`w-full border rounded-xl px-4 py-3 text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 pr-12 transition-all ${
            isDark
              ? 'bg-slate-900/90 border-slate-800 text-slate-100'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        />
        <button
          type="submit"
          disabled={!textInput.trim() || isLoading || isRecording}
          className="absolute right-2 p-2 rounded-lg bg-orange-500 text-white disabled:opacity-40 hover:bg-orange-600 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
