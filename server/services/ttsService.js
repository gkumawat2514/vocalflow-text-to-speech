
import { EdgeTTS, listVoices } from "edge-tts-universal";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const AUDIO_DIRECTORY = path.resolve(currentDirectory, "..", "audio");

const SUPPORTED_LANGUAGES = new Set([
  "en", "hi", "gu", "mr", "es", "fr", "de"
]);

let cachedVoices = null;
let cacheExpiry = 0;

// Keep synthesis requests sequential.
let synthesisQueue = Promise.resolve();
let lastSynthesisTime = 0;

const REQUEST_GAP_MS = 5000;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runSynthesis(task) {
  const operation = synthesisQueue.then(async () => {
    const elapsed = Date.now() - lastSynthesisTime;

    if (elapsed < REQUEST_GAP_MS) {
      await wait(REQUEST_GAP_MS - elapsed);
    }

    lastSynthesisTime = Date.now();

    return task();
  });

  synthesisQueue = operation.catch(() => {});
  return operation;
}

export async function getAvailableVoices() {
  if (cachedVoices && Date.now() < cacheExpiry) {
    console.log("[TTS] Using cached voices");
    return cachedVoices;
  }

  console.log("[TTS] Fetching voices...");

  try {
    const allVoices = await listVoices();

    cachedVoices = allVoices
      .filter(voice =>
        SUPPORTED_LANGUAGES.has(
          voice.Locale.split("-")[0].toLowerCase()
        )
      )
      .map(voice => ({
        name: voice.FriendlyName,
        voice: voice.ShortName,
        language: voice.Locale.split("-")[0].toLowerCase(),
        locale: voice.Locale,
        gender: voice.Gender
      }));

    cacheExpiry = Date.now() + 6 * 60 * 60 * 1000;

    console.log(`[TTS] Loaded ${cachedVoices.length} voices`);

    return cachedVoices;
  } catch (error) {
    console.error("[TTS] Voice retrieval failed:", error);
    throw createError("Speech service is unavailable.", 503);
  }
}

export async function generateSpeech({ text, language, voice }) {
  console.log("[TTS] Generation request received");
  console.log("[TTS] Text length:", text.length);
  console.log("[TTS] Language:", language);
  console.log("[TTS] Voice:", voice);

  const voices = await getAvailableVoices();

  const requestedLanguage = language.split("-")[0].toLowerCase();
  const selectedVoice = voices.find(item => item.voice === voice);

  if (!selectedVoice) {
    throw createError("Invalid voice selected.", 400);
  }

  if (
    !SUPPORTED_LANGUAGES.has(requestedLanguage) ||
    selectedVoice.language !== requestedLanguage
  ) {
    throw createError(
      "Selected voice does not belong to this language.",
      400
    );
  }

  return runSynthesis(async () => {
    try {
      console.log("[TTS] Creating EdgeTTS instance...");

      const tts = new EdgeTTS(
        text,
        selectedVoice.voice,
        {
          rate: "+0%",
          volume: "+0%",
          pitch: "+0Hz"
        }
      );

      console.log("[TTS] Starting synthesis...");

      const result = await tts.synthesize();

      const audioBuffer = Buffer.from(
        await result.audio.arrayBuffer()
      );

      if (!audioBuffer.length) {
        throw new Error("No audio received.");
      }

      await fs.mkdir(AUDIO_DIRECTORY, { recursive: true });

      const fileName = `${randomUUID()}.mp3`;

      await fs.writeFile(
        path.join(AUDIO_DIRECTORY, fileName),
        audioBuffer
      );

      console.log("[TTS] Audio saved:", fileName);

      return {
        audioUrl: `/audio/${fileName}`,
        fileName,
        format: "mp3"
      };

    } catch (error) {
      console.error("[TTS] Speech generation failed:", error);

      const errorMessage = String(error?.message || "");

      if (
        errorMessage.includes("429") ||
        errorMessage.toLowerCase().includes("too many requests")
      ) {
        throw createError(
          "Microsoft's speech service is temporarily limiting requests. Please wait a few minutes before trying again.",
          503
        );
      }

      if (error.statusCode) {
        throw error;
      }

      throw createError(
        "Unable to generate speech. Please try again later.",
        503
      );
    }
  });
}
