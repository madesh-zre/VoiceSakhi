VoiceSakhi Tamil TTS integration patch
======================================

Files in this patch:
- server.js
- frontend/src/App.jsx

What changes:
- Adds POST /api/tts to the existing Express server.
- Uses the existing Windows Python launcher (`py -3`) and installed gTTS package.
- Returns generated MP3 audio as audio/mpeg.
- Changes the React Listen button to use backend-generated gTTS audio for Tamil.
- Keeps the existing browser speech engine for English.
- The existing Stop button cancels Tamil audio and pending audio requests.
- Existing scheme data, matching logic, language detection, and UI are preserved.

Apply the patch:
1. Stop the running VoiceSakhi backend and frontend (Ctrl+C in their terminals).
2. Extract this ZIP directly into:
   C:\Users\ADMIN\Downloads\VoiceSakhi
3. Allow Windows to overwrite the two existing files:
   server.js
   frontend\src\App.jsx
4. Start the backend from the project root:
   cd C:\Users\ADMIN\Downloads\VoiceSakhi
   node server.js
5. In a second PowerShell terminal, start the frontend:
   cd C:\Users\ADMIN\Downloads\VoiceSakhi\frontend
   npm run dev
6. Open the Vite URL, choose Tamil, ask a question, and click Listen.

Important:
- This patch expects `gTTS` to be installed for the Python 3 launcher (`py -3`).
- The standalone Tamil test confirmed that this Python installation can generate Tamil MP3.
- The first Listen request needs an internet connection because gTTS contacts Google Translate's TTS service.
- English speech continues to use the browser's speech engine.
- This patch does not change the seven scheme records or scheme matching logic.

Optional direct API test (run from the project root while the backend is running):
$body = @{ text = "வணக்கம்"; language = "ta" } | ConvertTo-Json
$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
Invoke-WebRequest -Uri "http://localhost:5000/api/tts" -Method Post -ContentType "application/json; charset=utf-8" -Body $bytes -OutFile ".\tamil-api-test.mp3"
Start-Process ".\tamil-api-test.mp3"
