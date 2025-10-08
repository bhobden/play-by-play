import { generateCommentary as generateOllamaCommentary } from "./ollama.js";
import { generateCommentary as generateOpenAICommentary } from "./openai.js";
import config from "../config.js";

export async function generateCommentary(latest, context) {
  if (config.llmProvider === "openai") {
    return await generateOpenAICommentary(latest, context);
  }
  // Default to Ollama
  return await generateOllamaCommentary(latest, context);
}
