import json
import logging
import re
from pathlib import Path
from typing import Dict, List, Any, Optional

logger = logging.getLogger(__name__)

class SlangEngine:
    """
    Multilingual Vernacular & Slang Grounding Engine for Indian Languages:
    Kannada, Tamil, Telugu, Malayalam, Hindi, and Odia.
    """
    def __init__(self, data_dir: Optional[Path] = None):
        if data_dir is None:
            self.data_dir = Path(__file__).parent.parent / "data"
        else:
            self.data_dir = data_dir

        self.supported_languages = ["kannada", "tamil", "telugu", "malayalam", "hindi", "odia"]
        self.slangs_db: Dict[str, Dict[str, Any]] = {}
        self._load_all_slangs()

    def _load_all_slangs(self):
        for lang in self.supported_languages:
            file_path = self.data_dir / f"{lang}_slangs.json"
            if file_path.exists():
                try:
                    with open(file_path, "r", encoding="utf-8") as f:
                        raw = json.load(f)
                    
                    if isinstance(raw, dict):
                        self.slangs_db[lang] = {
                            "language": raw.get("language", lang.capitalize()),
                            "code": raw.get("code", lang[:2]),
                            "dialects": raw.get("dialects", ["Standard"]),
                            "slangs": raw.get("slangs", [])
                        }
                    elif isinstance(raw, list):
                        self.slangs_db[lang] = {
                            "language": lang.capitalize(),
                            "code": lang[:2],
                            "dialects": list(set([item.get("region", "General") for item in raw])),
                            "slangs": raw
                        }
                    logger.info(f"Loaded {len(self.slangs_db[lang]['slangs'])} slang entries for {lang}.")
                except Exception as e:
                    logger.error(f"Error loading slangs for {lang}: {e}")
                    self.slangs_db[lang] = {"language": lang.capitalize(), "code": lang[:2], "dialects": [], "slangs": []}
            else:
                self.slangs_db[lang] = {"language": lang.capitalize(), "code": lang[:2], "dialects": [], "slangs": []}

    def detect_language(self, text: str) -> str:
        """
        Automatic Language Identification (LID) based on Unicode script analysis
        and characteristic phonetic/lexical markers across 6 Indian languages.
        """
        if not text or not text.strip():
            return "kannada"

        # 1. Unicode Script Range Matching (Highest Priority & Deterministic)
        counts = {
            "kannada": len(re.findall(r'[\u0C80-\u0CFF]', text)),
            "tamil": len(re.findall(r'[\u0B80-\u0BFF]', text)),
            "telugu": len(re.findall(r'[\u0C00-\u0C7F]', text)),
            "malayalam": len(re.findall(r'[\u0D00-\u0D7F]', text)),
            "hindi": len(re.findall(r'[\u0900-\u097F]', text)),
            "odia": len(re.findall(r'[\u0B00-\u0B7F]', text)),
        }
        
        max_script_lang = max(counts, key=counts.get)
        if counts[max_script_lang] > 0:
            return max_script_lang

        # 2. Comprehensive Romanized / Transliteration Lexical & Morphological Markers
        text_lower = text.lower()
        words = set(re.findall(r'\b[a-z]+\b', text_lower))

        kannada_lexicon = {
            "macha", "guru", "hegiddiya", "hegiddira", "hegiddeera", "enu", "samachara", "oota", "bombat", "sakkath",
            "chindi", "kano", "elli", "ellide", "ide", "namaskara", "namaskar", "beku", "yaru", "yaaru", "nimage", "nanage",
            "bengaluru", "mysuru", "hampi", "yavaga", "yake", "ayitha", "aayitha", "maadi", "nodi", "gottu", "gottilla",
            "nanna", "namma", "neevu", "neenu", "yenu", "ivathu", "naale", "olleya", "kelsa", "vishaya", "hesaru", "kannada"
        }
        tamil_lexicon = {
            "machan", "thalaiva", "enna", "epdi", "eppadi", "enga", "enge", "engirukku", "irukku", "vanakkam",
            "nanba", "semma", "gethu", "da", "pa", "oorla", "kovil", "koil", "solli", "theriyuma", "romba",
            "nalla", "irukkenga", "irukeenga", "yaar", "yaaru", "enakku", "ungalukku", "thanjavur", "chennai", "madurai",
            "venum", "vendam", "padam", "pesu", "pesuringa", "mazhai", "peiyudhu", "poringa", "vanga", "ponga", "tamil"
        }
        telugu_lexicon = {
            "mowa", "bava", "enti", "cheppu", "ela", "unnavu", "unnaru", "kirrak", "keka", "thop", "bhayya",
            "ra", "ekkada", "undi", "namaskaram", "evaru", "meeku", "naaku", "chala", "bagundi", "hyderabad",
            "tirupati", "vizag", "kavali", "telusu", "chesara", "bhojanam", "emi", "jarugutondi", "ikkada", "enduku",
            "epudu", "andaru", "telugu"
        }
        malayalam_lexicon = {
            "aliya", "chunk", "pwolichu", "machane", "entha", "ivide", "paripadi", "aanu", "kidu", "adipoli",
            "chetta", "evide", "evideyaanu", "undo", "namaskaram", "aara", "aaranu", "ningalkku", "enikku", "nalla",
            "kerala", "kochi", "vende", "sadhanam", "karyam", "engane", "cheyyanam", "veedu", "malayalam"
        }
        hindi_lexicon = {
            "bantai", "bhai", "kya", "bolti", "jugaad", "jhakaas", "bawaal", "bindass", "apna", "kaise",
            "mast", "hai", "hain", "kahan", "kidhar", "namaste", "kaun", "aapko", "mujhe", "bahut", "achha",
            "badhiya", "delhi", "mumbai", "chahiye", "karo", "kijiye", "karein", "hoga", "kaam", "khana", "hindi"
        }
        odia_lexicon = {
            "sangata", "bhabu", "bhaia", "kahilu", "dekhini", "bapure", "kanta", "dhanda", "heigala", "kemiti",
            "achha", "achhanti", "kouthi", "kouthiki", "achhi", "namaskar", "kie", "apananku", "mote", "puri",
            "bhubaneswar", "cuttack", "kana", "darkar", "bhala", "heichi", "jauchha", "karuchha", "tame", "apana", "odia"
        }

        morph_patterns = {
            "kannada": [r'(?:iddira|iddiya|gottu|aayitha|ayitha|aagi|beku|bekilla|galu|annu|inda|alli|yaaru|yaru)\b'],
            "tamil": [r'(?:eenga|enga|ukku|irukku|venum|vendam|unga|thala|machan|theriyum|aana|nga)\b'],
            "telugu": [r'(?:unnaru|unnavu|kavali|bagundi|chesara|chesanu|andi|mowa|bava|garu|tundi|tondi)\b'],
            "malayalam": [r'(?:aanu|kku|undo|vende|adipoli|chetta|aliya|engane|parayoo|illa)\b'],
            "hindi": [r'(?:kaise|chahiye|kijiye|karein|hoga|raha|rahe|badhiya|bhai|wala|wali)\b'],
            "odia": [r'(?:achhanti|achhi|darkar|heichi|jauchha|karuchha|bhaia|sangata|kemiti)\b'],
        }

        scores = {
            "kannada": len(words.intersection(kannada_lexicon)) * 3,
            "tamil": len(words.intersection(tamil_lexicon)) * 3,
            "telugu": len(words.intersection(telugu_lexicon)) * 3,
            "malayalam": len(words.intersection(malayalam_lexicon)) * 3,
            "hindi": len(words.intersection(hindi_lexicon)) * 3,
            "odia": len(words.intersection(odia_lexicon)) * 3,
        }

        for lang_name, patterns in morph_patterns.items():
            for pat in patterns:
                matches = len(re.findall(pat, text_lower))
                scores[lang_name] += matches * 4

        best_lex_lang = max(scores, key=scores.get)
        if scores[best_lex_lang] > 0:
            return best_lex_lang

        return "kannada"

    def build_slang_prompt_context(self, language: str) -> str:
        """
        Builds contextual background knowledge for Gemini prompt.
        """
        lang_key = language.lower()
        if lang_key == "auto":
            return (
                "You understand colloquial slangs and everyday conversational nuances across all 6 languages: "
                "Kannada (e.g. Macha, Guru, Bombat, Sakkath, Chindi), "
                "Tamil (e.g. Machan, Thalaiva, Semma, Gethu, Nanba), "
                "Telugu (e.g. Mowa, Bava, Kirrak, Keka, Thop), "
                "Malayalam (e.g. Aliya, Chunk, Pwolichu, Kidu, Adipoli), "
                "Hindi (e.g. Bantai, Bawaal, Jhakaas, Jugaad), and "
                "Odia (e.g. Sangata, Bhaia, Khati)."
            )
        
        slangs = self.get_slangs(lang_key)
        if not slangs:
            return f"Use natural, polite, and authentic vernacular {language.capitalize()}."
        
        samples = [f"{s.get('slang', '')} ({s.get('romanized', '')}: {s.get('meaning', '')})" for s in slangs[:8]]
        return f"Regional expressions for {language.capitalize()}: " + "; ".join(samples)

    def get_slangs(self, language: str) -> List[Dict[str, Any]]:
        lang_key = language.lower()
        if lang_key == "auto":
            all_list = []
            for l in self.supported_languages:
                all_list.extend(self.slangs_db.get(l, {}).get("slangs", []))
            return all_list
        return self.slangs_db.get(lang_key, {}).get("slangs", [])

    def detect_slangs_in_text(self, text: str, language: Optional[str] = None) -> List[Dict[str, Any]]:
        if not text or not text.strip():
            return []
        
        target_lang = language.lower().strip() if language and language.lower() != "auto" else self.detect_language(text)
        candidates = self.get_slangs(target_lang)
        
        detected = []
        text_lower = text.lower()
        
        for entry in candidates:
            s_native = entry.get("slang", "").strip()
            s_rom = entry.get("romanized", "").strip().lower()
            
            # Check native script match or romanized word boundary match
            if s_native and s_native in text:
                detected.append(entry)
            elif s_rom and re.search(r'\b' + re.escape(s_rom) + r'\b', text_lower):
                detected.append(entry)
                
        return detected

# Singleton instance
slang_engine = SlangEngine()
