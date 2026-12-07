const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Health check & configuration status
 */
export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
}

/**
 * Update Gemini API Key dynamically
 */
export async function updateApiKey(apiKey) {
  const response = await fetch(`${API_BASE}/api/settings/api-key`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ api_key: apiKey }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update API key');
  }

  return response.json();
}

/**
 * Send text message to the chatbot
 */
export async function sendTextMessage({ message, language, dialect_mode, voice_gender, history = [] }) {
  const response = await fetch(`${API_BASE}/api/chat/text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      language,
      dialect_mode,
      voice_gender,
      history,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Server error: ${response.status}`);
  }

  return response.json();
}

/**
 * Send recorded audio blob to the voice chatbot
 */
export async function sendVoiceAudio({ audioBlob, language, dialect_mode, voice_gender }) {
  const formData = new FormData();
  const fileExt = audioBlob.type.includes('webm') ? 'webm' : 'wav';
  formData.append('audio', audioBlob, `recording.${fileExt}`);
  formData.append('language', language);
  formData.append('dialect_mode', dialect_mode);
  formData.append('voice_gender', voice_gender);

  const response = await fetch(`${API_BASE}/api/chat/voice`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Voice processing error: ${response.status}`);
  }

  return response.json();
}

/**
 * Get slang dictionary and regional dialect notes for a language
 */
export async function fetchSlangDictionary(language) {
  const response = await fetch(`${API_BASE}/api/slangs/${language}`);
  if (!response.ok) {
    throw new Error('Failed to fetch slang dictionary');
  }
  return response.json();
}

/**
 * Get supported languages and available personas
 */
export async function fetchLanguages() {
  const response = await fetch(`${API_BASE}/api/languages`);
  if (!response.ok) {
    throw new Error('Failed to fetch languages');
  }
  return response.json();
}

/**
 * Synthesize standalone text to speech
 */
export async function generateTTS(text, language, gender = 'female') {
  const formData = new FormData();
  formData.append('text', text);
  formData.append('language', language);
  formData.append('gender', gender);

  const response = await fetch(`${API_BASE}/api/tts`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('TTS generation failed');
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

/**
 * Send text for live translation between two speakers
 */
export async function translateTextMessage({ message, sourceLanguage, targetLanguage, voiceGender = 'female', speakerId = 'speaker_1' }) {
  const response = await fetch(`${API_BASE}/api/interpreter/text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      voice_gender: voiceGender,
      speaker_id: speakerId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Translation failed');
  }

  return response.json();
}

/**
 * Send recorded audio blob for live voice-to-voice translation
 */
export async function translateVoiceAudio({ audioBlob, sourceLanguage, targetLanguage, voiceGender = 'female', speakerId = 'speaker_1' }) {
  const formData = new FormData();
  const fileExt = audioBlob.type.includes('webm') ? 'webm' : 'wav';
  formData.append('audio', audioBlob, `speech.${fileExt}`);
  formData.append('source_language', sourceLanguage);
  formData.append('target_language', targetLanguage);
  formData.append('voice_gender', voiceGender);
  formData.append('speaker_id', speakerId);

  const response = await fetch(`${API_BASE}/api/interpreter/voice`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Voice translation failed');
  }

  return response.json();
}

