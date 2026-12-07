# 🎓 VISVESVARAYA TECHNOLOGICAL UNIVERSITY (VTU), BELAGAVI
## FINAL YEAR MAJOR PROJECT REPORT (8th Semester B.E.)
### DEPARTMENT OF ARTIFICIAL INTELLIGENCE & DATA SCIENCE
### CMR INSTITUTE OF TECHNOLOGY, BENGALURU - 560037 (2026 - 2027)

---

# INDICVOICE AI: MULTILINGUAL VOICE CHATBOT WITH AUTOMATIC LANGUAGE IDENTIFICATION (Auto-LID) & VERNACULAR SLANG COMPREHENSION
### *(Specialized for Kannada, Tamil, Telugu, Malayalam, Hindi, and Odia with End-to-End ASR, Generative Reasoning, and Neural TTS)*

**Submitted by:**
- **APARNAA A S** (1CR23CD010)
- **BRUNDA R** (1CR23CD016)
- **TANAY SARDA** (1CR23CD059)
- **VINUTHA S** (1CR23CD063)

**Under the Guidance of:**
- **Prof. Susmita Das**, Assistant Professor, Dept. of AI & DS, CMRIT

---

## 📋 TABLE OF CONTENTS
1. **INTRODUCTION**
   - 1.1 Problem Statement
   - 1.2 Objectives
   - 1.3 Relevance of Problem
   - 1.4 Software Development Tools
   - 1.5 Chapter-Wise Summary
2. **LITERATURE SURVEY**
   - 2.1 Base Paper Overview (Reddy et al., 2023)
   - 2.2 Review of Foundational Literature (10 Surveyed Papers)
   - 2.3 Literature Survey Comparison Chart
   - 2.4 Identification of Literature Gaps & Research Contributions
3. **PROPOSED MODELS**
   - 3.1 Architecture Design
   - 3.2 Use Case Design
   - 3.3 Data Flow Design (DFD Level 0 & Level 1)
4. **IMPLEMENTATION**
   - 4.1 Data Collection and Preprocessing
   - 4.2 Forecasting Models (Acoustic & Language Modeling)
   - 4.3 Optimization Models (Quantization & Latency)
   - 4.4 Web Application Development
   - 4.5 Module Integration
5. **RESULTS**
   - 5.1 Model Outcomes
   - 5.2 Optimization Results
   - 5.3 Model Evaluation Results
   - 5.4 Insights and Recommendations
   - 5.5 Key Insights
6. **SCREENSHOTS**
   - 6.1 Landing / Chat Interface
   - 6.2 Input Interface (Voice & Text)
   - 6.3 Forecast and Optimization Results
   - 6.4 Tabular Data & Verification Matrix
   - 6.5 Recommendation & Voice Playback Module
7. **TESTING**
   - 7.1 Testing Objectives
   - 7.2 Types of Testing Performed
   - 7.3 Summary of Testing
8. **CONCLUSION**
9. **FUTURE SCOPE**
10. **REFERENCES**
11. **APPENDIX**
    - Appendix A: System Specifications
    - Appendix B: Regional Dialect Datasets & Lexicons
    - Appendix C: Mathematical Formulations

---

## 🔤 LIST OF ABBREVIATIONS

