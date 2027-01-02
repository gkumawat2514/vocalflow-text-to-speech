
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const SERVER_URL = import.meta.env.DEV
  ? "http://127.0.0.1:5000"
  : "https://vocalflow-text-to-speech.onrender.com";

const API_URL = `${SERVER_URL}/api`;

const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "gu", name: "Gujarati" },
  { code: "mr", name: "Marathi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
];

function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en");
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState("");
  const [loadingVoices, setLoadingVoices] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadVoices() {
      try {
        const response = await fetch(`${API_URL}/voices`);

        if (!response.ok) {
          throw new Error("Unable to load voices.");
        }

        const data = await response.json();
        setVoices(data.voices || []);
      } catch (err) {
        console.error("Voice loading error:", err);
        setError("Could not connect to the voice service. Please try again.");
      } finally {
        setLoadingVoices(false);
      }
    }

    loadVoices();
  }, []);

  const filteredVoices = useMemo(
    () => voices.filter((item) => item.language === language),
    [voices, language]
  );

  useEffect(() => {
    if (filteredVoices.length > 0) {
      setVoice(filteredVoices[0].voice);
    } else {
      setVoice("");
    }
  }, [filteredVoices]);

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  async function generateSpeech() {
    setError("");
    setSuccess("");

    if (!text.trim()) {
      setError("Please enter some text first.");
      return;
    }

    if (!voice) {
      setError("Please select a voice.");
      return;
    }

    try {
      setGenerating(true);
      setAudioUrl("");

      const response = await fetch(`${API_URL}/tts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: text.trim(),
          language,
          voice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Speech generation failed.");
      }

      const newAudioUrl = `${SERVER_URL}${data.audioUrl}`;

      setAudioUrl(newAudioUrl);
      setSuccess("Your speech has been generated successfully!");
    } catch (err) {
      console.error("Speech generation error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function handleTextChange(event) {
    setText(event.target.value.slice(0, 500));
    setAudioUrl("");
    setError("");
    setSuccess("");
  }

  return (
    <main className="app">
      <header className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">V</span>
          <span>
            Vocal<span className="brand-highlight">Flow</span>
          </span>
        </a>

        <span className="header-label">AI TEXT TO SPEECH</span>
      </header>

      <section className="hero-section">
        <div className="hero-badge">✦ SIMPLE · FAST · NATURAL</div>

        <h1>
          Give your words a <span>voice.</span>
        </h1>

        <p>Turn your text into natural-sounding speech in seconds.</p>
      </section>

      <section className="workspace">
        <div className="panel">
          <div className="section-heading">
            <div>
              <span className="step-label">STEP 01</span>
              <h2>Enter your text</h2>
            </div>

            <span className="limit-label">Maximum 500 characters</span>
          </div>

          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder="Type or paste the text you want to convert into speech..."
            maxLength={500}
          />

          <div className="text-stats">
            <span>{text.length}/500 characters</span>
            <span>{wordCount} words</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${(text.length / 500) * 100}%`,
              }}
            />
          </div>

          <div className="section-heading voice-heading">
            <div>
              <span className="step-label">STEP 02</span>
              <h2>Choose your voice</h2>
            </div>
          </div>

          <label className="field-label" htmlFor="language">
            LANGUAGE
          </label>

          <select
            id="language"
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value);
              setAudioUrl("");
              setError("");
              setSuccess("");
            }}
          >
            {languages.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>

          <label className="field-label" htmlFor="voice">
            VOICE
          </label>

          <select
            id="voice"
            value={voice}
            onChange={(event) => {
              setVoice(event.target.value);
              setAudioUrl("");
              setError("");
              setSuccess("");
            }}
            disabled={loadingVoices || filteredVoices.length === 0}
          >
            {loadingVoices ? (
              <option value="">Loading voices...</option>
            ) : filteredVoices.length === 0 ? (
              <option value="">No voices available</option>
            ) : (
              filteredVoices.map((item) => (
                <option key={item.voice} value={item.voice}>
                  {item.name} · {item.gender}
                </option>
              ))
            )}
          </select>

          <div className="voice-info">
            <span className="voice-dot" />

            {loadingVoices
              ? "Loading available voices..."
              : `${filteredVoices.length} voices available`}
          </div>

          {error && <div className="message error">{error}</div>}

          {success && <div className="message success">{success}</div>}

          <button
            className="generate-button"
            onClick={generateSpeech}
            disabled={generating || loadingVoices || !voice}
          >
            {generating ? "Generating speech..." : "✦ Generate Speech"}
          </button>

          <p className="privacy-note">
            Your text is processed to generate audio. No API key is required
            for this development setup.
          </p>
        </div>

        <div className="result-panel">
          <div className="result-icon">♫</div>

          <span className="step-label">YOUR RESULT</span>

          <h2>
            {audioUrl ? "Your speech is ready!" : "Your audio will appear here"}
          </h2>

          <p>
            Generate your speech and listen to the result directly in your
            browser.
          </p>

          {audioUrl ? (
            <div className="audio-result">
              <audio
                key={audioUrl}
                controls
                preload="auto"
                src={audioUrl}
                onError={() =>
                  setError(
                    "Audio could not be loaded. Please check the backend audio URL."
                  )
                }
              />

              <a
                className="download-button"
                href={audioUrl}
                download="vocalflow-speech.mp3"
              >
                ↓ Download MP3
              </a>
            </div>
          ) : (
            <div className="empty-audio">
              <span>♫</span>
              <small>No audio generated yet</small>
            </div>
          )}
        </div>
      </section>

      <footer>
        <p>VocalFlow · Text to Speech Application</p>
        <span>Built with React & Node.js</span>
      </footer>
    </main>
  );
}

export default App;
