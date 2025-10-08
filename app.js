// NFL Play-by-Play Commentary System
// ----------------------------------
// This server fetches NFL play data, generates broadcast-style commentary using an LLM (OpenAI or Ollama),
// and serves the latest commentary via an API. It uses an in-memory cache for fast access and avoids duplicate processing.

import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import config from "./config.js";
import { trimPlayData } from "./utils/trimPlayData.js";
import { loadMemory, updateMemory } from "./memory.js";
import { generateCommentary } from "./commentary/index.js";
import { ttsVoiceRss } from "./tts/voicerss.js";
import { ttsOpenAI } from "./tts/openai.js";

dotenv.config();
const app = express();

// In-memory cache for play memory (sorted by sequenceNumber descending)
let memoryCache = [];
// Set for fast duplicate checks (play IDs)
let memoryIdSet = new Set();

// Load memory from file into memoryCache and memoryIdSet on startup
function loadMemoryCache() {
  memoryCache = loadMemory();
  memoryCache.sort((a, b) => (b.sequenceNumber || 0) - (a.sequenceNumber || 0));
  memoryIdSet = new Set(memoryCache.map(p => p.id));
}

// Insert newEntry into memoryCache in sorted order and update memoryIdSet and file
function updateMemoryCache(newEntry) {
  // Insert in sorted order (descending by sequenceNumber)
  let inserted = false;
  for (let i = 0; i < memoryCache.length; i++) {
    if ((newEntry.sequenceNumber || 0) > (memoryCache[i].sequenceNumber || 0)) {
      memoryCache.splice(i, 0, newEntry);
      inserted = true;
      break;
    }
  }
  if (!inserted) {
    memoryCache.push(newEntry);
  }
  memoryIdSet.add(newEntry.id);
  updateMemory(newEntry); // Persist to file
}

// Get the latest 100 plays (already sorted)
async function getLatestPlays() {
  return memoryCache.slice(0, 100);
}

// Text-to-speech helper
async function speak(text) {
  return config.ttsProvider === "openai"
    ? await ttsOpenAI(text)
    : await ttsVoiceRss(text);
}

// Delay helper for throttling requests
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Fetch all play data, generate commentary for each, and store in memory
async function loadAllPlaysAndCommentary() {
  // Fetch first page to get pageCount
  const firstRes = await fetch(config.getFeedUrl(100, 1));
  const firstData = await firstRes.json();
  const pageCount = firstData.pageCount || 1;
  let allPlays = [];

  // Fetch all pages of plays
  for (let page = 1; page <= pageCount; page++) {
    const res = await fetch(config.getFeedUrl(100, page));
    const data = await res.json();
    const plays = data.items || [];
    allPlays = allPlays.concat(plays);
  }

  // Generate commentary for each play, skipping duplicates
  for (const [i, play] of allPlays.entries()) {
    const trimmed = trimPlayData(play);
    if (memoryIdSet.has(trimmed.id)) {
      console.log(`Skipping play ${i + 1}/${allPlays.length} (id: ${trimmed.id}) - already in memory`);
      continue;
    }
    console.log(`Generating commentary for play ${i + 1}/${allPlays.length} (id: ${trimmed.id})`);
    const context = memoryCache;
    const commentary = await generateCommentary(trimmed, context);
    commentary.id = trimmed.id;
    commentary.sort = trimmed.sequenceNumber || 10000000;
    commentary.text = trimmed.text || trimmed.shortText;
    commentary.team = trimmed.team || (trimmed.teams ? trimmed.teams.away : null);
    commentary.opponent = trimmed.opponent || (trimmed.teams ? trimmed.teams.home : null);
    commentary.period = trimmed.period;
    commentary.clock = trimmed.clock;
    const newEntry = { ...trimmed, commentary };
    updateMemoryCache(newEntry);
    await delay(500); // Throttle requests (500ms)
  }
}

// API endpoint: Get the latest 100 broadcast-style commentaries
app.get("/latest", async (req, res) => {
  try {
    const latestPlays = await getLatestPlays();
    if (!latestPlays.length) {
      return res.status(200).send("No plays in memory.");
    }
    const broadcastStyles = latestPlays.map(p => {
      if (p.commentary && p.commentary.broadcastStyle) {
        const period = p.period ? `Q${p.period}` : "";
        const clock = p.clock || "";
        return `${period} ${clock} - ${p.commentary.broadcastStyle}`.trim();
      }
      return null;
    }).filter(Boolean);
    res.json(broadcastStyles);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing play data.");
  }
});

// Start the server and begin background commentary generation
app.listen(3000, () => {
  loadMemoryCache(); // Load memory into cache on startup
  console.log("🏈 Commentary system ready on http://localhost:3000/latest");
  // Start loading all plays and commentary in the background
  loadAllPlaysAndCommentary()
    .then(() => console.log("Initial loadAllPlaysAndCommentary complete."))
    .catch(err => console.error("Error in initial loadAllPlaysAndCommentary:", err));
});
