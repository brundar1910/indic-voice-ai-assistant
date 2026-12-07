#!/usr/bin/env python3
"""
Indic Voice Chatbot - Unified VSCode Launcher
Starts backend & full-stack web app on http://127.0.0.1:8000
"""
import os
import sys
import subprocess
import webbrowser
import threading
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"
FRONTEND_DIST = FRONTEND_DIR / "dist"

def check_env():
    env_file = BACKEND_DIR / ".env"
    example_file = BACKEND_DIR / ".env.example"
    if not env_file.exists() and example_file.exists():
        with open(example_file, "r", encoding="utf-8") as f_in:
            content = f_in.read()
        with open(env_file, "w", encoding="utf-8") as f_out:
            f_out.write(content)
        print("Created backend/.env from .env.example template.")

def ensure_frontend_built():
    index_html = FRONTEND_DIST / "index.html"
    if not index_html.exists():
        print("Frontend build not found. Building React app...")
        try:
            subprocess.run(["npm", "run", "build"], cwd=str(FRONTEND_DIR), check=True, shell=True)
            print("Frontend built successfully!")
        except Exception as e:
            print(f"Could not auto-build frontend: {e}. You can run 'npm run dev' inside frontend/")

def open_browser():
    time.sleep(1.8)
    url = "http://127.0.0.1:8000"
    print(f"\nOpening application in your browser: {url}\n")
    try:
        webbrowser.open(url)
    except Exception:
        pass

def main():
    print("=" * 60)
    print(" INDIC VOICE CHATBOT (Kannada, Tamil, Telugu)")
    print("=" * 60)
    
    check_env()
    ensure_frontend_built()

    # Add backend to sys.path
    sys.path.insert(0, str(BACKEND_DIR))

    # Open browser in background thread
    threading.Thread(target=open_browser, daemon=True).start()

    import uvicorn
    print("\nStarting server on http://127.0.0.1:8000 (Press CTRL+C to stop)...\n")
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True, app_dir=str(BACKEND_DIR))

if __name__ == "__main__":
    main()
