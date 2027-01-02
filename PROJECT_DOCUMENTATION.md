# VocalFlow — Project Documentation

## 1. Project Overview
VocalFlow is a browser-based text-to-speech application. It provides a simple workflow for converting user-entered text into an MP3 audio result.

## 2. Problem and Goal
The project aims to make text-to-speech generation accessible through a straightforward web interface, without requiring users to install a desktop application.

## 3. Main User Journey
1. Open the web application.
2. Enter text (up to 500 characters).
3. Select a language.
4. Select a voice.
5. Generate speech.
6. Listen to the result in the browser or download the MP3.

## 4. Supported Languages
English, Hindi, Gujarati, Marathi, Spanish, French, and German. The voice list returned by the speech service determines which voices are available at runtime.

## 5. System Architecture
- **React + Vite client:** collects input, presents language/voice choices, calls the API, and plays/downloads audio.
- **Express API:** exposes health, voice-listing, TTS-generation, and audio-serving routes.
- **TTS service layer:** validates and coordinates speech synthesis through Edge TTS Universal.
- **Audio output:** generated MP3 files are served by the backend through the audio route.

## 6. API Summary
- `GET /api/health` — service status.
- `GET /api/voices` — available voices.
- `POST /api/tts` — generate an MP3 from text, language, and voice.
- `GET /audio/:filename` — retrieve generated audio.

Example request:
```json
{
  "text": "Hello, welcome to VocalFlow.",
  "language": "en",
  "voice": "en-AU-WilliamMultilingualNeural"
}
```

## 7. Validation and Security
The application enforces a 500-character maximum, rejects empty text, validates voice/language combinations, limits JSON request size, uses Helmet, configures CORS, and applies rate limiting. Server configuration is supplied through environment variables.

## 8. Deployment
- Frontend: Vercel
- Backend: Render
- Public source: GitHub

Production URLs:
- https://vocalflow-text-to-speech.vercel.app/
- https://vocalflow-text-to-speech.onrender.com/api/health
- https://github.com/gkumawat2514/vocalflow-text-to-speech

## 9. Verification Performed
On 2 January 2027, the production health endpoint returned a healthy response. The live UI loaded, showed 44 English voices during the test, and successfully generated and played a short English sample. The MP3 download control was present in the result panel.

## 10. Known Scope and Future Work
The current project focuses on the core text-to-speech workflow. User accounts, persistent speech history, adjustable speed/pitch, cloud audio storage, and expanded observability are potential future enhancements. These are not claimed as completed features.
