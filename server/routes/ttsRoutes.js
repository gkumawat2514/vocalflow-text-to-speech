
import express from "express";

import {
  getVoices,
  createSpeech
} from "../controllers/ttsController.js";

const router = express.Router();

// Retrieve available voices
router.get("/voices", getVoices);

// Generate speech
router.post("/tts", createSpeech);

export default router;
