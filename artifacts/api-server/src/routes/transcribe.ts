import { Router } from "express";
import multer from "multer";
import fs from "fs";
import OpenAI from "openai";
import { requireAuth } from "../lib/auth";

const router = Router();
const upload = multer({ dest: "/tmp/nightlog-audio/" });

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

router.post(
  "/transcribe",
  requireAuth,
  upload.single("file"),
  async (req, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No audio file provided" });
      return;
    }

    const filePath = req.file.path;

    try {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath) as unknown as File,
        model: "whisper-1",
        response_format: "text",
        prompt: "This is a personal dream journal entry. Transcribe the user describing their dream.",
      });

      const text = typeof transcription === "string" ? transcription : (transcription as { text: string }).text;
      res.json({ text: text.trim() });
    } catch {
      res.status(503).json({ error: "Transcription service unavailable" });
    } finally {
      fs.unlink(filePath, () => {});
    }
  }
);

export default router;
