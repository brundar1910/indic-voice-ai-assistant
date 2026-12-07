@echo off
title Indic Voice Chatbot (Virtual Environment)
echo ========================================================
echo   IndicVoice AI (Multilingual Voice Chatbot)
echo   Running in isolated virtual environment (.venv)
echo ========================================================

if exist .venv\Scripts\python.exe (
    echo [INFO] Activating .venv virtual environment...
    .venv\Scripts\python.exe run.py
) else (
    echo [WARN] .venv not found, using system Python...
    python run.py
)

pause
