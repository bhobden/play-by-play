// NFL Play-by-Play Commentary System
// ----------------------------------
// This server fetches NFL play data, generates broadcast-style commentary using an LLM (OpenAI or Ollama),
// and serves the latest commentary via an API. It uses an in-memory cache for fast access and avoids duplicate processing.

import express from "express";
import dotenv from "dotenv";
import config from "./config.js";
import { load } from "./memory/index.js";
import { ttsVoiceRss } from "./tts/voicerss.js";
import { ttsOpenAI } from "./tts/openai.js";
import latestRouter from "./api/latest.js";
import loadAllRouter from "./api/loadAll.js";
import { loadAllPlaysAndCommentary } from "./utils/backgroundLoader.js";

dotenv.config();
const app = express();

/**
 * Generate speech audio for the given text using the configured TTS provider.
 * @param {string} text - The text to convert to speech.
 * @returns {Promise<string>} - Path to the generated audio file.
 */
async function speak(text) {
  return config.ttsProvider === "openai"
    ? await ttsOpenAI(text)
    : await ttsVoiceRss(text);
}

// Use routers for latest and load-all endpoints
app.use("/latest", latestRouter);
app.use("/load-all", loadAllRouter);

/**
 * Start the Express server and begin background commentary generation.
 * @returns {void}
 */
app.listen(3000, async () => {
  await load(); // Load memory into cache on startup
  console.log("🏈 Commentary system ready on http://localhost:3000/latest");
  // Start loading all plays and commentary in the background
  loadAllPlaysAndCommentary()
    .then(() => console.log("Initial loadAllPlaysAndCommentary complete."))
    .catch(err => console.error("Error in initial loadAllPlaysAndCommentary:", err));
});
