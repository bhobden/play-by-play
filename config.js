import dotenv from "dotenv";
dotenv.config();

export default {
  feedUrl: process.env.FEED_URL,
  openaiKey: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  ttsProvider: process.env.TTS_PROVIDER || "openai", // 'openai' or 'voicerss'
  memorySize: 10,
};
