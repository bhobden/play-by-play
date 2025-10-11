/**
 * Background poller for automatically fetching new plays from the feed and generating commentary.
 * @module utils/backgroundPoller
 */
import { fetchAllPlaysFromFeed } from "./fetchAllPlaysFromFeed.js";
import { processAndSavePlay } from "./processAndSavePlay.js";

/**
 * Polls the feed every intervalMs milliseconds, detects new plays, generates commentary, and adds them to memory.
 * @param {number} [intervalMs=10000] - Polling interval in milliseconds (default: 10s)
 */
export function startFeedPolling(intervalMs = 10000) {
  setInterval(async () => {
    try {
      const plays = await fetchAllPlaysFromFeed(10);
      for (const play of plays) {
        const processed = await processAndSavePlay(play);
        if (processed) {
          console.log(`[Poll] New play detected and saved (id: ${play.id})`);
        }
      }
    } catch (err) {
      console.error("[Poll] Error polling feed:", err);
    }
  }, intervalMs);
}
