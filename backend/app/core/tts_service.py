import asyncio
import logging
import base64
from typing import Optional, Dict
import edge_tts
from app.schemas.chat import VoiceGender

logger = logging.getLogger(__name__)

class TTSService:
    """
    Asynchronous Text-to-Speech service using Microsoft Edge Neural Voices
    across 6 Indian languages: Kannada, Tamil, Telugu, Malayalam, Hindi, and Odia.
    """
    def __init__(self):
        # Optimized Microsoft Neural Voice mapping
        self.voices: Dict[str, Dict[VoiceGender, str]] = {
            "kannada": {
                VoiceGender.FEMALE: "kn-IN-SapnaNeural",
                VoiceGender.MALE: "kn-IN-GaganNeural",
            },
            "tamil": {
                VoiceGender.FEMALE: "ta-IN-PallaviNeural",
                VoiceGender.MALE: "ta-IN-ValluvarNeural",
            },
            "telugu": {
                VoiceGender.FEMALE: "te-IN-ShrutiNeural",
                VoiceGender.MALE: "te-IN-MohanNeural",
            },
            "malayalam": {
                VoiceGender.FEMALE: "ml-IN-SobhanaNeural",
                VoiceGender.MALE: "ml-IN-MidhunNeural",
            },
            "hindi": {
                VoiceGender.FEMALE: "hi-IN-SwaraNeural",
                VoiceGender.MALE: "hi-IN-MadhurNeural",
            },
            "odia": {
                VoiceGender.FEMALE: "hi-IN-SwaraNeural",
                VoiceGender.MALE: "hi-IN-MadhurNeural",
            }
        }

    def _get_voice_name(self, language: str, gender: VoiceGender) -> str:
        lang_key = language.lower()
        if lang_key not in self.voices:
            lang_key = "kannada"
        return self.voices[lang_key].get(gender, self.voices[lang_key][VoiceGender.FEMALE])

    async def _stream_audio(self, communicate: edge_tts.Communicate) -> bytes:
        audio_buffer = bytearray()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_buffer.extend(chunk["data"])
        return bytes(audio_buffer)

    async def synthesize(
        self,
        text: str,
        language: str = "kannada",
        gender: VoiceGender = VoiceGender.FEMALE,
        rate: str = "+0%",
        pitch: str = "+0Hz"
    ) -> Optional[bytes]:
        """
        Synthesizes text to MP3 audio bytes using Edge TTS with 10.0s timeout.
        """
        if not text or not text.strip():
            return None

        # If language is auto, detect from script
        if language.lower() == "auto":
            from app.core.slang_engine import slang_engine
            language = slang_engine.detect_language(text)

        voice_name = self._get_voice_name(language, gender)
        
        try:
            communicate = edge_tts.Communicate(
                text=text.strip(),
                voice=voice_name,
                rate=rate,
                pitch=pitch
            )
            
            audio_bytes = await asyncio.wait_for(
                self._stream_audio(communicate),
                timeout=10.0
            )
            return audio_bytes if audio_bytes else None
            
        except asyncio.TimeoutError:
            logger.warning(f"TTS synthesis timed out after 10s for voice {voice_name}")
            return None
        except Exception as e:
            logger.warning(f"TTS synthesis note for voice {voice_name}: {e}")
            return None

    async def synthesize_base64(
        self,
        text: str,
        language: str = "kannada",
        gender: VoiceGender = VoiceGender.FEMALE
    ) -> str:
        """
        Returns base64 encoded string of synthesized MP3 audio.
        """
        audio_bytes = await self.synthesize(text, language, gender)
        if audio_bytes:
            return base64.b64encode(audio_bytes).decode("utf-8")
        return ""

# Singleton instance
tts_service = TTSService()
