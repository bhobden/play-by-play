import fs from "fs";
import OpenAI from "openai";
import config from "../config.js";

const openai = new OpenAI({ apiKey: config.openaiKey });

export async function ttsOpenAI(text) {
  const response = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: text
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync("commentary.mp3", buffer);
  return "commentary.mp3";
}
