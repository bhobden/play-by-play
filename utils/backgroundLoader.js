/**
 * Background loader for fetching all play data, generating commentary, and storing in memory.
 * @module utils/backgroundLoader
 */
import fetch from "node-fetch";
import config from "../config.js";
import { processAndSavePlay } from "./processAndSavePlay.js";
import { fetchAllPlaysFromFeed } from "./fetchAllPlaysFromFeed.js";

/**
 * Delay execution for a given number of milliseconds.
 * @param {number} ms - Milliseconds to delay.
 * @returns {Promise<void>}
 */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Fetch all play data, generate commentary for each, and store in memory.
 * Skips plays already in memory.
 * @returns {Promise<void>}
 */
export async function loadAllPlaysAndCommentary() {
  const allPlays = await fetchAllPlaysFromFeed(100);
  // Generate commentary for each play, skipping duplicates
  for (const [i, play] of allPlays.entries()) {
    const processed = await processAndSavePlay(play);
    if (processed) {
      console.log(`Generated and saved commentary for play ${i + 1}/${allPlays.length}`);
        await delay(500); // Throttle requests (500ms)
    } else {
      console.log(`Skipping play ${i + 1}/${allPlays.length} (already in memory)`);
    }
  }
}
