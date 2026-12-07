from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from enum import Enum

class SupportedLanguage(str, Enum):
    AUTO = "auto"
    KANNADA = "kannada"
    TAMIL = "tamil"
    TELUGU = "telugu"
    MALAYALAM = "malayalam"
    HINDI = "hindi"
    ODIA = "odia"

class PersonaMode(str, Enum):
    CASUAL_SLANG = "casual_slang"       # Replies with natural vernacular and subtle regional expressions
    POLITE_STANDARD = "polite_standard" # Standard, formal, respectful vernacular
    SLANG_EXPLAINER = "slang_explainer" # Explains detected slangs + concise reply

class VoiceGender(str, Enum):
    FEMALE = "female"
    MALE = "male"

class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class TextChatRequest(BaseModel):
    message: str = Field(..., description="User text message (script or romanized)")
    language: SupportedLanguage = Field(default=SupportedLanguage.AUTO, description="Target Indian language or 'auto'")
    dialect_mode: PersonaMode = Field(default=PersonaMode.CASUAL_SLANG, description="Persona / slang response mode")
    voice_gender: VoiceGender = Field(default=VoiceGender.FEMALE, description="TTS voice gender")
    history: Optional[List[ChatMessage]] = Field(default_factory=list, description="Recent conversation turns")

class DetectedSlangInfo(BaseModel):
    slang: str
    romanized: str
    region: str
    meaning: str

class ChatResponse(BaseModel):
    user_message: str
    response_text: str
    response_romanized: str
    language: str
    dialect_mode: str
    detected_slangs: List[DetectedSlangInfo] = Field(default_factory=list)
    audio_base64: Optional[str] = None
    audio_format: str = "audio/mp3"
    latency_ms: Optional[float] = None
    asr_transcript: Optional[str] = None

class SlangEntry(BaseModel):
    slang: str
    romanized: str
    region: str
    meaning: str
    example_native: str
    example_romanized: str
    example_meaning: str
    synonyms: List[str] = Field(default_factory=list)

class SlangDictionaryResponse(BaseModel):
    language: str
    code: str
    dialects: List[str]
    total_slangs: int
    slangs: List[SlangEntry]

class TranslationTextRequest(BaseModel):
    message: str = Field(..., description="Message text to translate")
    source_language: SupportedLanguage = Field(default=SupportedLanguage.AUTO, description="Source language spoken or written")
    target_language: SupportedLanguage = Field(..., description="Target language to translate into")
    voice_gender: VoiceGender = Field(default=VoiceGender.FEMALE, description="TTS voice gender for output")
    speaker_id: Optional[str] = Field(default="speaker_1", description="Identifier for which speaker spoke (speaker_1 or speaker_2)")

class TranslationResponse(BaseModel):
    source_text: str
    source_language: str
    target_text: str
    target_romanized: str
    target_language: str
    speaker_id: str = "speaker_1"
    audio_base64: Optional[str] = None
    audio_format: str = "audio/mp3"
    latency_ms: Optional[float] = None

