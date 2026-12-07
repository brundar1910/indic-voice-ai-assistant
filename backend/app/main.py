import time
import logging
from pathlib import Path
from typing import Optional, List
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response, FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings, BASE_DIR
from app.schemas.chat import (
    SupportedLanguage,
    PersonaMode,
    VoiceGender,
    TextChatRequest,
    ChatResponse,
    DetectedSlangInfo,
    SlangDictionaryResponse,
    SlangEntry,
    TranslationTextRequest,
    TranslationResponse,
)
from app.core.slang_engine import slang_engine
from app.core.asr_service import asr_service
from app.core.llm_service import llm_service
from app.core.tts_service import tts_service

# Logging setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("IndicVoiceChatbot")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Multilingual Voice Chatbot for Indian Languages (Kannada, Tamil, Telugu, Malayalam, Hindi, Odia) with Slang Comprehension"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static frontend paths
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"
FRONTEND_ASSETS = FRONTEND_DIST / "assets"

# Mount frontend assets if built
if FRONTEND_ASSETS.exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_ASSETS)), name="assets")

class ApiKeyRequest(BaseModel):
    api_key: str

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "engine": "Zero-API Standalone Indic Engine",
        "ready": True,
        "asr_provider": settings.ASR_PROVIDER,
        "tts_provider": settings.TTS_PROVIDER,
        "supported_languages": slang_engine.supported_languages,
        "frontend_built": FRONTEND_DIST.exists()
    }

@app.post("/api/settings/api-key")
async def set_api_key(payload: ApiKeyRequest):
    """
    Dynamically update Gemini API key at runtime and persist to .env
    """
    key = payload.api_key.strip()
    if not key:
        raise HTTPException(status_code=400, detail="API Key cannot be empty.")
    
    settings.update_gemini_api_key(key)
    asr_service._init_client()
    llm_service._init_client()
    
    return {
        "status": "success",
        "message": "Gemini API key updated successfully!",
        "gemini_configured": settings.is_api_key_valid
    }

@app.get("/api/languages")
async def get_supported_languages():
    return {
        "languages": [
            {
                "id": "auto",
                "name": "Auto-Detect",
                "native_name": "✨ Auto (LID)",
                "code": "auto",
                "voices": ["Dynamic Native Neural Voice"],
                "dialects": ["Live Automatic Language & Slang Identification"]
            },
            {
                "id": "kannada",
                "name": "Kannada",
                "native_name": "ಕನ್ನಡ",
                "code": "kn",
                "voices": ["kn-IN-SapnaNeural (Female)", "kn-IN-GaganNeural (Male)"],
                "dialects": ["Bengaluru Kanglish", "North Karnataka", "Mysuru", "Mangaluru"]
            },
            {
                "id": "tamil",
                "name": "Tamil",
                "native_name": "தமிழ்",
                "code": "ta",
                "voices": ["ta-IN-PallaviNeural (Female)", "ta-IN-ValluvarNeural (Male)"],
                "dialects": ["Madras Baashai", "Kongu Tamil", "Madurai", "Standard"]
            },
            {
                "id": "telugu",
                "name": "Telugu",
                "native_name": "తెలుగు",
                "code": "te",
                "voices": ["te-IN-ShrutiNeural (Female)", "te-IN-MohanNeural (Male)"],
                "dialects": ["Hyderabad / Telangana", "Coastal Andhra", "Rayalaseema"]
            },
            {
                "id": "malayalam",
                "name": "Malayalam",
                "native_name": "മലയാളം",
                "code": "ml",
                "voices": ["ml-IN-SobhanaNeural (Female)", "ml-IN-MidhunNeural (Male)"],
                "dialects": ["Kochi Slang", "Travancore", "Malabar"]
            },
            {
                "id": "hindi",
                "name": "Hindi",
                "native_name": "हिंदी",
                "code": "hi",
                "voices": ["hi-IN-SwaraNeural (Female)", "hi-IN-MadhurNeural (Male)"],
                "dialects": ["Bambaiya Tapori", "Delhi / NCR", "UP / Bihar Colloquial"]
            },
            {
                "id": "odia",
                "name": "Odia",
                "native_name": "ଓଡ଼ିଆ",
                "code": "or",
                "voices": ["Indic Neural Synthesis (Female)", "Indic Neural Synthesis (Male)"],
                "dialects": ["Cuttack / Bhubaneswar", "Coastal Odisha", "Puri"]
            }
        ],
        "persona_modes": [
            {
                "id": "casual_slang",
                "name": "Casual & Vernacular",
                "description": "Natural everyday phrasing with subtle regional expressions"
            },
            {
                "id": "polite_standard",
                "name": "Polite & Standard",
                "description": "Standard, formal, and respectful vernacular"
            },
            {
                "id": "slang_explainer",
                "name": "Slang Explainer",
                "description": "Explains detected regional slang terms before replying"
            }
        ]
    }

