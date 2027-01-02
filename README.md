# VocalFlow — Text-to-Speech Application

VocalFlow is a full-stack web application that converts text into natural-sounding speech. Users can enter text, choose a supported language and voice, generate speech, listen in the browser, and download the resulting MP3.

## Live Links
- **Application:** https://vocalflow-text-to-speech.vercel.app/
- **Backend health:** https://vocalflow-text-to-speech.onrender.com/api/health
- **Source code:** https://github.com/gkumawat2514/vocalflow-text-to-speech

## Features
- Text-to-speech generation
- Language options: English, Hindi, Gujarati, Marathi, Spanish, French, and German
- Multiple voice choices
- 500-character input limit with character and word counters
- Browser audio playback and MP3 download
- Input validation and error handling
- Responsive user interface
- Backend security headers, CORS configuration, and rate limiting

## Technology
**Frontend:** React 19, Vite 8, JavaScript, CSS  
**Backend:** Node.js, Express 5, Edge TTS Universal, Zod, Helmet, CORS, express-rate-limit, dotenv

## Repository Structure
```text
text-to-speech/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── audio/
│   ├── controllers/
│   │   └── ttsController.js
│   ├── routes/
│   │   └── ttsRoutes.js
│   ├── services/
│   │   └── ttsService.js
│   ├── patches/
│   ├── server.js
│   └── package.json
├── postman_collection.json
└── README.md
```

## Run Locally
Requirements: Node.js, npm, a modern browser, and internet access for the speech service.

### 1. Clone
```bash
git clone https://github.com/gkumawat2514/vocalflow-text-to-speech.git
cd vocalflow-text-to-speech
```

### 2. Configure and start the backend
```bash
cd server
npm install
```
Create `server/.env`:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```
Start the API:
```bash
npm run dev
```

### 3. Start the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the local Vite URL shown in the terminal (normally `http://localhost:5173`).

## API Reference
Base URL (local): `http://127.0.0.1:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/voices` | List available voices |
| POST | `/tts` | Generate speech from text |
| GET | `/audio/:filename` | Serve generated MP3 audio |

### Generate speech
`POST /api/tts` with `Content-Type: application/json`:
```json
{
  "text": "Hello, welcome to VocalFlow.",
  "language": "en",
  "voice": "en-AU-WilliamMultilingualNeural"
}
```
A successful response includes `success`, `message`, `audioUrl`, `fileName`, and `format`. The generated audio can then be retrieved from the returned audio URL.

## Application Flow
1. The user enters text.
2. The user selects a language and voice.
3. The frontend sends a request to the Express API.
4. The backend validates the request and invokes the speech service.
5. The generated MP3 is saved and its URL is returned.
6. The frontend displays an audio player and download option.

## Security and Validation
- Rejects empty input and enforces the 500-character limit.
- Validates language and voice combinations.
- Uses Helmet for HTTP security headers.
- Restricts cross-origin access through CORS configuration.
- Applies API rate limiting.
- Uses environment variables for server configuration.

## Deployment
- Frontend: Vercel — https://vocalflow-text-to-speech.vercel.app/
- Backend: Render — https://vocalflow-text-to-speech.onrender.com
- Health endpoint: https://vocalflow-text-to-speech.onrender.com/api/health

For a new deployment, configure the frontend's production API URL and set `CLIENT_ORIGIN` on the backend to the deployed frontend origin.

## Verification Snapshot
The project was verified in the deployed environment on 2 January 2027:
- Backend health endpoint returned `success: true` and a healthy status.
- The deployed frontend loaded.
- The interface showed 44 available English voices during the recorded test.
- A short English sample was generated and played in the browser.
- The MP3 download control was visible.

Voice availability and third-party speech service behaviour can vary over time.

## Included API Collection
Import `postman_collection.json` in Postman to explore the API requests.

## Future Improvements
Authentication, saved speech history, speed and pitch controls, cloud audio storage, and expanded monitoring can be considered as future enhancements.

## Project
VocalFlow — Text-to-Speech Application  
Developed as an internship project.
