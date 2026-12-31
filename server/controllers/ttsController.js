
import { z } from "zod";
import {
  getAvailableVoices,
  generateSpeech
} from "../services/ttsService.js";

// GET /api/voices
export async function getVoices(req, res, next) {
  try {
    const voices = await getAvailableVoices();

    res.status(200).json({
      success: true,
      total: voices.length,
      voices
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/tts
export async function createSpeech(req, res, next) {
  const schema = z.object({
    text: z.string()
      .trim()
      .min(1, "Text cannot be empty.")
      .max(500, "Text cannot exceed 500 characters."),

    language: z.string().trim().min(2),

    voice: z.string().trim().min(1)
  });

  const validation = schema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid request data.",
      errors: validation.error.issues.map(
        (issue) => issue.message
      )
    });
  }

  try {
    const result = await generateSpeech(validation.data);

    res.status(200).json({
      success: true,
      message: "Speech generated successfully.",
      audioUrl: result.audioUrl,
      fileName: result.fileName,
      format: result.format
    });
  } catch (error) {
    next(error);
  }
}