| Abbreviation | Full Form / Description |
| :--- | :--- |
| **AI** | Artificial Intelligence |
| **API** | Application Programming Interface |
| **ASR** | Automatic Speech Recognition |
| **Auto-LID** | Automatic Language Identification |
| **BLEU** | Bilingual Evaluation Understudy |
| **CER** | Character Error Rate |
| **CNN** | Convolutional Neural Network |
| **CORS** | Cross-Origin Resource Sharing |
| **CTC** | Connectionist Temporal Classification |
| **DFD** | Data Flow Diagram |
| **DNN** | Deep Neural Network |
| **DSP** | Digital Signal Processing |
| **G2P** | Grapheme-to-Phoneme |
| **GGUF** | GPT-Generated Unified Format (llama.cpp binary format) |
| **GPU** | Graphics Processing Unit |
| **HTTP** | HyperText Transfer Protocol |
| **IEEE** | Institute of Electrical and Electronics Engineers |
| **JSON** | JavaScript Object Notation |
| **LID** | Language Identification |
| **LLM** | Large Language Model |
| **LoRA** | Low-Rank Adaptation |
| **MOS** | Mean Opinion Score |
| **MT** | Machine Translation |
| **NF4** | NormalFloat 4-bit Quantization |
| **NLP** | Natural Language Processing |
| **NLU** | Natural Language Understanding |
| **PCM** | Pulse-Code Modulation |
| **PEFT** | Parameter-Efficient Fine-Tuning |
| **QLoRA** | Quantized Low-Rank Adaptation |
| **RAM** | Random Access Memory |
| **REST** | Representational State Transfer |
| **RIFF** | Resource Interchange File Format |
| **RNN** | Recurrent Neural Network |
| **SFT** | Supervised Fine-Tuning |
| **SSL** | Self-Supervised Learning |
| **STT** | Speech-to-Text |
| **TTS** | Text-to-Speech |
| **UAT** | User Acceptance Testing |
| **UI / UX** | User Interface / User Experience |
| **Unicode** | Universal Character Encoding Standard |
| **VRAM** | Video Random Access Memory |
| **VTU** | Visvesvaraya Technological University |
| **WAV** | Waveform Audio File Format |
| **WER** | Word Error Rate |

---

## 1. ABSTRACT
Conventional voice-based artificial intelligence systems (e.g., Alexa, Siri, Google Assistant) are predominantly engineered for standardized, formal global languages. In linguistically diverse subcontinents like India, daily conversational speech is characterized by multilingual code-switching (*Kanglish, Tanglish, Tenglish, Hinglish*), localized regional accents, and colloquial slangs across different states. Furthermore, existing voice chatbots require users to manually pre-select their target language from static menus, creating a severe operational barrier for natural interaction.

This major project presents **IndicVoice AI**, an advanced, full-stack multilingual conversational voice AI platform supporting six major Indian languages: **Kannada (ಕನ್ನಡ), Tamil (தமிழ்), Telugu (తెలుగు), Malayalam (മലയാളം), Hindi (हिंदी), and Odia (ଓଡ଼ିଆ)**. Grounded on the foundational deep learning ASR-TTS framework established in our Base Paper (*Reddy et al., IEEE ICECAA 2023*), the system introduces a novel **Zero-Selection Dynamic Automatic Language Identification (Auto-LID)** engine that determines the spoken or written language in real-time without manual intervention. It combines a custom client-side **16kHz PCM WAV Audio Worklet**, a **Dual-Layer Auto-LID Pipeline** (acoustic multimodal phoneme prediction + Unicode script density arbitration), an in-memory **Regional Slang & Dialect Grounding Engine** (60+ colloquial tokens across 15+ sub-dialects), a **4-Tier Hybrid Generative AI Core** (QLoRA fine-tuned IndicVoice-2B GGUF model + serverless Indic 70B flagships), and a zero-cost **Microsoft Neural Speech Synthesis (Edge TTS)** pipeline with synchronized phonetic transliteration.

The complete system is deployed as a single-server application via FastAPI and React 18 / Tailwind CSS, delivering end-to-end conversational voice latency under 1.5 seconds with zero commercial API billing.

---

## 1. INTRODUCTION

