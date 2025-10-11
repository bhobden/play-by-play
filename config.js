import dotenv from "dotenv";
dotenv.config();

const FEED_URL_TEMPLATE = "https://sports.core.api.espnqa.com/v3/sports/football/nfl/events/401671492/competitions/401671492/plays/?enable=participants(playstatistics),teamparticipants(playstatistics)&statistic.splits=0,1&limit={limit}&page={page}";

function getFeedUrl(limit = 3, page = 1) {
  return FEED_URL_TEMPLATE.replace("{limit}", limit).replace("{page}", page);
}

export default {
  getFeedUrl,
  ollamaApiKey: process.env.OLLAMA_API_KEY,
  ollamaModel: process.env.OLLAMA_MODEL || "gpt-oss:120b-cloud",
  openaiKey: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  ttsProvider: process.env.TTS_PROVIDER || "openai", // 'openai' or 'voicerss'
  speak: false, // Set to true to enable audio output
};
