# 🎙️ Indic Voice Chatbot (Kannada, Tamil, Telugu)
### 100% Free & Zero-Cost Architecture | Regional Slangs & Dialects Understanding

An end-to-end full-stack conversational Voice AI platform engineered specifically for South Indian vernaculars (**Kannada, Tamil, Telugu**), featuring native comprehension of regional accents, colloquial slangs, and code-mixed speech (Kanglish, Tanglish, Tenglish)—**built using 100% Free APIs and built-in offline tools with zero required payments or credit cards.**

---

## 🎁 100% Free Technology Stack
## use for your own purpose

| Layer | Free Technology Used | Cost / Subscription |
| :--- | :--- | :--- |
| **🎙️ Speech Recognition (ASR)** | **In-Browser Free Web Speech API** (`kn-IN`, `ta-IN`, `te-IN`) + **Free SpeechRecognition** | **₹0 / $0** (Zero API keys required) |
| **🧠 LLM Intelligence** | **Built-in Slang Reasoner** + **Google AI Studio Gemini Free Tier** (15 RPM free forever) | **₹0 / $0** (No credit card or billing needed) |
| **🔊 Text-to-Speech (TTS)** | **Microsoft Edge Neural Voices** (`edge-tts`: `kn-IN-SapnaNeural`, `ta-IN-PallaviNeural`, `te-IN-ShrutiNeural`) | **₹0 / $0** (Free, zero API keys, high quality) |
| **🌐 Full-Stack Web App** | **FastAPI Backend + React / Vite / Tailwind UI** | **₹0 / $0** (Runs 100% locally on your computer) |

---

## 🌟 Key Features

- **🗣️ Tri-Lingual Vernacular Core**: Full conversational fluency in **Kannada (ಕನ್ನಡ)**, **Tamil (தமிழ்)**, and **Telugu (తెలుగు)**.
- **⚡ Regional Slang & Dialect Grounding**:
  - **Kannada**: Bengaluru Urban, Kanglish, Mysuru, North Karnataka (*Hubballi/Dharwad/Belagavi*), Mangaluru/Coastal (*Macha, Scene illa, Bombat, Sakkath, Guru, Houdhree, Kharakh*).
  - **Tamil**: Madras Baashai, Tanglish, Coimbatore Kongu Tamil, Madurai (*Machan, Thalaiva, Vera level, Semma, Gethu, Kalaikkadha, Gaandu*).
  - **Telugu**: Hyderabad Telangana, Tenglish, Coastal Andhra (*Godavari/Vizag*), Rayalaseema (*Mowa, Bava, Keka, Kirrak, Thop, Mastu, Light theesko*).
- **🎙️ Zero-Cost Speech Recognition**:
  - **In-Browser Live ASR**: Real-time speech transcription directly in your browser using Web Speech API with 0 latency.
  - **Server-side Free ASR**: Converts recorded microphone audio to text via free speech recognition without any paid API subscriptions.
- **🧠 Free Slang-Aware LLM & Conversational Engine**:
  - Automatically matches colloquial tone, answers in native script + romanized phonetic transliteration.
  - Works with **zero API keys** via the built-in dialect engine, or connect Google AI Studio's **100% free tier** for open-ended conversation.
- **🔊 High-Fidelity Neural TTS**: Natural Indian regional voices via Microsoft Edge Neural synthesis (`kn-IN`, `ta-IN`, `te-IN`) with female and male toggles.
- **💻 100% VSCode Ready**: Single-command launcher (`python run.py` or press **F5**) starts everything on `http://localhost:8000`.

---

## 🏗️ System Architecture

```
[User Voice Input / Microphone]
           │
           ▼
[Free In-Browser Web Speech API / Free ASR] ──► Real-time vernacular speech transcription (0 cost)
           │
           ▼
 [Slang & Dialect Grounding Engine] ──────────► Matches regional slang tokens & cultural nuances
           │
           ▼
 [Free Slang LLM / Gemini Free Tier] ─────────► Generates authentic native + romanized response
           │
           ▼
   [Free Microsoft Neural TTS Engine] ────────► Synthesizes natural regional speech (kn-IN / ta-IN / te-IN)
           │
           ▼
 [Web Audio Player & Live Visualizer] ◄──────── Plays voice response instantly
```

---

## 🚀 Running in VSCode (100% Free)

### Step 1: Open in VSCode
Open the project directory in **VSCode**.

### Step 2: Launch the App
In the VSCode terminal, run:
```powershell
python run.py
```
*(Or simply press **`F5`** on your keyboard)*.

The application will start on **`http://localhost:8000`** and open automatically in your web browser!

---

## 💡 How the Free Mode Works

1. **Microphone Voice Recording**:
   - When you click the microphone and speak in **Kannada**, **Tamil**, or **Telugu**, the browser transcribes your speech in real-time using built-in speech recognition for **100% free with 0 setup**.
2. **Instant Slang Comprehension**:
   - The engine automatically recognizes regional slang words like *Macha, Bombat, Scene illa, Nanba, Thalaiva, Vera level, Mowa, Kirrak, Thop*.
3. **Natural Voice Synthesis**:
   - The bot replies in authentic colloquial phrases and plays the generated response using Microsoft's neural voices—**no billing or subscription needed**.
4. **Optional Free Cloud LLM Key**:
   - If you want unrestricted conversational depth, you can click **"Set API Key"** in the top navbar and paste a free key from [Google AI Studio](https://aistudio.google.com/app/apikey) (100% free tier, no credit card required).

---

## 🧪 Running Tests
To verify all free components and speech synthesis:
```powershell
python backend/test_integration.py
```
- ✅ Free Speech & Health Check: 200 OK
- ✅ Regional Slang Knowledge Bases: 37 slangs loaded (Kannada, Tamil, Telugu)
- ✅ Free Neural TTS: Verified audio synthesis across all 3 languages
- ✅ Web UI Static Server: Serving on `http://localhost:8000`
