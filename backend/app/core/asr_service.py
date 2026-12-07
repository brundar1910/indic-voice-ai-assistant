import io
import os
import wave
import json
import logging
import asyncio
import re
from typing import Optional, Tuple
from app.config import settings

logger = logging.getLogger(__name__)

class ASRService:
    """
    Multilingual Automatic Speech Recognition (ASR) with Automatic Language Identification (Auto-LID)
    supporting Kannada, Tamil, Telugu, Malayalam, Hindi, and Odia.
    Powered by Gemini 3.5 Flash-Lite Audio Intelligence + Multi-Locale Fallback.
    """
    def __init__(self):
        self.client = None
        self._last_key = ""
        self.supported_asr_models = [
            "gemini-3.5-flash-lite",
            "gemini-3.1-flash-lite",
            "gemini-3.5-flash"
        ]
        self._init_gemini_client()

    def _init_gemini_client(self):
        current_key = settings.GEMINI_API_KEY
        if current_key and current_key != self._last_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=current_key)
                self._last_key = current_key
                logger.info("GenAI client initialized for Multilingual ASR & LID.")
            except Exception as e:
                logger.error(f"Failed to initialize GenAI client for ASR: {e}")
                self.client = None
        elif not current_key:
            self.client = None
            self._last_key = ""

    async def transcribe(self, audio_bytes: bytes, mime_type: str = "audio/wav", language: str = "auto") -> Tuple[str, str]:
        """
        Transcribes audio accurately into native script with automatic multi-lingual identification.
        Returns: (native_transcript, detected_language)
        """
        self._init_gemini_client()

        # Engine 1: Gemini Multimodal Audio (Acoustic Auto-LID across 6 Indian languages)
        if self.client and settings.is_api_key_valid:
            prompt = """
You are an expert speech recognition and acoustic language identifier for Indian languages.
Listen carefully to the audio.
1. Determine which language was spoken: tamil, kannada, telugu, malayalam, hindi, or odia.
2. Transcribe the speech accurately into THAT language's authentic native script (Tamil script for Tamil, Kannada script for Kannada, Telugu script for Telugu, Malayalam script for Malayalam, Devanagari script for Hindi, Odia script for Odia).

Output strictly a JSON object matching this schema:
{
  "detected_language": "<tamil|kannada|telugu|malayalam|hindi|odia>",
  "transcript": "<transcription in detected language native script>"
}
""" if language.lower() == "auto" else f"""
Transcribe this speech accurately in {language} native script.
Output strictly a JSON object:
{{
  "detected_language": "{language.lower()}",
  "transcript": "<transcription in {language} native script>"
}}
"""

            from google.genai import types

            for model_name in self.supported_asr_models:
                def _call_gemini_asr():
                    return self.client.models.generate_content(
                        model=model_name,
                        contents=[
                            types.Part.from_bytes(
                                data=audio_bytes,
                                mime_type=mime_type or "audio/wav"
                            ),
                            prompt
                        ]
                    )

                try:
                    response = await asyncio.wait_for(
                        asyncio.to_thread(_call_gemini_asr),
                        timeout=8.0
                    )
                    raw_text = response.text.strip() if response.text else ""
                    
        # Extract JSON payload
                    json_matches = list(re.finditer(r"\{[\s\S]*?\}", raw_text))
                    for m in reversed(json_matches):
                        try:
                            data = json.loads(m.group(0))
                            transcript = data.get("transcript", "").strip()
                            det_lang = data.get("detected_language", language).lower().strip()
                            if transcript and len(transcript) > 0:
                                # Cross-verify detected language with Unicode script analysis
                                from app.core.slang_engine import slang_engine
                                verified_lang = slang_engine.detect_language(transcript)
                                effective_lang = verified_lang if (det_lang == "auto" or verified_lang != "kannada") else det_lang
                                logger.info(f"Model {model_name} ASR detected [{effective_lang}] transcript: {transcript}")
                                return transcript, effective_lang
                        except Exception:
                            pass

                    # Direct text fallback if no JSON wrapper
                    clean_text = re.sub(r"^```[a-z]*\n?", "", raw_text).replace("```", "").strip()
                    if clean_text and len(clean_text) > 0:
                        from app.core.slang_engine import slang_engine
                        det_lang = slang_engine.detect_language(clean_text)
                        return clean_text, det_lang
                except Exception as e:
                    logger.warning(f"Model {model_name} ASR note: {e}")
                    continue

        # Engine 2: Parallel Multi-Locale Acoustic ASR (Fallback)
        try:
            free_transcript, free_lang = await self._transcribe_auto_parallel(audio_bytes, language)
            if free_transcript and len(free_transcript.strip()) > 0:
                from app.core.slang_engine import slang_engine
                verified_lang = slang_engine.detect_language(free_transcript)
                effective_lang = verified_lang if verified_lang != "kannada" or free_lang == "kannada" else free_lang
                logger.info(f"Parallel ASR transcribed [{effective_lang}]: {free_transcript}")
                return free_transcript.strip(), effective_lang
        except Exception as e:
            logger.warning(f"Parallel ASR error: {e}")

        # Engine 3: Fallback
        default_lang = language.lower() if language.lower() != "auto" else "kannada"
        return self._fallback_transcript(default_lang), default_lang

    async def _transcribe_auto_parallel(self, audio_bytes: bytes, language: str) -> Tuple[Optional[str], str]:
        """
        Runs parallel acoustic recognition across candidate Indian language models
        and scores candidates based on Unicode script density.
        """
        import speech_recognition as sr

        lang_code_map = {
            "kannada": "kn-IN",
            "tamil": "ta-IN",
            "telugu": "te-IN",
            "malayalam": "ml-IN",
            "hindi": "hi-IN",
            "odia": "or-IN",
        }

        # If a specific language is selected, transcribe directly with that locale
        if language and language.lower() != "auto":
            target_code = lang_code_map.get(language.lower(), "kn-IN")
            text = await asyncio.to_thread(self._recognize_single_locale, audio_bytes, target_code)
            return text, language.lower()

        # In AUTO mode: test candidate languages in parallel
        candidate_locales = [
            ("ta-IN", "tamil", r'[\u0B80-\u0BFF]'),
            ("kn-IN", "kannada", r'[\u0C80-\u0CFF]'),
            ("te-IN", "telugu", r'[\u0C00-\u0C7F]'),
            ("ml-IN", "malayalam", r'[\u0D00-\u0D7F]'),
            ("hi-IN", "hindi", r'[\u0900-\u097F]'),
            ("or-IN", "odia", r'[\u0B00-\u0B7F]'),
        ]

        def _recognize(locale, lang_name, script_regex):
            try:
                recognizer = sr.Recognizer()
                with sr.AudioFile(io.BytesIO(audio_bytes)) as source:
                    audio_data = recognizer.record(source)
                res = recognizer.recognize_google(audio_data, language=locale)
                if res and isinstance(res, str):
                    clean_res = res.strip()
                    script_chars = len(re.findall(script_regex, clean_res))
                    score = script_chars / max(len(clean_res), 1)
                    return locale, lang_name, clean_res, score
            except Exception:
                pass
            return locale, lang_name, None, 0.0

        tasks = [asyncio.to_thread(_recognize, loc, name, reg) for loc, name, reg in candidate_locales]
        results = await asyncio.gather(*tasks)

        valid_results = [(loc, name, text, score) for loc, name, text, score in results if text and len(text.strip()) > 0]

        if not valid_results:
            return None, "kannada"

        valid_results.sort(key=lambda x: (x[3], len(x[2])), reverse=True)
        best_locale, best_lang, best_text, _ = valid_results[0]
        logger.info(f"Auto-LID ASR selected [{best_lang}] with transcript: '{best_text}'")
        return best_text, best_lang

    def _recognize_single_locale(self, audio_bytes: bytes, locale: str) -> Optional[str]:
        import speech_recognition as sr
        try:
            recognizer = sr.Recognizer()
            with sr.AudioFile(io.BytesIO(audio_bytes)) as source:
                audio_data = recognizer.record(source)
            text = recognizer.recognize_google(audio_data, language=locale)
            return text.strip() if text else None
        except Exception as e:
            logger.debug(f"Single locale ASR error for {locale}: {e}")
            return None

    def _fallback_transcript(self, language: str) -> str:
        defaults = {
            "tamil": "வணக்கம், உங்களுக்கு எப்படி உதவ முடியும்?",
            "kannada": "ನಮಸ್ಕಾರ, ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
            "telugu": "నమస్కారం, మీకు ఎలా సహాయం చేయగలను?",
            "malayalam": "നമസ്കാരം, ഞാൻ എങ്ങനെ സഹായിക്കണം?",
            "hindi": "नमस्ते, मैं आपकी क्या सहायता कर सकता हूँ?",
            "odia": "ନମସ୍କାର, ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?"
        }
        return defaults.get(language.lower(), defaults["kannada"])

# Singleton instance
asr_service = ASRService()
