@echo off
cd /d "%~dp0\backend"
echo Starting FinSage AI Network Server (for Desktop + Mobile PWA on same Wi-Fi)...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    echo Open on Mobile/Desktop: http://%%a:8000
)
echo Local URL: http://127.0.0.1:8000
uvicorn app.main:app --host 0.0.0.0 --port 8000
