# VocalFlow – Text to Speech Application

VocalFlow is a web-based Text-to-Speech application that converts written text into natural-sounding speech. Users can enter text, choose a language and voice, generate audio, listen directly in the browser, and download the generated speech as an MP3 file.

## Features

- Convert text into speech.
- Support for English, Hindi, Gujarati, Marathi, Spanish, French and German.
- Multiple voice options.
- Maximum input length of 500 characters.
- Character and word counters.
- Real-time speech generation.
- In-browser audio playback.
- MP3 audio download.
- Input validation and error handling.
- Responsive user interface.
- Backend security and API rate limiting.

## Technology Stack

### Frontend
- React 19
- Vite 8
- JavaScript
- CSS

### Backend
- Node.js
- Express.js 5
- Edge TTS Universal
- Zod
- Helmet
- CORS
- Express Rate Limit
- dotenv

## Project Structure

```text
text-to-speech/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── audio/
│   ├── controllers/
│   │   └── ttsController.js
│   ├── routes/
│   │   └── ttsRoutes.js
│   ├── services/
│   │   └── ttsService.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

## Requirements

Install the following before running the application:

- Node.js and npm
- A modern web browser
- Internet connection for the speech service

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd text-to-speech
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

### 5. Start the backend

From the server folder:

```bash
npm run dev
```

Backend URL:

`http://127.0.0.1:5000`

Health check:

`http://127.0.0.1:5000/api/health`

### 6. Start the frontend

From the client folder, open another terminal:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Documentation

Base URL:

`http://127.0.0.1:5000/api`

### 1. Health Check

**GET** `/health`

Checks whether the backend service is running.

Example response:

```json
{
  "success": true,
  "message": "Text-to-Speech API is running",
  "status": "healthy"
}
```

### 2. Get Available Voices

**GET** `/voices`

Returns available voices for the supported languages.

### 3. Generate Speech

**POST** `/tts`

Generates speech from the submitted text.

Request headers:

```text
Content-Type: application/json
```

Request body:

```json
{
  "text": "Hello, welcome to VocalFlow.",
  "language": "en",
  "voice": "en-AU-WilliamMultilingualNeural"
}
```

Successful response:

```json
{
  "success": true,
  "message": "Speech generated successfully.",
  "audioUrl": "/audio/generated-file.mp3",
  "fileName": "generated-file.mp3",
  "format": "mp3"
}
```

The actual filename is generated uniquely for each request.

### 4. Access Generated Audio

**GET** `/audio/:filename`

Serves the generated MP3 file for browser playback and downloading.

## Application Workflow

1. User enters text in the input area.
2. User selects a language.
3. User chooses an available voice.
4. Frontend sends a request to the backend.
5. Backend validates the request.
6. Edge TTS generates the speech.
7. Backend saves the generated MP3 file.
8. Frontend receives the audio URL.
9. User can play or download the generated audio.

## Security and Validation

- Maximum text length is 500 characters.
- Empty text is rejected.
- Voice and language combinations are validated.
- JSON request size is limited.
- Helmet provides HTTP security headers.
- CORS restricts frontend origins.
- API requests are rate-limited.
- Environment variables are used for server configuration.

## Running the Production Build

Build the frontend:

```bash
cd client
npm run build
```

The production frontend files are generated in the `client/dist` directory.

The backend can be started using:

```bash
cd server
npm start
```

A public deployment requires configuring the frontend and backend hosting URLs and CORS settings appropriately.

## Current Development Status

The following core features have been implemented and tested locally:

- Frontend and backend integration.
- Voice listing.
- Text-to-speech generation.
- MP3 file creation.
- Browser audio playback.
- MP3 download.

## Future Enhancements

- User accounts and authentication.
- Speech history.
- Custom speech speed and pitch controls.
- More language and voice options.
- Cloud audio storage.
- Improved deployment and scalability.

## Author

**VocalFlow – Text to Speech Application**

Developed as part of an internship project.