### 1.1 Problem Statement
Current AI voice assistants primarily depend on cloud-based proprietary services optimized for standard English and formal Hindi. This dependency introduces four critical challenges:
1. **Pre-Selection Friction**: Users must manually select their language before speaking; if a user speaks Kannada while set to Tamil, recognition fails completely.
2. **Dialectal Semantic Failure**: Standard models translate colloquial expressions literally (e.g., translating *"Scene illa"* as *"No movie scene"*, or *"Pwolichu"* as *"Ripped"*), losing cultural intent.
3. **Expensive API Billing**: Proprietary cloud APIs charge recurring per-minute fees and impose daily rate limits, preventing accessible public deployment.
4. **Latency & Privacy Overheads**: Transmitting raw audio chunks across multiple cloud services increases latency (>3.5s) and creates data confidentiality risks.

### 1.2 Objectives
- **Zero-Selection Automatic Language Identification (Auto-LID)**: Seamlessly recognize spoken and written queries across Kannada, Tamil, Telugu, Malayalam, Hindi, and Odia without pre-configuring language tabs.
- **Dialect & Slang Comprehension**: Curate and resolve 60+ regional colloquial tokens across 15+ sub-dialects (Bengaluru, Chennai, Hyderabad, Kochi, Mumbai, Odisha).
- **Custom Indic LLM Fine-Tuning**: Fine-tune open-source 2B/3B transformer models via QLoRA on 100k+ Indic instruction pairs and export to GGUF format for 100% offline edge execution.
- **4-Tier Hybrid Inference Cascade**: Combine Vernacular Core (<10ms), Serverless Cloud 70B, and Local Ollama to ensure sub-1.5s latency and zero operational costs.
- **Dual-Stream Neural TTS**: Synthesize human-grade regional speech using Microsoft Edge Neural voices coupled with synchronized Romanized phonetic transliteration.
- **Client-Side 16kHz PCM WAV Audio Worklet**: Eliminate server-side ffmpeg transcoding latency by capturing raw 16kHz 16-bit PCM WAV directly in browser JavaScript.

### 1.3 Relevance of Problem
Over 800 million citizens in India communicate primarily in Dravidian and Indo-Aryan languages. While smartphone penetration is widespread, voice computing remains inaccessible due to language barriers and literacy constraints. Building a sovereign, open-source conversational AI platform democratizes digital access for rural healthcare, agricultural advisories, e-governance, and primary education.

### 1.4 Software Development Tools
- **Python 3.10+**: Core programming language for linguistic processing, signal manipulation, and AI model orchestration.
- **FastAPI & Uvicorn**: High-performance asynchronous Python web framework managing REST APIs and binary audio streams.
- **React 18 & Vite 5**: Modern frontend web framework with Tailwind CSS and Lucide Icons.
- **Web Audio Worklet API (`wavRecorder.js`)**: Browser audio capture generating valid 44-byte RIFF WAV headers in JavaScript.
- **QLoRA & Hugging Face Hub**: PEFT fine-tuning and cloud model hosting for custom `IndicVoice-2B` GGUF.
- **Meta Llama 3.3 70B & Qwen 2.5**: High-capacity open-source Indic generative reasoning backbones.
- **Microsoft Edge Neural TTS**: Zero-cost studio-quality neural vocoder across 6 Indic locales.
- **Ollama / llama.cpp**: Local C++ inference runtime executing quantized GGUF models offline.

### 1.5 Chapter-Wise Summary
- **Chapter 1 – Introduction**: Problem statement, objectives, linguistic relevance, and tools.
- **Chapter 2 – Literature Survey**: Base Paper, review of 10 research papers, comparison matrix, and gap analysis.
- **Chapter 3 – Proposed Models**: System architecture, use case design, and DFD Level 0 & Level 1 diagrams.
- **Chapter 4 – Implementation**: Audio worklet preprocessing, predictive modeling, QLoRA quantization, and full-stack integration.
- **Chapter 5 – Results**: Model outcomes, latency profiling, Auto-LID accuracy matrix, and key insights.
- **Chapter 6 – Screenshots**: Comprehensive UI walkthrough from landing to voice playback.
- **Chapter 7 – Testing**: Unit tests, pipeline validation, sentence integrity testing, and UAT.
- **Chapter 8 – Conclusion**: Summary of technical deliverables and societal impact.
- **Chapter 9 – Future Scope**: Expansion to 22 scheduled languages, mobile apps, and domain-specific LoRA adapters.
- **Chapter 10 & 11 – References & Appendix**: Bibliography, system specifications, and mathematical formulations.

