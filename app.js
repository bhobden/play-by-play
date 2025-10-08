import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import config from "./config.js";
import { trimPlayData } from "./utils/trimPlayData.js";
import { loadMemory, updateMemory } from "./memory.js";
import { generateCommentary } from "./commentary/index.js";
import { ttsVoiceRss } from "./tts/voicerss.js";
import { ttsOpenAI } from "./tts/openai.js";
import fs from "fs";

dotenv.config();
const app = express();

async function getLatestPlay() {
  const res = await fetch(config.feedUrl);
  const data = await res.json();
  const plays = data.drives?.current?.plays || data.plays || [];
  const latestRaw = plays[plays.length - 1];
  return trimPlayData(latestRaw);
}

async function speak(text) {
  return config.ttsProvider === "openai"
    ? await ttsOpenAI(text)
    : await ttsVoiceRss(text);
}

app.get("/latest", async (req, res) => {
  try {
    const latest = await getLatestPlay();
    const context = loadMemory();

    // Skip duplicate processing
    if (context.find(p => p.id === latest.id)) {
      return res.status(200).send("No new play yet.");
    }

    const commentary = await generateCommentary(latest, context);
    const newEntry = { ...latest, commentary };
    updateMemory(newEntry, config.memorySize);

    console.log("🗣️ Commentary:", commentary.broadcastStyle);

    // Optionally create audio
    const file = await speak(commentary.broadcastStyle);
    res.sendFile(file, { root: "." });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing play data.");
  }
});

app.listen(3000, () =>
  console.log("🏈 Commentary system ready on http://localhost:3000/latest")
);