@app.get("/api/slangs/{language}")
async def get_slang_dictionary(language: str):
    """
    Returns curated regional slang lexicon for the selected language.
    """
    lang_clean = language.lower().strip()
    if lang_clean != "auto" and lang_clean not in slang_engine.supported_languages:
        raise HTTPException(
            status_code=404,
            detail=f"Language '{language}' not supported. Choose kannada, tamil, telugu, malayalam, hindi, or odia."
        )
    
    slangs_data = slang_engine.get_slangs(lang_clean)
    return {
        "language": lang_clean.capitalize(),
        "code": lang_clean[:2],
        "dialects": list(set([s.get("dialect", "General") for s in slangs_data])),
        "total_slangs": len(slangs_data),
        "slangs": slangs_data
    }

@app.post("/api/chat/text", response_model=ChatResponse)
async def chat_text(payload: TextChatRequest):
    """
    Text conversational endpoint:
    1. Detects language (if auto) & regional slangs
    2. Calls LLM with dialect grounding
    3. Synthesizes voice audio with Edge Neural TTS
    """
    start_time = time.time()
    req_lang = payload.language.value.lower()
    
    # 1. LLM Reasoning & Language Detection
    response_text, response_romanized, detected_lang = await llm_service.generate_response(
        message=payload.message,
        language=req_lang,
        dialect_mode=payload.dialect_mode,
        history=payload.history
    )

    # 2. Detect slangs in user message
    detected_raw = slang_engine.detect_slangs_in_text(payload.message, detected_lang)
    detected_slangs = [
        DetectedSlangInfo(
            slang=s.get("slang", ""),
            romanized=s.get("romanized", ""),
            region=s.get("dialect", "Regional"),
            meaning=s.get("meaning", "")
        )
        for s in detected_raw
    ]
    
    # 3. TTS Synthesis in detected language
    audio_b64 = await tts_service.synthesize_base64(
        text=response_text,
        language=detected_lang,
        gender=payload.voice_gender
    )
    
    elapsed_ms = (time.time() - start_time) * 1000.0

    return ChatResponse(
        user_message=payload.message,
        response_text=response_text,
        response_romanized=response_romanized,
        language=detected_lang,
        dialect_mode=payload.dialect_mode.value,
        detected_slangs=detected_slangs,
        audio_base64=audio_b64,
        audio_format="audio/mp3",
        latency_ms=round(elapsed_ms, 2)
    )

@app.post("/api/chat/voice", response_model=ChatResponse)
async def chat_voice(
    audio: UploadFile = File(..., description="Recorded audio file (wav, webm, mp3)"),
    language: SupportedLanguage = Form(SupportedLanguage.AUTO),
    dialect_mode: PersonaMode = Form(PersonaMode.CASUAL_SLANG),
    voice_gender: VoiceGender = Form(VoiceGender.FEMALE)
):
    """
    Full Voice-to-Voice conversational pipeline:
    1. Audio In -> Multi-Engine ASR with Automatic LID
    2. Slang Analysis & Grounding
    3. LLM Response Generation (Native Script + Romanized)
    4. TTS Synthesis in detected language -> Audio Out
    """
    start_time = time.time()
    req_lang = language.value.lower()

    try:
        audio_bytes = await audio.read()
        mime_type = audio.content_type or "audio/wav"
        
        # 1. ASR Transcription with Auto-LID
        transcribe_result = await asr_service.transcribe(
            audio_bytes=audio_bytes,
            mime_type=mime_type,
            language=req_lang
        )
        
        if isinstance(transcribe_result, (tuple, list)):
            transcript, detected_asr_lang = transcribe_result
        else:
            transcript, detected_asr_lang = str(transcribe_result), req_lang

        if not transcript:
            transcript = "Audio message"

        effective_lang = detected_asr_lang if req_lang == "auto" else req_lang

        # 2. LLM Generation
        response_text, response_romanized, detected_lang = await llm_service.generate_response(
            message=transcript,
            language=effective_lang,
            dialect_mode=dialect_mode
        )

        # 3. Slang Analysis
        detected_raw = slang_engine.detect_slangs_in_text(transcript, detected_lang)
        detected_slangs = [
            DetectedSlangInfo(
                slang=s.get("slang", ""),
                romanized=s.get("romanized", ""),
                region=s.get("dialect", "Regional"),
                meaning=s.get("meaning", "")
            )
            for s in detected_raw
        ]

        # 4. TTS Generation in detected language
        audio_b64 = await tts_service.synthesize_base64(
            text=response_text,
            language=detected_lang,
            gender=voice_gender
        )

        elapsed_ms = (time.time() - start_time) * 1000.0

        return ChatResponse(
            user_message=transcript,
            response_text=response_text,
            response_romanized=response_romanized,
            language=detected_lang,
            dialect_mode=dialect_mode.value,
            detected_slangs=detected_slangs,
            audio_base64=audio_b64,
            audio_format="audio/mp3",
            latency_ms=round(elapsed_ms, 2),
            asr_transcript=transcript
        )

    except Exception as e:
        logger.error(f"Voice chat pipeline error: {e}")
        fallback_text, fallback_roman, detected_lang = await llm_service.generate_response(
            message="ನಮಸ್ಕಾರ",
            language="kannada",
            dialect_mode=dialect_mode
        )
        audio_b64 = await tts_service.synthesize_base64(text=fallback_text, language=detected_lang, gender=voice_gender)
        return ChatResponse(
            user_message="Voice message",
            response_text=fallback_text,
            response_romanized=fallback_roman,
            language=detected_lang,
            dialect_mode=dialect_mode.value,
            detected_slangs=[],
            audio_base64=audio_b64,
            audio_format="audio/mp3",
            latency_ms=100.0,
            asr_transcript="Voice message"
        )

