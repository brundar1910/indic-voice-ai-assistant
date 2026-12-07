import os
from pathlib import Path
from dotenv import load_dotenv

# Base paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "app" / "data"
ENV_FILE = BASE_DIR / ".env"

# Load environment variables
load_dotenv(ENV_FILE)
load_dotenv()

class Settings:
    PROJECT_NAME: str = "IndicVoice AI"
    VERSION: str = "1.0.0"
    
    # Base dir
    BASE_DIR: Path = BASE_DIR
    DATA_DIR: Path = DATA_DIR
    ENV_FILE: Path = ENV_FILE
    
    # Gemini API Key dynamic property
    @property
    def GEMINI_API_KEY(self) -> str:
        key = os.getenv("GEMINI_API_KEY", "").strip()
        if not key or key == "your_gemini_api_key_here" or "your_" in key:
            return ""
        return key

    @property
    def is_api_key_valid(self) -> bool:
        return bool(self.GEMINI_API_KEY)
    
    # High-speed, high-quota production model
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    
    # Providers
    ASR_PROVIDER: str = os.getenv("ASR_PROVIDER", "gemini")
    TTS_PROVIDER: str = os.getenv("TTS_PROVIDER", "edge_tts")

    # Custom Fine-Tuned Online Model (Hugging Face)
    @property
    def HF_TOKEN(self) -> str:
        key = os.getenv("HF_TOKEN", "").strip()
        if not key or "your_" in key:
            return ""
        return key

    @property
    def HF_MODEL_ID(self) -> str:
        return os.getenv("HF_MODEL_ID", "vi-nu/indicvoice-2b-gguf").strip()

    @property
    def is_hf_valid(self) -> bool:
        return bool(self.HF_TOKEN)
    
    def update_gemini_api_key(self, new_key: str):
        cleaned_key = new_key.strip()
        os.environ["GEMINI_API_KEY"] = cleaned_key
        
        # Save to .env file
        try:
            lines = []
            if self.ENV_FILE.exists():
                with open(self.ENV_FILE, "r", encoding="utf-8") as f:
                    lines = f.readlines()
            
            key_written = False
            new_lines = []
            for line in lines:
                if line.startswith("GEMINI_API_KEY="):
                    new_lines.append(f"GEMINI_API_KEY={cleaned_key}\n")
                    key_written = True
                else:
                    new_lines.append(line)
            
            if not key_written:
                new_lines.append(f"\nGEMINI_API_KEY={cleaned_key}\n")
                
            with open(self.ENV_FILE, "w", encoding="utf-8") as f:
                f.writelines(new_lines)
        except Exception as e:
            print(f"Could not persist API key to .env: {e}")

settings = Settings()