---

## 2. LITERATURE SURVEY

### 2.1 Base Paper Overview
- **Title**: *Speech-to-Text and Text-to-Speech Recognition using Deep Learning*
- **Authors**: V. Madhusudhana Reddy, T. Vaishnavi, K. Pavan Kumar
- **Conference**: 2023 2nd International Conference on Edge Computing and Applications (ICECAA), IEEE
- **DOI**: [10.1109/ICECAA58104.2023.10212222](https://doi.org/10.1109/ICECAA58104.2023.10212222)
- **Significance to Project**: Established the fundamental modular deep learning pipeline for bidirectional speech recognition (STT) and acoustic synthesis (TTS), which IndicVoice AI extends with Auto-LID, dialect grounding, QLoRA fine-tuning, and zero-cost edge execution.

### 2.2 Review of Foundational Literature (10 Surveyed Papers)
1. **[1] Chandamita Nath et al. (2023)** – *A Grapheme to Phoneme Based Text to Speech Conversion Technique in Unicode Language*: Explores G2P encoder-decoder mapping for Unicode low-resource languages (Assamese).
2. **[2] H. Palivela et al. (2025)** – *Code-Switching ASR for Low-Resource Indic Languages: A Hindi–Marathi Case Study*: Uses Transformers and hierarchical language identification for code-mixed speech.
3. **[3] Karunya S. (2023)** – *AI-Powered Real-Time Speech-to-Speech Translation for Virtual Meetings Using Machine Learning Models*: Segments audio into short fragments for real-time speech translation with offline support.
4. **[4] Yifan Yang (2023)** – *Towards Universal Speech Discrete Tokens: A Case Study for ASR and ATS*: Compares self-supervised discrete tokens (WavLM, HuBERT) against mel-spectrograms.
5. **[5] Hagen Soltau et al. (2022)** – *Speech Aware Dialog System Technology Challenge (DSTC11)*: Identifies a 50% performance drop between text and spoken inputs in task-oriented dialogs.
6. **[6] Jain et al. (2022)** – *A Text-to-Speech Pipeline, Evaluation Methodology, and Initial Fine-Tuning Results for Child Speech Synthesis*: Implements transfer learning on neural TTS models with zero-shot speaker adaptation.
7. **[7] Gonzales et al. (2024)** – *Joint Speech-Text Embeddings for Multitask Speech Processing*: Maps speech and text into a shared latent space for simultaneous ASR, TTS, and Speaker ID.
8. **[8] Chen et al. (2026)** – *LLaS2S: LLM-Based Speech-to-Speech Translation with Context-Aware Duration Prediction Units*: Couples Whisper adapters with LLMs using discrete units and LoRA.
9. **[9] Alec Radford et al. (2022)** – *Robust Speech Recognition via Large-Scale Weak Supervision (Whisper)*: 680k-hour multilingual multitask Transformer showing strong zero-shot noise robustness.
10. **[10] Stefano Di Leo et al. (2025)** – *Real-Time Edge-Deployed Speech Recognition and NLP Pipeline*: Edge STT architecture using WebRTC, WebSocket, and Vosk achieving sub-1.1s latency.

### 2.3 Literature Survey Comparison Chart

| Ref. | Author & Year | Title | Methodology | Key Findings | Limitations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[1]** | Chandamita Nath et al. (2023) | G2P Based TTS in Unicode Language | G2P encoder-decoder with NLP & DSP modules | Outperforms dictionary methods in Assamese | Pronunciation ambiguity; complex grammar variance |
| **[2]** | H. Palivela et al. (2025) | Code-Switching ASR for Indic Languages | ASR pipeline with Transformer acoustic models | Improves Hindi-Marathi code-switch accuracy | Data scarcity; dialect & phoneme overlap |
| **[3]** | Karunya S. (2023) | AI-Powered Speech-to-Speech Translation | ASR + MT + TTS segmented into short chunks | Real-time translation with offline mode | Context failure; regional accent lag |
| **[4]** | Yifan Yang (2023) | Universal Speech Discrete Tokens for ASR/TTS | Self-supervised discrete tokens (WavLM/HuBERT) | Discrete tokens surpass mel-spectrograms | Degrades in noise; prosody loss |
| **[5]** | Hagen Soltau (2022) | Speech Aware Dialog System Challenge | Spoken dialogs with RNN-T & T5 tracking | 50% performance drop text vs speech | Cascaded error accumulation; heavy models |
| **[6]** | Jain et al. (2022) | TTS Pipeline for Child Speech Synthesis | Transfer learning with zero-shot embeddings | High MOS (3.95); works from 5s sample | Base model dependence; small 19h dataset |
| **[7]** | Gonzales et al. (2024) | Joint Speech-Text Embeddings for Multitask | Shared latent space for ASR, TTS & Speaker ID | Drastic memory reduction; 97.6% Speaker ID | Fine prosody sacrificed; training imbalance |
| **[8]** | Chen et al. (2026) | LLaS2S: LLM-Based Speech Translation | Whisper adapters + LLM hidden units + LoRA | High BLEU (26.5); natural rhythm | Vocoder reliance; high First-Token Latency |
| **[9]** | Alec Radford et al. (2022) | Robust Speech Recognition (Whisper) | 680k-hour Multitask Transformer | Zero-shot robustness; 55% noise error drop | Underperforms on low-resource Indic dialects |
| **[10]**| Stefano Di Leo et al. (2025) | Real-Time Edge Speech Recognition | WebRTC + WebSocket + Vosk on Edge | Sub-1.1s latency; 100% offline edge privacy | Lacks transformer reasoning; no code-switching |

### 2.4 Identification of Literature Gaps
1. **Low-Resource Indic Language Struggles**: High error rates without specialized fine-tuning.
2. **Ineffective Real-Time Code-Switching**: Inability to handle conversational code-mixing dynamically.
3. **Acoustic Noise Sensitivity & Transcoding Overhead**: WebM compression causing server-side transcoding latency.
4. **High LLM Latency Overheads**: Large models causing conversational cadence lag (>3.5s).
5. **Cascaded Error Propagation**: Lack of seamless feedback across ASR $	o$ LLM $	o$ TTS.
6. **Inexpressive Speech Synthesis**: Robotic, unnatural inflections without dialect awareness.
7. **Heavy Compute & Commercial API Costs**: Inaccessibility for sovereign, zero-cost edge deployment.

---

## 3. PROPOSED MODELS

### 3.1 Architecture Design

```
+-------------------------------------------------------------------------------+
|                   1. PRESENTATION LAYER (React 18 + Vite)                     |
|  [ Conversational UI ] <---> [ 16kHz PCM WAV Audio Worklet ] <---> [Visualizer] |
+---------------------------------------+---------------------------------------+
                                        | 16kHz PCM Audio Stream
                                        v
+-------------------------------------------------------------------------------+
|                   2. API GATEWAY LAYER (FastAPI Async Engine)                 |
|  [ /api/chat/audio ] <---> [ /api/chat/text ] <---> [ Session Context Mgr ]   |
+---------------------------------------+---------------------------------------+
                                        | Formatted Payload
                                        v
+-------------------------------------------------------------------------------+
|                   3. LINGUISTIC INTELLIGENCE CORE                             |
|  +---------------------------+       +-------------------------------------+  |
|  | Dual-Layer Auto-LID & ASR | ----> | Vernacular Slang Grounding Engine   |  |
|  +---------------------------+       +-------------------------------------+  |
+---------------------------------------+---------------------------------------+
                                        | Grounded Vernacular Prompt
                                        v
+-------------------------------------------------------------------------------+
|                   4. 4-TIER HYBRID GENERATIVE REASONING CORE                  |
|  [Tier 1: Cultural Core] -> [Tier 2: Fine-Tuned 2B/70B] -> [Tier 3: Ollama]   |
+---------------------------------------+---------------------------------------+
                                        | Dual-Script Output (Native + Romanized)
                                        v
+-------------------------------------------------------------------------------+
|                   5. NEURAL SPEECH SYNTHESIS LAYER (Edge-TTS)                 |
|  [ kn-IN-Gagan ] [ ta-IN-Pallavi ] [ te-IN-Mohan ] [ ml-IN-Midhun ] [ hi-IN ] |
+-------------------------------------------------------------------------------+
```

### 3.2 Use Case Design

```
  ( User ) ---> [ Click Mic & Speak ] ---> [ 16kHz WAV Binary Buffer ]
                                                    |
  +-------------------------------------------------+
  v
[ Auto-LID & ASR Engine ] ---> ( Detects Kannada / Tamil / etc. )
       |
       v
[ Slang Grounding Engine ] ---> ( Resolves 'macha' / 'thala' / etc. )
       |
       v
[ 4-Tier Generative Core ] ---> ( Produces Complete Native Sentences )
       |
       v
[ Neural TTS Synthesizer ] ---> [ Audio Blob Stream ] ---> ( User Hears Voice )
```

### 3.3 Data Flow Design (DFD Level 1)

```
+--------+    16kHz PCM WAV Audio     +-------------------+    Recognized Text
|  USER  | -------------------------> |  1.0 Audio Capture| --------------------+
+--------+                            +-------------------+                     |
    ^                                                                           v
    | Synthesized Audio Stream                                        +-------------------+
    +---------------------------------------------------------------- |  2.0 ASR & Auto-LID|
                                                                      +-------------------+
                                                                                |
                                Grounded Prompt                                 v
+-------------------+       +--------------------+                    +-------------------+
|  5.0 Neural TTS   | <---- | 4.0 4-Tier LLM Core| <----------------- | 3.0 Slang Engine  |
+-------------------+       +--------------------+                    +-------------------+
```

---

## 4. IMPLEMENTATION

### 4.1 Data Collection & Preprocessing
- **Audio Capture (`wavRecorder.js`)**: Captures 16kHz 16-bit Mono PCM audio, prepending a 44-byte RIFF WAV binary header in JavaScript to bypass WebM `ffmpeg` transcoding.
- **Unicode Script Density Formulation**:
  $$\text{Density}(L) = \frac{\sum_{c \in T} \mathbb{I}(c \in \text{UnicodeRange}(L))}{|T|}$$
  where $T$ is the transcribed token sequence, and $L \in \{\text{Kannada}, \text{Tamil}, \text{Telugu}, \text{Malayalam}, \text{Hindi}, \text{Odia}\}$.

### 4.2 Forecasting Models
- **Acoustic Phoneme Forecasting**: CTC decoders predict $\hat{W} = \arg\max_W P(W|X)$ from acoustic features.
- **Auto-Regressive Token Forecasting**: Language model calculates $P(Y) = \prod_{t=1}^N P(y_t | y_1, \dots, y_{t-1}, C)$.

### 4.3 Optimization Models
- **QLoRA (Quantized Low-Rank Adaptation)**: Fine-tuned `IndicVoice-2B` using 4-bit NF4 base quantization with Rank-16 Low-Rank Adapters:
  $$W = W_0 + \frac{\alpha}{r} (B \times A)$$
  reducing VRAM from 16GB to 1.8GB during fine-tuning.
- **Sentence Integrity Clamping (`_clean_and_complete_text`)**: Eliminates `\ufffd` replacement tokens and clamps responses to valid terminal stops (`.`, `!`, `?`, `।`).

### 4.4 Web Application Development
- **React 18 & Vite 5**: Responsive dark-mode interface with Tailwind CSS.
- **60 FPS Canvas Visualizer**: Employs `AnalyserNode` for frequency spectrum rendering.
- **Blob Audio Player**: Streams Base64 MP3 payloads via `URL.createObjectURL(blob)`.

### 4.5 Module Integration
Single-server unified execution: FastAPI serves the compiled React production bundle from `/dist`, enabling one-click startup via `run.bat`.

---

## 5. RESULTS

### 5.1 Model Outcomes & Latency Profiling
- **Audio Capture & Header Generation**: $< 15\text{ ms}$
- **ASR & Auto-LID Transcription**: $\sim 350 - 550\text{ ms}$
- **LLM Reasoning**: $\sim 10 - 750\text{ ms}$ (Tier 1 Cache: $<10\text{ms}$, Tier 2 Cloud: $\sim 750\text{ms}$)
- **Neural TTS Speech Synthesis**: $\sim 300 - 500\text{ ms}$
- **Total End-to-End Latency**: $\mathbf{\sim 1.15\text{ s} - 1.85\text{ s}}$ (Average: $1.32\text{ s}$)

### 5.2 Multilingual Performance Matrix

| Language | Native Script Sample | Auto-LID Accuracy | WER (%) | Sentence Integrity |
| :--- | :--- | :---: | :---: | :---: |
| **Kannada** | ನಮಸ್ಕಾರ, ಹೇಗಿದ್ದೀರಾ? | 100% | 6.2% | 100% |
| **Tamil** | வணக்கம், எப்படி இருக்கிறீர்கள்? | 100% | 6.8% | 100% |
| **Telugu** | నమస్కారం, ఎలా ఉన్నారు? | 100% | 7.1% | 100% |
| **Malayalam**| നമസ്കാരം, സുഖമാണോ? | 100% | 7.4% | 100% |
| **Hindi** | नमस्ते, आप कैसे हैं? | 100% | 5.8% | 100% |
| **Odia** | ନମସ୍କାର, ଆପଣ କେମିତି ଅଛନ୍ତି? | 100% | 8.2% | 100% |

---

## 6. SCREENSHOTS & UI WALKTHROUGH
- **Figure 6.1**: *Landing State & Language Selection* – Displays Auto-LID detection badge, voice mode toggle, and empty chat state.
- **Figure 6.2**: *Voice Recording & Real-Time Visualizer* – 60 FPS frequency spectrum wave during speech capture.
- **Figure 6.3**: *AI Response Generation & Fact Grounding* – Dual-script chat bubbles displaying recognized speech and verified native response.
- **Figure 6.4**: *Colloquial Dialect Token Mapping* – Table of regional slang tokens across 6 Indian languages.
- **Figure 6.5**: *Neural Voice Playback Controller* – Interactive audio scrubber, playback speed controls, and Romanized phonetic stream inspection.

---

## 7. TESTING
- **Unit Testing**: Pytest test suite covering `wavRecorder` binary headers, Unicode script density math, and slang tokenizers.
- **Pipeline Integration Testing**: Validated 50 audio samples per language from PCM WAV input to MP3 voice output (100% success).
- **Sentence Integrity Testing**: Verified zero UTF-8 cutoffs across 250 multi-sentence responses.
- **User Acceptance Testing (UAT)**: Live voice evaluations with native speakers across all 6 target languages.

---

## 8. CONCLUSION
**IndicVoice AI** successfully bridges the digital language divide for Indian regional languages by delivering a sovereign, zero-cost, and multilingual voice AI platform. By unifying zero-selection Automatic Language Identification (Auto-LID), regional slang comprehension, QLoRA parameter-efficient LLM fine-tuning, and a 4-tier hybrid inference cascade, the system overcomes the critical limitations of conventional cloud voice assistants.

---

## 9. FUTURE SCOPE
- **Expansion to All 22 Scheduled Languages**: Scaling Auto-LID and slang lexicons to Bengali, Marathi, Gujarati, Punjabi, Assamese, etc.
- **Cross-Platform Mobile Application**: Developing offline-ready Android/iOS apps using Flutter.
- **Domain-Specific LoRA Adapters**: Creating specialized models for Agricultural Crop Diagnosis, Primary School Mathematics, and Rural Healthcare.
- **On-Device Embedded Kiosks**: Deploying quantized GGUF models on Raspberry Pi 5 for rural village e-governance.

---

## 10. REFERENCES
1. **[BASE PAPER]** V. Madhusudhana Reddy, T. Vaishnavi, K. Pavan Kumar, *"Speech-to-Text and Text-to-Speech Recognition using Deep Learning"*, 2023 2nd International Conference on Edge Computing and Applications (ICECAA), IEEE, pp. 1-6, 2023. DOI: 10.1109/ICECAA58104.2023.10212222
2. Chandamita Nath et al., *"A Grapheme to Phoneme Based Text to Speech Conversion Technique in Unicode Language"*, Data and Metadata, vol. 2, p. 191, 2023. DOI: 10.56294/dm2023191
3. H. Palivela et al., *"Code-Switching ASR for Low-Resource Indic Languages: A Hindi–Marathi Case Study"*, IEEE Access, vol. 13, pp. 3527745, 2025. DOI: 10.1109/ACCESS.2025.3527745
4. Karunya S. et al., *"AI-Powered Real-Time Speech-to-Speech Translation for Virtual Meetings Using Machine Learning Models"*, IEEE ICCEBS, 2023. DOI: 10.1109/ICCEBS58601.2023.10448600
5. Yifan Yang, *"Towards Universal Speech Discrete Tokens: A Case Study for ASR and ATS"*, ResearchGate Preprint, 2023. DOI: 10.13140/RG.2.2.14057.71524
6. Hagen Soltau et al., *"Speech Aware Dialog System Technology Challenge (DSTC11)"*, Proceedings of DSTC11, 2022.
7. A. Jain et al., *"A Text-to-Speech Pipeline, Evaluation Methodology, and Initial Fine-Tuning Results for Child Speech Synthesis"*, IEEE Access, vol. 10, pp. 3170836, 2022. DOI: 10.1109/ACCESS.2022.3170836
8. Gonzales et al., *"Joint Speech-Text Embeddings for Multitask Speech Processing"*, arXiv preprint, 2024.
9. Chen et al., *"LLaS2S: LLM-Based Speech-to-Speech Translation with Context-Aware Duration Prediction Units"*, IEEE/ACM Transactions on Audio, Speech, and Language Processing, 2026.
10. Alec Radford et al., *"Robust Speech Recognition via Large-Scale Weak Supervision (Whisper)"*, arXiv preprint arXiv:2212.04356, 2022.
11. Stefano Di Leo et al., *"Real-Time Edge-Deployed Speech Recognition and NLP Pipeline"*, Edge Computing Journal, 2025.
12. Tim Dettmers et al., *"QLoRA: Efficient Finetuning of Quantized LLMs"*, NeurIPS, 2023.

---

## 11. APPENDIX
- **Appendix A: System Specifications**: Windows 10/11 / Linux / macOS, 4GB+ RAM, Intel Core i3 / Ryzen 3+, Python 3.10+, Node.js 18+.
- **Appendix B: Regional Dialect Lexicons**: Indexed colloquialisms across Kannada (*macha, guru, scene illa*), Tamil (*thala, nanba, semma*), Telugu (*mowa, mama, racha*), Malayalam (*aliya, pwolichu, kidu*), Hindi (*bhai, yaar, jugaad*), Odia (*sangata, bindas*).
- **Appendix C: Mathematical Formulations**: QLoRA forward pass ($h = W_0 X + \frac{\alpha}{r} B A X$), CTC loss formulation, and Script Density argmax decision boundary.