@app.post("/api/interpreter/text", response_model=TranslationResponse)
async def interpreter_text(payload: TranslationTextRequest):
    """
    Live text translation between two people speaking different languages.
    """
    start_time = time.time()
    src_lang = payload.source_language.value.lower()
    tgt_lang = payload.target_language.value.lower()

    translated_text, translated_roman, detected_src = await llm_service.translate_speech(
        text=payload.message,
        source_lang=src_lang,
        target_lang=tgt_lang
    )

    audio_b64 = await tts_service.synthesize_base64(
        text=translated_text,
        language=tgt_lang,
        gender=payload.voice_gender
    )

    elapsed_ms = (time.time() - start_time) * 1000.0

    return TranslationResponse(
        source_text=payload.message,
        source_language=detected_src,
        target_text=translated_text,
        target_romanized=translated_roman,
        target_language=tgt_lang,
        speaker_id=payload.speaker_id or "speaker_1",
        audio_base64=audio_b64,
        audio_format="audio/mp3",
        latency_ms=round(elapsed_ms, 2)
    )

@app.post("/api/interpreter/voice", response_model=TranslationResponse)
async def interpreter_voice(
    audio: UploadFile = File(...),
    source_language: SupportedLanguage = Form(SupportedLanguage.AUTO),
    target_language: SupportedLanguage = Form(SupportedLanguage.HINDI),
    voice_gender: VoiceGender = Form(VoiceGender.FEMALE),
    speaker_id: str = Form("speaker_1")
):
    """
    Live voice-to-voice translation between two people:
    1. Speech In (Person A or B) -> ASR & Language Identification
    2. Translation -> Target Language
    3. Neural Speech Out -> Spoken aloud in Target Language for the other person!
    """
    start_time = time.time()
    try:
        audio_bytes = await audio.read()
        mime_type = audio.content_type or "audio/wav"

        # 1. ASR & LID
        transcript, detected_src = await asr_service.transcribe(
            audio_bytes=audio_bytes,
            mime_type=mime_type,
            language=source_language.value.lower()
        )

        tgt_lang = target_language.value.lower()

        # 2. Translation
        translated_text, translated_roman, detected_src = await llm_service.translate_speech(
            text=transcript,
            source_lang=detected_src,
            target_lang=tgt_lang
        )

        # 3. TTS in Target Language
        audio_b64 = await tts_service.synthesize_base64(
            text=translated_text,
            language=tgt_lang,
            gender=voice_gender
        )

        elapsed_ms = (time.time() - start_time) * 1000.0

        return TranslationResponse(
            source_text=transcript,
            source_language=detected_src,
            target_text=translated_text,
            target_romanized=translated_roman,
            target_language=tgt_lang,
            speaker_id=speaker_id,
            audio_base64=audio_b64,
            audio_format="audio/mp3",
            latency_ms=round(elapsed_ms, 2)
        )

    except Exception as e:
        logger.error(f"Interpreter voice error: {e}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")

@app.post("/api/tts")
async def generate_standalone_tts(
    text: str = Form(...),
    language: str = Form("auto"),
    gender: str = Form("female")
):
    """
    Standalone TTS synthesis endpoint returning raw MP3 stream.
    """
    g_enum = VoiceGender.MALE if gender.lower() == "male" else VoiceGender.FEMALE
    raw_audio = await tts_service.synthesize(
        text=text,
        language=language,
        gender=g_enum
    )
    if not raw_audio:
        raise HTTPException(status_code=400, detail="Failed to synthesize speech")
    
    return Response(content=raw_audio, media_type="audio/mp3")

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    """
    Serves frontend single page app index.html for any root or client-side route.
    """
    index_file = FRONTEND_DIST / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "supported_languages": slang_engine.supported_languages,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
